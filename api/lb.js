// Accounts + leaderboard API. One document per account and one per leaderboard map in a private Vercel Blob store.
// (The old single shared document is only read, to migrate existing accounts and scores on demand.)
import crypto from 'node:crypto';
import { rd, rdLegacy, wr, create, sign, verify, hash, USERS, userPath, scorePath, StorageError, cors } from './_lib.js';

const MAPS = ['forest', 'town', 'waste'];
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
const ACH_IDS = ['first_blood', 'slayer', 'survivor5', 'survivor10', 'wasteland8', 'bd5', 'bd_hard8', 'bd_nightmare5', 'settlement', 'reviver', 'teamwork', 'caller', 'stormy', 'foggy', 'nightowl', 'daily3', 'untouched', 'boss_first', 'boss_three', 'boss_final', 'cover', 'overheat', 'pyro', 'survivor20'];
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
async function top(map) {
  const m = await loadScores(map), keys = Object.keys(m).sort((a, b) => m[b].score - m[a].score).slice(0, 25);
  const names = await Promise.all(keys.map(async (k) => { const u = await rd(userPath(k)).catch(() => null); return u ? u.display : (m[k].d || k); }));
  return keys.map((u, i) => ({ name: names[i], score: m[u].score, wave: m[u].wave, kills: m[u].kills || 0, time: m[u].time || 0, build: m[u].build || '' }));
}
const json = (res, code, o) => res.status(code).json(o);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (cors(req, res)) return;
  try {
    if (req.method === 'GET') {
      const map = isBoard(req.query.map) ? req.query.map : 'forest';
      return json(res, 200, { ok: true, rows: await top(map) });
    }
    if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Method not allowed' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

    if (b.action === 'register' || b.action === 'login') {
      const name = cleanName(b.name), key = name.toLowerCase(), pw = String(b.password || '');
      if (!validName(name)) return json(res, 400, { ok: false, error: 'Username: 3-16 letters, numbers, _ or -' });
      if (pw.length < 4 || pw.length > 64) return json(res, 400, { ok: false, error: 'Password must be 4-64 characters' });
      if (b.action === 'register') {
        if (await findUser(key)) return json(res, 409, { ok: false, error: 'That username is taken' });
        const salt = crypto.randomBytes(16).toString('hex');
        const rec = { display: name, salt, hash: hash(pw, salt), created: Date.now(), profile: {} };
        if (!(await create(userPath(key), rec))) return json(res, 409, { ok: false, error: 'That username is taken' });
        return json(res, 200, { ok: true, name, token: sign(key), profile: {} });
      }
      const u = await findUser(key);
      if (!u || !same(hash(pw, u.salt), u.hash)) return json(res, 401, { ok: false, error: 'Wrong username or password' });
      return json(res, 200, { ok: true, name: u.display, token: sign(key), profile: u.profile || {} });
    }

    const key = verify(b.token);
    const u = key && (await findUser(key));
    if (!u) return json(res, 401, { ok: false, error: 'Please log in again' });

    if (b.action === 'me') return json(res, 200, { ok: true, name: u.display, profile: u.profile || {} });

    if (b.action === 'profile') {
      const patch = {};
      for (const k of Object.keys(PROFILE_KEYS)) if (b.patch && typeof b.patch[k] === PROFILE_KEYS[k]) patch[k] = b.patch[k];
      const prof = Object.assign({}, u.profile || {}, patch);
      if (b.patch && b.patch.ach && typeof b.patch.ach === 'object') { prof.ach = Object.assign({}, prof.ach || {}); ACH_IDS.forEach((id) => { if (b.patch.ach[id] === true && !prof.ach[id]) prof.ach[id] = Date.now(); }); }
      if (b.patch && typeof b.patch.kills === 'number' && b.patch.kills >= 0) { const old = prof.kills || 0; prof.kills = Math.max(old, Math.min(Math.floor(b.patch.kills), old + 3000)); }
      const next = Object.assign({}, u, { profile: prof });
      await wr(userPath(key), next);
      return json(res, 200, { ok: true, profile: next.profile });
    }

    if (b.action === 'submit') {
      const map = b.map, score = Math.floor(Number(b.score)), wave = Math.floor(Number(b.wave));
      if (!isBoard(map) || !(score >= 0) || score > 5e6 || !(wave >= 0) || wave > 500) return json(res, 400, { ok: false, error: 'Bad score' });
      const kills = Math.max(0, Math.min(1e5, Math.floor(Number(b.kills)) || 0)), time = Math.max(0, Math.min(1e5, Math.floor(Number(b.time)) || 0));
      const build = ['light', 'medium', 'heavy'].includes(b.build) ? b.build : '';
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
