// Accounts + leaderboard API. One document per account and one per leaderboard map in a private Vercel Blob store.
// (The old single shared document is only read, to migrate existing accounts and scores on demand.)
import crypto from 'node:crypto';
import { rd, rdLegacy, wr, create, rm, sign, verify, hash, USERS, userPath, scorePath, StorageError, cors } from './_lib.js';

const MAPS = ['forest', 'town', 'waste', 'frost', 'farm', 'metro'];
const isBoard = (m) => {
  if (MAPS.includes(m)) return true;
  const r = /^daily-(\d{4})-(\d{2})-(\d{2})$/.exec(String(m));
  if (!r) return false;
  const day = Date.UTC(+r[1], +r[2] - 1, +r[3]), today = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
  return Math.abs(day - today) <= 86400000; // today (or yesterday/tomorrow for clock skew and runs that cross midnight)
};
const cleanName = (n) => String(n || '').trim();
const validName = (n) => /^[A-Za-z0-9_-]{3,16}$/.test(n);
const PROFILE_KEYS = { tutBase: 'boolean' }; // progression flags a client may save to its own account
const ACH_IDS = ['first_blood', 'slayer', 'survivor5', 'survivor10', 'wasteland8', 'frost8', 'farm8', 'metro8', 'bd5', 'bd_hard8', 'bd_nightmare5', 'settlement', 'reviver', 'teamwork', 'caller', 'stormy', 'foggy', 'nightowl', 'daily3', 'untouched', 'boss_first', 'boss_three', 'boss_final', 'cover', 'overheat', 'pyro', 'survivor20'];
const ipOf = (req) => String((req.headers && req.headers['x-forwarded-for']) || (req.socket && req.socket.remoteAddress) || 'x').split(',')[0].trim().replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 45) || 'x';
// Rate limits: a small counter document per name / address that the database expires on its own.
const rlGet = async (id) => { try { const r = await rd('zs/rl/' + id); return r && Date.now() - r.t < (r.w || 600000) ? r : { n: 0, t: 0 }; } catch (e) { return { n: 0, t: 0 }; } };
const rlBlocked = async (id, max) => (await rlGet(id)).n >= max;
const rlFail = async (id, win) => { const r = await rlGet(id); await wr('zs/rl/' + id, { n: r.n + 1, t: r.n ? r.t : Date.now(), w: win || 600000 }).catch(() => {}); };
const rlClear = (id) => rm('zs/rl/' + id);
const TOO_MANY = { ok: false, error: 'Too many attempts. Please wait a few minutes and try again.' };
// A run ticket is handed out when a run starts. Loadout coins and leaderboard scores each need a ticket that matches, was not used, and has been open long enough for the wave reached.
const RUNP = (k) => `zs/run/${k}.json`;
async function useRun(key, id, wave, time, flag) {
  let r; try { r = await rd(RUNP(key)); } catch (e) { return 'Could not check this run. Try again.'; }
  if (!r || !id || r.id !== String(id)) return 'This run could not be verified.';
  const el = (Date.now() - r.t) / 1000;
  if (el < Math.max(0, wave - 1) * 6) return 'That run was too short for that wave.';
  if (time && time > el * 1.3 + 15) return 'The run time does not match.';
  if (!(await create(`zs/run/${key}-${flag}-${r.id}.json`, { t: Date.now() }))) return 'This run was already counted.';
  return '';
}
const same = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };

// Existing accounts from before the per-account documents are found in the legacy document and moved on first use.
async function findUser(key) {
  const u = await rd(userPath(key));
  if (u) return u;
  const old = await rdLegacy(USERS);
  const o = old && old.users && old.users[key];
  if (!o) return null;
  const moved = Object.assign({}, o, { profile: {} });
  await create(userPath(key), moved); // another request may have moved it first; either way it exists now
  return (await rd(userPath(key))) || moved;
}
async function loadScores(map) {
  const d = await rd(scorePath(map));
  if (d) return d;
  const old = await rdLegacy(USERS);
  return (old && old.scores && old.scores[map]) || {};
}
const PERIODS = { day: 864e5, week: 6048e5, month: 2592e6 };
async function top(map, f) {
  const m = await loadScores(map), cut = f && PERIODS[f.period] ? Date.now() - PERIODS[f.period] : 0, bd = f && ['light', 'medium', 'heavy'].includes(f.build) ? f.build : '';
  const keys = Object.keys(m).filter((k) => (!bd || m[k].build === bd) && (!cut || (m[k].t || 0) >= cut)).sort((a, b) => m[b].score - m[a].score).slice(0, 25);
  const names = await Promise.all(keys.map(async (k) => { const u = await rd(userPath(k)).catch(() => null); return u ? u.display : (m[k].d || k); }));
  return keys.map((u, i) => ({ name: names[i], score: m[u].score, wave: m[u].wave, kills: m[u].kills || 0, time: m[u].time || 0, build: m[u].build || '' }));
}
// Suggestion box: one shared document of ideas. Anyone can read; logged-in players can post, vote and report.
const SG = 'zs/suggestions.json';
const SG_MAX = 300, SG_HIDE_AT = 3;
const sgView = (d, key) => ((d && d.items) || []).filter((i) => (i.r || []).length < SG_HIDE_AT)
  .map((i) => ({ id: i.id, text: i.text, by: i.by, votes: (i.v || []).length, mine: !!(key && (i.v || []).includes(key)), own: !!(key && i.k === key), t: i.t, st: i.st || '' }))
  .sort((a, b) => b.votes - a.votes || b.t - a.t).slice(0, 60);
const SG_STATUS = ['', 'planned', 'done'];
const adminOk = (k) => { const a = process.env.ADMIN_KEY; return !!a && a.length >= 8 && typeof k === 'string' && same(k, a); };
// An account is admin only while its saved stamp matches the current ADMIN_KEY, so changing the key in Vercel signs every admin account out.
const stamp = () => crypto.createHash('sha256').update('zs-admin|' + (process.env.ADMIN_KEY || '')).digest('hex').slice(0, 24);
const isAdminUser = (u) => !!(u && u.admin && process.env.ADMIN_KEY && typeof u.admin === 'string' && same(u.admin, stamp()));
// Owner dashboard data: counters (players, games per day, games per map) and the ban / mute list.
const META = 'zs/meta.json', BANS = 'zs/bans.json', DAY = () => new Date().toISOString().slice(0, 10);
async function bump(fn) { try { const m = (await rd(META)) || {}; m.days = m.days || {}; m.maps = m.maps || {}; fn(m); const ks = Object.keys(m.days).sort(); while (ks.length > 45) delete m.days[ks.shift()]; await wr(META, m); } catch (e) { /* counters are best effort */ } }
const dayOf = (m, d) => (m.days[d] = m.days[d] || { games: 0, players: [], regs: 0 });
const AN = 'zs/announce.json', AN_MAX = 5;
// Announcements are a list; the old single-message format is read as a list of one.
const anItems = (d) => (d && Array.isArray(d.items) ? d.items : (d && d.text ? [{ id: 'old', text: d.text, t: d.t || 0 }] : [])).map((i) => ({ id: i.id, text: i.text, t: i.t, from: i.from || '', until: i.until || '' }));
const dOk = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : '');
const anActive = (i) => { const d = new Date().toISOString().slice(0, 10); return (!i.from || i.from <= d) && (!i.until || i.until >= d); };
const cleanText = (s, max) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const json = (res, code, o) => res.status(code).json(o);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (cors(req, res)) return;
  try {
    if (req.method === 'GET') {
      const map = isBoard(req.query.map) ? req.query.map : 'forest';
      return json(res, 200, { ok: true, rows: await top(map, { build: req.query.build, period: req.query.period }) });
    }
    if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Method not allowed' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

    if (b.action === 'register' || b.action === 'login') {
      const name = cleanName(b.name), key = name.toLowerCase(), pw = String(b.password || '');
      if (!validName(name)) return json(res, 400, { ok: false, error: 'Username: 3-16 letters, numbers, _ or -' });
      if (pw.length < 4 || pw.length > 64) return json(res, 400, { ok: false, error: 'Password must be 4-64 characters' });
      const ip = ipOf(req);
      if (b.action === 'register' && (await rlBlocked('r-' + ip, 10))) return json(res, 429, TOO_MANY);
      if (b.action === 'login' && ((await rlBlocked('l-' + key + '-' + ip, 8)) || (await rlBlocked('l-' + key, 60)) || (await rlBlocked('i-' + ip, 40)))) return json(res, 429, TOO_MANY);
      if (b.action === 'register') {
        if (await findUser(key)) return json(res, 409, { ok: false, error: 'That username is taken' });
        const salt = crypto.randomBytes(16).toString('hex');
        const rec = { display: name, salt, hash: hash(pw, salt), created: Date.now(), profile: {} };
        if (!(await create(userPath(key), rec))) return json(res, 409, { ok: false, error: 'That username is taken' });
        await rlFail('r-' + ip, 3600000);
        await bump((m) => { m.players = (m.players || 0) + 1; dayOf(m, DAY()).regs++; });
        return json(res, 200, { ok: true, name, token: sign(key), profile: {} });
      }
      const u = await findUser(key);
      if (!u || !same(hash(pw, u.salt), u.hash)) { await rlFail('l-' + key + '-' + ip); await rlFail('l-' + key); await rlFail('i-' + ip); return json(res, 401, { ok: false, error: 'Wrong username or password' }); }
      await rlClear('l-' + key + '-' + ip); await rlClear('l-' + key);
      if (((await rd(BANS)) || {}).banned?.[key]) return json(res, 403, { ok: false, error: 'This account is banned' });
      return json(res, 200, { ok: true, name: u.display, token: sign(key), profile: u.profile || {}, admin: isAdminUser(u) });
    }

    // Public player profile: lifetime numbers and best score on each map. Nothing private is returned.
    if (b.action === 'profile_get') {
      const nm = cleanName(b.name);
      if (!validName(nm)) return json(res, 400, { ok: false, error: 'Bad name' });
      const pk = nm.toLowerCase(), pu = await rd(userPath(pk));
      if (!pu) return json(res, 404, { ok: false, error: 'No such player' });
      const best = {}, st = pu.stats || {}, pr = pu.profile || {};
      for (const mp of MAPS) {
        const m = await loadScores(mp), mine = m[pk];
        if (mine) best[mp] = { score: mine.score, wave: mine.wave, kills: mine.kills || 0, time: mine.time || 0, build: mine.build || '', rank: Object.keys(m).filter((k) => m[k].score > mine.score).length + 1, of: Object.keys(m).length };
      }
      return json(res, 200, { ok: true, name: pu.display, since: pu.created || 0, admin: isAdminUser(pu), kills: pr.kills || 0, ach: Object.keys(pr.ach || {}).length, achTotal: ACH_IDS.length,
        stats: { games: st.games || 0, time: st.time || 0, bosses: st.bosses || 0, shots: st.shots || 0, hits: st.hits || 0 }, best });
    }
    if (b.action === 'an_get') return json(res, 200, { ok: true, items: anItems(await rd(AN)).filter(anActive) });

    // Owner tools. Allowed with the ADMIN_KEY (admin page) or from an account that unlocked admin with that key.
    // ADMIN_KEY is set in Vercel, never in the code.
    if (typeof b.action === 'string' && b.action.startsWith('ad_')) {
      if (!process.env.ADMIN_KEY || process.env.ADMIN_KEY.length < 8) return json(res, 503, { ok: false, error: 'ADMIN_KEY is not set (needs 8+ characters)' });
      if (b.key && (await rlBlocked('a-' + ipOf(req), 10))) return json(res, 429, TOO_MANY);
      let allowed = adminOk(b.key);
      if (!allowed && b.token) { const k = verify(b.token), au = k && (await findUser(k)); allowed = isAdminUser(au); }
      if (!allowed) { if (b.key) await rlFail('a-' + ipOf(req)); await new Promise((r) => setTimeout(r, 700)); return json(res, 401, { ok: false, error: b.token && !b.key ? 'Not an admin account' : 'Wrong key' }); }
      if (b.action === 'ad_announce_list') return json(res, 200, { ok: true, items: anItems(await rd(AN)) });
      if (b.action === 'ad_announce' || b.action === 'ad_announce_del' || b.action === 'ad_announce_clear') {
        let items = anItems(await rd(AN));
        if (b.action === 'ad_announce') {
          const text = cleanText(b.text, 140);
          if (text.length < 2) return json(res, 400, { ok: false, error: 'Write a message first' });
          if (items.length >= AN_MAX) return json(res, 400, { ok: false, error: 'Up to ' + AN_MAX + ' announcements. Remove one first' });
          const from = dOk(b.from), until = dOk(b.until);
          if (from && until && until < from) return json(res, 400, { ok: false, error: 'The end date is before the start date' });
          items.push({ id: crypto.randomBytes(4).toString('hex'), text, t: Date.now(), from, until });
        } else if (b.action === 'ad_announce_del') items = items.filter((i) => i.id !== b.id);
        else items = [];
        await wr(AN, { items: items.filter((i) => !i.until || i.until >= new Date(Date.now() - 864e5 * 30).toISOString().slice(0, 10)) });
        return json(res, 200, { ok: true, items });
      }
      if (b.action === 'ad_stats') {
        const m = (await rd(META)) || {}, days = [];
        for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), x = (m.days || {})[d] || {}; days.push({ d, maps: x.maps || {}, games: x.games || 0, players: (x.players || []).length, regs: x.regs || 0 }); }
        const bn = (await rd(BANS)) || {};
        return json(res, 200, { ok: true, players: m.players || 0, since: m.since || 0, days, maps: m.maps || {}, banned: Object.keys(bn.banned || {}).length, muted: Object.keys(bn.muted || {}).length });
      }
      if (b.action === 'ad_find') {
        const nm = cleanName(b.name); if (!validName(nm)) return json(res, 400, { ok: false, error: 'Bad name' });
        const pu = await rd(userPath(nm.toLowerCase())); if (!pu) return json(res, 404, { ok: false, error: 'No such player' });
        const bn = (await rd(BANS)) || {}, k = nm.toLowerCase(), st = pu.stats || {};
        return json(res, 200, { ok: true, name: pu.display, created: pu.created || 0, admin: isAdminUser(pu), banned: !!(bn.banned || {})[k], muted: !!(bn.muted || {})[k], games: st.games || 0, kills: (pu.profile || {}).kills || 0, time: st.time || 0, bosses: st.bosses || 0, ach: Object.keys((pu.profile || {}).ach || {}).length });
      }
      if (b.action === 'ad_bans') { const bn = (await rd(BANS)) || {}; return json(res, 200, { ok: true, banned: bn.banned || {}, muted: bn.muted || {} }); }
      if (b.action === 'ad_ban') {
        const nm = cleanName(b.name), who = nm.toLowerCase(), mode = b.mode;
        if (!validName(nm) || !['ban', 'mute', 'clear'].includes(mode)) return json(res, 400, { ok: false, error: 'Bad request' });
        const pu = await rd(userPath(who));
        if (!pu) return json(res, 404, { ok: false, error: 'No such player' });
        if (isAdminUser(pu)) return json(res, 400, { ok: false, error: 'That account is an admin. Remove its admin first' });
        const bn = (await rd(BANS)) || {}; bn.banned = bn.banned || {}; bn.muted = bn.muted || {};
        const rec = { name: pu.display, t: Date.now(), why: cleanText(b.why, 80) };
        if (mode === 'ban') bn.banned[who] = rec; else if (mode === 'mute') bn.muted[who] = rec; else { delete bn.banned[who]; delete bn.muted[who]; }
        await wr(BANS, bn);
        return json(res, 200, { ok: true, banned: bn.banned, muted: bn.muted });
      }
      if (b.action === 'ad_lb_del') {
        const map = b.map, who = cleanName(b.name).toLowerCase();
        if (!isBoard(map) || !validName(cleanName(b.name))) return json(res, 400, { ok: false, error: 'Bad request' });
        const m = await loadScores(map);
        if (!m[who]) return json(res, 404, { ok: false, error: 'No score for that player' });
        delete m[who]; await wr(scorePath(map), m);
        return json(res, 200, { ok: true, rows: await top(map) });
      }
      const d = (await rd(SG)) || { items: [] }; d.items = d.items || [];
      const adminRow = (i) => ({ id: i.id, text: i.text, by: i.by, votes: (i.v || []).length, reports: (i.r || []).length, t: i.t, st: i.st || '' });
      if (b.action === 'ad_list') return json(res, 200, { ok: true, items: d.items.map(adminRow).sort((a, c) => c.t - a.t) });
      const it = d.items.find((i) => i.id === b.id);
      if (!it) return json(res, 404, { ok: false, error: 'Idea not found' });
      if (b.action === 'ad_set') { if (!SG_STATUS.includes(b.st)) return json(res, 400, { ok: false, error: 'Bad status' }); it.st = b.st; }
      else if (b.action === 'ad_clear') it.r = [];
      else if (b.action === 'ad_del') d.items = d.items.filter((i) => i !== it);
      else if (b.action === 'ad_edit') { const t = cleanText(b.text, 240); if (t.length < 3) return json(res, 400, { ok: false, error: 'Text is too short' }); it.text = t; it.ed = Date.now(); }
      else return json(res, 400, { ok: false, error: 'Unknown action' });
      await wr(SG, d);
      return json(res, 200, { ok: true, items: d.items.map(adminRow).sort((a, c) => c.t - a.t) });
    }

    if (b.action === 'sg_list') {
      const k = verify(b.token) || null, au = k && (await findUser(k)), d = await rd(SG);
      if (isAdminUser(au)) { // admins see reported ideas too, with their report counts
        const base = sgView({ items: ((d && d.items) || []).map((i) => Object.assign({}, i, { r: [] })) }, k);
        const rep = {}; ((d && d.items) || []).forEach((i) => { rep[i.id] = (i.r || []).length; });
        return json(res, 200, { ok: true, admin: true, items: base.map((i) => Object.assign(i, { rep: rep[i.id] || 0 })) });
      }
      return json(res, 200, { ok: true, items: sgView(d, k) });
    }

    const key = verify(b.token);
    const u = key && (await findUser(key));
    if (!u) return json(res, 401, { ok: false, error: 'Please log in again' });

    const bans = (await rd(BANS)) || {};
    if (bans.banned && bans.banned[key]) return json(res, 403, { ok: false, error: 'This account is banned' });
    if (b.action === 'me') return json(res, 200, { ok: true, name: u.display, profile: u.profile || {}, admin: isAdminUser(u) });
    if (b.action === 'run_start') { if (await rlBlocked('rs-' + key, 40)) return json(res, 429, TOO_MANY); await rlFail('rs-' + key); const id = crypto.randomBytes(6).toString('hex'); await wr(RUNP(key), { id, t: Date.now() }); return json(res, 200, { ok: true, id }); }

    // Turn this account into an admin account with the secret code (the ADMIN_KEY). Wrong tries are slowed down and locked after 5.
    if (b.action === 'admin_claim') {
      const A = process.env.ADMIN_KEY;
      if (!A || A.length < 8) return json(res, 503, { ok: false, error: 'Admin is not set up on this server yet' });
      const f = u.af || { n: 0, t: 0 }, now = Date.now();
      if (f.n >= 5 && now - f.t < 900000) return json(res, 429, { ok: false, error: 'Too many wrong tries. Wait 15 minutes' });
      if (!adminOk(b.code)) {
        await new Promise((r) => setTimeout(r, 1000));
        await wr(userPath(key), Object.assign({}, u, { af: { n: (now - f.t < 900000 ? f.n : 0) + 1, t: now } }));
        return json(res, 401, { ok: false, error: 'Wrong code' });
      }
      const next = Object.assign({}, u, { admin: stamp(), af: { n: 0, t: 0 } });
      await wr(userPath(key), next);
      return json(res, 200, { ok: true, admin: true });
    }
    if (b.action === 'admin_off') {
      await wr(userPath(key), Object.assign({}, u, { admin: false }));
      return json(res, 200, { ok: true, admin: false });
    }

    // Lifetime counters, added to by the game when a run ends. Each call is capped so a tampered client cannot invent huge numbers.
    if (b.action === 'stats_add') {
      const CAP = { games: 1, time: 7200, bosses: 10, shots: 30000, hits: 30000 }, st = Object.assign({ games: 0, time: 0, bosses: 0, shots: 0, hits: 0 }, u.stats || {});
      for (const k of Object.keys(CAP)) { const v = Math.floor(Number(b.add && b.add[k])); if (v > 0) st[k] = (st[k] || 0) + Math.min(v, CAP[k]); }
      st.hits = Math.min(st.hits, st.shots);
      if (Number(b.add && b.add.games) > 0) { const mp = MAPS.includes(b.map) ? b.map : ''; await bump((m) => { m.since = m.since || Date.now(); if (mp) m.maps[mp] = (m.maps[mp] || 0) + 1; const x = dayOf(m, DAY()); x.games++; if (mp) { x.maps = x.maps || {}; x.maps[mp] = (x.maps[mp] || 0) + 1; } if (!x.players.includes(key) && x.players.length < 500) x.players.push(key); }); }
      await wr(userPath(key), Object.assign({}, (await findUser(key)) || u, { stats: st })); // merge into the latest copy so a save made at the same moment is not lost
      return json(res, 200, { ok: true });
    }

    // Loadout: points earned from runs, permanent weapon unlocks and the chosen starting weapon. Prices live here so they cannot be edited in the browser.
    if (b.action === 'ld_get' || b.action === 'ld_buy' || b.action === 'ld_equip' || b.action === 'ld_earn') {
      const LD_COST = {
        pistol: 0, revolver: 200, machinepistol: 350, marksmanpistol: 600, handcannon: 1000,
        smg: 400, microsmg: 500, tacticalsmg: 750, heavysmg: 1100, pdw: 1600,
        shotgun: 300, sawnoff: 400, pump: 650, slug: 1000, autoshotgun: 1500,
        carbine: 400, rifle: 600, sniper: 800, battlerifle: 1000, marksmanrifle: 1300,
        grenadelauncher: 900, flamethrower: 1000, rocket: 1200, minigun: 1800, railgun: 2500,
      };
      const ld = Object.assign({ pts: 0, owned: { pistol: true }, start: 'pistol' }, u.ld || {}); ld.owned = Object.assign({ pistol: true }, ld.owned || {});
      if (b.action === 'ld_earn') {
        // Coins come from the run's score (score / 50, half value above 20,000). The score is capped by wave so a made-up number cannot flood an account.
        const wave = Math.min(60, Math.max(0, Math.floor(Number(b.wave) || 0)));
        const bad = await useRun(key, b.run, wave, 0, 'e'); if (bad) return json(res, 200, { ok: false, error: bad });
        const sc = Math.max(0, Math.min(150000, wave * 20000 + 10000, Math.floor(Number(b.score) || 0)));
        const gain = sc <= 20000 ? Math.floor(sc / 50) : 400 + Math.floor((sc - 20000) / 100); ld.pts += gain;
        await wr(userPath(key), Object.assign({}, (await findUser(key)) || u, { ld }));
        return json(res, 200, { ok: true, ld, gain });
      }
      if (b.action === 'ld_buy') {
        const id = String(b.id || '');
        if (!(id in LD_COST)) return json(res, 400, { ok: false, error: 'Unknown weapon' });
        if (ld.owned[id]) return json(res, 400, { ok: false, error: 'You already own that' });
        if (ld.pts < LD_COST[id]) return json(res, 400, { ok: false, error: 'Not enough Loadout coins' });
        ld.pts -= LD_COST[id]; ld.owned[id] = true;
      } else if (b.action === 'ld_equip') {
        const id = String(b.id || '');
        if (!ld.owned[id]) return json(res, 400, { ok: false, error: 'Unlock it first' });
        ld.start = id;
      }
      if (b.action !== 'ld_get') await wr(userPath(key), Object.assign({}, (await findUser(key)) || u, { ld }));
      return json(res, 200, { ok: true, ld });
    }

    if (b.action === 'profile') {
      const patch = {};
      for (const k of Object.keys(PROFILE_KEYS)) if (b.patch && typeof b.patch[k] === PROFILE_KEYS[k]) patch[k] = b.patch[k];
      const prof = Object.assign({}, u.profile || {}, patch);
      if (b.patch && b.patch.ach && typeof b.patch.ach === 'object') { prof.ach = Object.assign({}, prof.ach || {}); ACH_IDS.forEach((id) => { if (b.patch.ach[id] === true && !prof.ach[id]) prof.ach[id] = Date.now(); }); }
      if (b.patch && typeof b.patch.kills === 'number' && b.patch.kills >= 0) { const old = prof.kills || 0; prof.kills = Math.max(old, Math.min(Math.floor(b.patch.kills), old + 3000)); }
      const next = Object.assign({}, (await findUser(key)) || u, { profile: prof });
      await wr(userPath(key), next);
      return json(res, 200, { ok: true, profile: next.profile });
    }

    if (b.action === 'sg_add' || b.action === 'sg_vote' || b.action === 'sg_report') {
      let d = (await rd(SG)) || { items: [] };
      d.items = d.items || [];
      const sgId0 = b.action === 'sg_vote' ? String(b.id) : '';
      if (b.action === 'sg_add') {
        if (bans.muted && bans.muted[key]) return json(res, 403, { ok: false, error: 'You are muted and cannot post ideas' });
        const text = String(b.text || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
        if (text.length < 8 || text.length > 240) return json(res, 400, { ok: false, error: 'Ideas must be 8 to 240 characters' });
        const now = Date.now(), mineRecent = d.items.filter((i) => i.k === key && now - i.t < 86400000);
        if (mineRecent.length >= 3) return json(res, 429, { ok: false, error: 'You can send 3 ideas per day. Try again tomorrow' });
        if (mineRecent.some((i) => now - i.t < 20000)) return json(res, 429, { ok: false, error: 'Please wait a moment before sending another idea' });
        if (d.items.some((i) => i.text.toLowerCase() === text.toLowerCase())) return json(res, 409, { ok: false, error: 'Someone already suggested that. Go vote for it instead' });
        d.items.push({ id: crypto.randomBytes(5).toString('hex'), text, by: u.display, k: key, t: now, v: [key], r: [] });
        if (d.items.length > SG_MAX) { d.items.sort((a, b) => (b.v || []).length - (a.v || []).length || b.t - a.t); d.items.length = SG_MAX; }
      } else {
        const it = d.items.find((i) => i.id === String(b.id));
        if (!it) return json(res, 404, { ok: false, error: 'That idea is gone' });
        if (b.action === 'sg_vote') { it.v = it.v || []; const at = it.v.indexOf(key); if (at >= 0) it.v.splice(at, 1); else it.v.push(key); }
        else { it.r = it.r || []; if (it.k === key) return json(res, 400, { ok: false, error: 'You cannot report your own idea' }); if (!it.r.includes(key)) it.r.push(key); }
      }
      await wr(SG, d);
      if (b.action === 'sg_vote') { // two people voting at once can overwrite each other: check our vote stuck and redo it from the fresh copy if not
        const want = (d.items.find((i) => i.id === sgId0) || { v: [] }).v.includes(key);
        for (let n = 0; n < 2; n++) {
          const back = (await rd(SG)) || { items: [] }, it2 = (back.items || []).find((i) => i.id === sgId0);
          if (!it2 || (it2.v || []).includes(key) === want) break;
          it2.v = it2.v || []; const at = it2.v.indexOf(key); if (at >= 0) it2.v.splice(at, 1); else it2.v.push(key);
          await wr(SG, back); d = back;
        }
      }
      return json(res, 200, { ok: true, items: sgView(d, key) });
    }

    if (b.action === 'submit') {
      const map = b.map, score = Math.floor(Number(b.score)), wave = Math.floor(Number(b.wave));
      if (!isBoard(map) || !(score >= 0) || score > 5e6 || !(wave >= 0) || wave > 500) return json(res, 400, { ok: false, error: 'Bad score' });
      if (score > wave * 20000 + 10000) return json(res, 400, { ok: false, error: 'That score is not possible for that wave' });
      const kills = Math.max(0, Math.min(1e5, Math.floor(Number(b.kills)) || 0)), time = Math.max(0, Math.min(1e5, Math.floor(Number(b.time)) || 0));
      const build = ['light', 'medium', 'heavy'].includes(b.build) ? b.build : '';
      // Runs that start with a Loadout gun are not posted. The client says what it started with, and the server also checks the weapon equipped on the account (Daily ignores the Loadout).
      const sw = b.sw && b.sw !== 'pistol' ? String(b.sw) : '';
      const accStart = !MAPS.includes(map) ? '' : (u.ld && u.ld.start && u.ld.start !== 'pistol' ? u.ld.start : '');
      if (sw || accStart) return json(res, 200, { ok: false, error: 'Runs that start with a Loadout gun are not posted to the leaderboard.' });
      { const bad = await useRun(key, b.run, wave, time, 'p'); if (bad) return json(res, 200, { ok: false, error: bad }); }
      for (let i = 0; i < 3; i++) { // read-modify-write with a check so concurrent submits don't drop each other
        const m = await loadScores(map), cur = m[key];
        if (cur && score <= cur.score) break;
        m[key] = { score, wave, kills, time, build, d: u.display, t: Date.now() };
        await wr(scorePath(map), m);
        const back = await rd(scorePath(map));
        if (back && back[key] && back[key].score >= score) break;
      }
      return json(res, 200, { ok: true, rows: await top(map) });
    }
    return json(res, 400, { ok: false, error: 'Unknown action' });
  } catch (e) {
    if (e instanceof StorageError) return json(res, 503, { ok: false, error: 'Account storage is unavailable right now. Please try again later.' });
    return json(res, 500, { ok: false, error: 'Server error' });
  }
}
