// Multiplayer service: presence, friends, invites, lobbies and WebRTC signalling.
// Real-time game traffic goes peer-to-peer (WebRTC); this API only brokers who is where.
import { rd, rdLegacy, wr, rm, verify, USERS, userPath, StorageError, cors } from './_lib.js';

const ONLINE_MS = 120000;
const MAX_PLAYERS = 4;
const MAPS = ['forest', 'town', 'waste', 'frost', 'farm', 'metro', 'base'];
const BUILDS = ['light', 'medium', 'heavy'];
const P = {
  pres: (u) => `zs/pres/${u}.json`, fr: (u) => `zs/fr/${u}.json`, inv: (u) => `zs/inv/${u}.json`,
  lob: (c) => `zs/lobby/${c}.json`, sig: (c, f, t) => `zs/sig/${c}/${f}__${t}.json`,
};
const now = () => Date.now();
const fail = (res, code, error) => res.status(code).json({ ok: false, error });
const ok = (res, o) => res.status(200).json(Object.assign({ ok: true }, o || {}));
const goodCode = (c) => typeof c === 'string' && /^[A-Z0-9]{4}$/.test(c);
const key = (n) => String(n || '').trim().toLowerCase();

const nameCache = new Map(); // warm-instance cache: saves a storage read on every poll
async function display(k) {
  const c = nameCache.get(k);
  if (c && now() - c.t < 600000) return c.v;
  let u = await rd(userPath(k));
  if (!u) { const old = await rdLegacy(USERS); u = old && old.users && old.users[k]; } // account not migrated yet
  const v = u ? u.display : null;
  if (v) nameCache.set(k, { t: now(), v });
  return v;
}
async function friendsDoc(k) {
  const d = (await rd(P.fr(k))) || {};
  return { friends: d.friends || [], incoming: d.incoming || [] };
}
// Read-modify-write with a verify pass so two near-simultaneous edits don't silently drop one.
async function edit(path, def, fn, check) {
  for (let i = 0; i < 3; i++) {
    const cur = (await rd(path)) || def();
    const next = fn(cur);
    if (next === false) return null;
    await wr(path, next);
    if (!check) return next;
    const back = await rd(path);
    if (back && check(back)) return back;
  }
  return null;
}
const lobbyView = (l) => l && { code: l.code, host: l.host, map: l.map, status: l.status, seed: l.seed, members: l.members, rev: l.rev };

// Banned accounts must not use co-op or friends either. The list is cached briefly per server instance to save storage reads.
let bansCache = { t: 0, v: {} };
async function isBanned(k) {
  if (Date.now() - bansCache.t > 60000) { try { bansCache = { t: Date.now(), v: ((await rd('zs/bans.json')) || {}).banned || {} }; } catch (e) { bansCache.t = Date.now() - 30000; } }
  return !!bansCache.v[k];
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (cors(req, res)) return;
  if (req.method !== 'POST') return fail(res, 405, 'Method not allowed');
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const me = verify(b.token);
    if (!me) return fail(res, 401, 'Please log in again');
    if (await isBanned(me)) return fail(res, 403, 'This account is banned');
    const myName = (await display(me)) || me;

    switch (b.action) {
      // ---------------------------------------------------------------- poll
      case 'poll': {
        if (b.hb) await wr(P.pres(me), { t: now(), d: myName, lobby: b.lobby || null });
        const out = {};
        const fr = await friendsDoc(me);
        out.incoming = fr.incoming;
        if (b.full) {
          const rows = await Promise.all(fr.friends.map(async (f) => {
            const p = await rd(P.pres(f));
            const online = !!p && now() - p.t < ONLINE_MS;
            return { name: (p && p.d) || f, online, lobby: online ? p.lobby || null : null };
          }));
          out.friends = rows;
        }
        const inv = (await rd(P.inv(me))) || { list: [] };
        out.invites = inv.list.filter((i) => now() - i.t < 120000);
        if (b.lobby && goodCode(b.lobby)) {
          const l = await rd(P.lob(b.lobby));
          out.lobby = l && l.members.some((m) => m.k === me) ? lobbyView(l) : null;
          if (out.lobby && b.full && l.host === me) {
            // Host prunes members that stopped sending heartbeats.
            const stale = [];
            for (const m of l.members) {
              if (m.k === me) continue;
              const p = await rd(P.pres(m.k));
              if (!p || now() - p.t > 150000) stale.push(m.k);
            }
            if (stale.length) {
              const nl = await edit(P.lob(l.code), () => l, (c) => { c.members = c.members.filter((m) => !stale.includes(m.k)); c.rev++; return c; });
              if (nl) out.lobby = lobbyView(nl);
            }
          }
          const from = Array.isArray(b.sigFrom) ? b.sigFrom.slice(0, 4) : [];
          if (out.lobby && from.length) {
            out.sig = [];
            await Promise.all(from.map(async (f) => {
              const fk = key(f);
              const d = await rd(P.sig(b.lobby, fk, me));
              if (!d) return;
              const seen = (b.seen && b.seen[fk]) || 0;
              d.msgs.filter((m) => m.seq > seen).forEach((m) => out.sig.push({ from: fk, seq: m.seq, type: m.type, data: m.data }));
            }));
          }
        }
        return ok(res, out);
      }

      // ---------------------------------------------------------------- friends
      case 'friend_add': {
        const to = key(b.to);
        if (!to || to === me) return fail(res, 400, 'Enter another player\'s username');
        const dn = await display(to);
        if (!dn) return fail(res, 404, 'No player called "' + String(b.to).slice(0, 16) + '"');
        const mine = await friendsDoc(me);
        if (mine.friends.includes(to)) return fail(res, 409, dn + ' is already your friend');
        if (mine.incoming.includes(to)) return acceptFriend(res, me, to, dn);
        const theirs = await friendsDoc(to);
        if (theirs.incoming.includes(me)) return fail(res, 409, 'Request already sent to ' + dn);
        await edit(P.fr(to), () => ({ friends: [], incoming: [] }), (c) => { c.incoming = (c.incoming || []).concat(me); return c; }, (c) => c.incoming.includes(me));
        return ok(res, { msg: 'Friend request sent to ' + dn });
      }
      case 'friend_accept': return acceptFriend(res, me, key(b.from), null);
      case 'friend_decline': {
        const f = key(b.from);
        await edit(P.fr(me), () => ({ friends: [], incoming: [] }), (c) => { c.incoming = (c.incoming || []).filter((x) => x !== f); return c; });
        return ok(res);
      }
      case 'friend_remove': {
        const f = key(b.name);
        const rmv = (u, o) => edit(P.fr(u), () => ({ friends: [], incoming: [] }), (c) => { c.friends = (c.friends || []).filter((x) => x !== o); return c; }, (c) => !c.friends.includes(o));
        await Promise.all([rmv(me, f), rmv(f, me)]);
        return ok(res);
      }

      // ---------------------------------------------------------------- invites
      case 'invite': {
        const to = key(b.to), l = goodCode(b.code) && (await rd(P.lob(b.code)));
        if (!l || !l.members.some((m) => m.k === me)) return fail(res, 400, 'You are not in that lobby');
        if (!(await friendsDoc(me)).friends.includes(to)) return fail(res, 403, 'You can only invite friends');
        if (l.members.length >= MAX_PLAYERS) return fail(res, 409, 'Your lobby is full');
        await edit(P.inv(to), () => ({ list: [] }), (c) => { c.list = (c.list || []).filter((i) => i.code !== l.code && now() - i.t < 120000).concat({ from: myName, code: l.code, t: now() }); return c; });
        return ok(res, { msg: 'Invite sent' });
      }
      case 'invite_clear': {
        await edit(P.inv(me), () => ({ list: [] }), (c) => { c.list = (c.list || []).filter((i) => i.code !== b.code); return c; });
        return ok(res);
      }

      // ---------------------------------------------------------------- lobbies
      case 'lobby_create': {
        const role = ['medic', 'engineer', 'scout'].includes(b.role) ? b.role : '', build = BUILDS.includes(b.build) ? b.build : 'medium', map = MAPS.includes(b.map) ? b.map : 'forest';
        let code = '';
        for (let i = 0; i < 8; i++) {
          const c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
          const ex = await rd(P.lob(c));
          if (!ex || now() - ex.t > 3600000) { code = c; break; }
        }
        if (!code) return fail(res, 500, 'Could not create a lobby, try again');
        const l = { code, host: me, map, status: 'lobby', seed: 0, rev: 1, t: now(), members: [{ k: me, d: myName, build, role }] };
        await wr(P.lob(code), l);
        return ok(res, { lobby: lobbyView(l) });
      }
      case 'lobby_join': {
        const code = String(b.code || '').trim().toUpperCase(), build = BUILDS.includes(b.build) ? b.build : 'medium';
        if (!goodCode(code)) return fail(res, 400, 'Lobby codes are 4 letters or numbers');
        let err = null;
        const l = await edit(P.lob(code), () => null, (c) => {
          if (!c || !c.code || c.status === 'closed') { err = 'Lobby not found'; return false; }
          if (c.members.some((m) => m.k === me)) return c;
          if (c.status !== 'lobby') { err = 'That game has already started'; return false; }
          if (c.members.length >= MAX_PLAYERS) { err = 'That lobby is full (4/4)'; return false; }
          c.members.push({ k: me, d: myName, build, role: ['medic', 'engineer', 'scout'].includes(b.role) ? b.role : '' }); c.rev++; return c;
        }, (c) => c.members.some((m) => m.k === me));
        if (err) return fail(res, err === 'Lobby not found' ? 404 : 409, err);
        if (!l) return fail(res, 409, 'Could not join, try again');
        if (l.members.length > MAX_PLAYERS) { await leave(me, code); return fail(res, 409, 'That lobby is full (4/4)'); }
        await edit(P.inv(me), () => ({ list: [] }), (c) => { c.list = (c.list || []).filter((i) => i.code !== code); return c; });
        return ok(res, { lobby: lobbyView(l) });
      }
      case 'lobby_leave': {
        await leave(me, String(b.code || ''));
        return ok(res);
      }
      case 'lobby_set': {
        const code = String(b.code || '');
        if (!goodCode(code)) return fail(res, 400, 'Bad lobby');
        const l = await edit(P.lob(code), () => null, (c) => {
          if (!c || !c.members) return false;
          const m = c.members.find((x) => x.k === me);
          if (!m) return false;
          if (BUILDS.includes(b.build) && c.status === 'lobby') m.build = b.build;
          if (typeof b.role === 'string' && ['', 'medic', 'engineer', 'scout'].includes(b.role) && c.status === 'lobby') m.role = b.role;
          if (MAPS.includes(b.map) && c.host === me && c.status === 'lobby') c.map = b.map;
          c.rev++; return c;
        });
        return l ? ok(res, { lobby: lobbyView(l) }) : fail(res, 404, 'Lobby not found');
      }
      case 'lobby_start':
      case 'lobby_end': {
        const code = String(b.code || '');
        if (!goodCode(code)) return fail(res, 400, 'Bad lobby');
        let err = null;
        const starting = b.action === 'lobby_start';
        const l = await edit(P.lob(code), () => null, (c) => {
          if (!c || c.host !== me) { err = 'Only the host can do that'; return false; }
          c.status = starting ? 'playing' : 'lobby'; c.seed = starting ? Math.floor(Math.random() * 1e9) : 0; c.rev++; return c;
        });
        return l ? ok(res, { lobby: lobbyView(l) }) : fail(res, 403, err || 'Lobby not found');
      }

      // ---------------------------------------------------------------- signalling
      case 'sig': {
        const code = String(b.code || ''), to = key(b.to);
        const l = goodCode(code) && (await rd(P.lob(code)));
        if (!l || !l.members.some((m) => m.k === me) || !l.members.some((m) => m.k === to)) return fail(res, 400, 'Not in lobby');
        if (typeof b.data !== 'string' && typeof b.data !== 'object') return fail(res, 400, 'Bad data');
        if (JSON.stringify(b.data).length > 20000) return fail(res, 413, 'Too large');
        const path = P.sig(code, me, to);
        const d = (await rd(path)) || { msgs: [], seq: 0 };
        d.seq++; d.msgs.push({ seq: d.seq, type: String(b.type).slice(0, 12), data: b.data }); d.msgs = d.msgs.slice(-6);
        await wr(path, d);
        return ok(res, { seq: d.seq });
      }
      default: return fail(res, 400, 'Unknown action');
    }
  } catch (e) {
    if (e instanceof StorageError) return fail(res, 503, 'Storage unavailable, retrying');
    return fail(res, 500, 'Server error');
  }
}

async function leave(me, code) {
  if (!goodCode(code)) return;
  const l = await rd(P.lob(code));
  if (!l || !l.members.some((m) => m.k === me)) return;
  if (l.host === me) {
    // Host leaving closes the lobby for everyone.
    await wr(P.lob(code), Object.assign(l, { members: [], status: 'closed', rev: l.rev + 1, t: 0 }));
    return;
  }
  await edit(P.lob(code), () => l, (c) => { c.members = c.members.filter((m) => m.k !== me); c.rev++; return c; }, (c) => !c.members.some((m) => m.k === me));
}

async function acceptFriend(res, me, from, dn) {
  const names = dn || (await display(from));
  if (!names) return fail(res, 404, 'Player not found');
  const mine = await friendsDoc(me);
  if (!mine.incoming.includes(from) && !mine.friends.includes(from)) return fail(res, 404, 'No request from that player');
  const add = (u, o) => edit(P.fr(u), () => ({ friends: [], incoming: [] }), (c) => {
    c.incoming = (c.incoming || []).filter((x) => x !== o);
    if (!(c.friends || (c.friends = [])).includes(o)) c.friends.push(o); return c;
  }, (c) => c.friends.includes(o));
  await Promise.all([add(me, from), add(from, me)]);
  return ok(res, { msg: 'You and ' + names + ' are now friends' });
}
