// Accounts + leaderboard API. One JSON document in a private Vercel Blob store.
import { get, put } from '@vercel/blob';
import crypto from 'node:crypto';

const FILE = 'zombie-survival/data.json';
const MAPS = ['forest', 'town', 'waste'];
const SECRET = process.env.BLOB_READ_WRITE_TOKEN || 'dev-secret';

async function load() {
  try {
    const r = await get(FILE, { access: 'private' });
    if (!r || r.statusCode !== 200) return { users: {}, scores: {} };
    return JSON.parse(await new Response(r.stream).text());
  } catch (e) { return { users: {}, scores: {} }; }
}
const save = (d) => put(FILE, JSON.stringify(d), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const sign = (name) => name + '.' + crypto.createHmac('sha256', SECRET).update(name).digest('hex');
function verify(tok) {
  if (typeof tok !== 'string') return null;
  const i = tok.lastIndexOf('.');
  if (i < 1) return null;
  const name = tok.slice(0, i);
  const a = Buffer.from(sign(name)), b = Buffer.from(tok);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? name : null;
}
const cleanName = (n) => String(n || '').trim();
const validName = (n) => /^[A-Za-z0-9_-]{3,16}$/.test(n);

function top(d, map) {
  const m = d.scores[map] || {};
  return Object.keys(m).map((u) => ({ name: d.users[u] ? d.users[u].display : u, score: m[u].score, wave: m[u].wave, kills: m[u].kills || 0, time: m[u].time || 0, build: m[u].build || '' }))
    .sort((a, b) => b.score - a.score).slice(0, 25);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const map = MAPS.includes(req.query.map) ? req.query.map : 'forest';
      return res.status(200).json({ ok: true, rows: top(await load(), map) });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const d = await load();

    if (b.action === 'register' || b.action === 'login') {
      const name = cleanName(b.name), key = name.toLowerCase(), pw = String(b.password || '');
      if (!validName(name)) return res.status(400).json({ ok: false, error: 'Username: 3-16 letters, numbers, _ or -' });
      if (pw.length < 4 || pw.length > 64) return res.status(400).json({ ok: false, error: 'Password must be 4-64 characters' });
      if (b.action === 'register') {
        if (d.users[key]) return res.status(409).json({ ok: false, error: 'That username is taken' });
        const salt = crypto.randomBytes(16).toString('hex');
        d.users[key] = { display: name, salt, hash: hash(pw, salt), created: Date.now() };
        await save(d);
      } else {
        const u = d.users[key];
        if (!u || hash(pw, u.salt) !== u.hash) return res.status(401).json({ ok: false, error: 'Wrong username or password' });
      }
      return res.status(200).json({ ok: true, name: d.users[key].display, token: sign(key) });
    }

    if (b.action === 'submit') {
      const key = verify(b.token);
      if (!key || !d.users[key]) return res.status(401).json({ ok: false, error: 'Please log in again' });
      const map = b.map, score = Math.floor(Number(b.score)), wave = Math.floor(Number(b.wave));
      if (!MAPS.includes(map) || !(score >= 0) || score > 5e6 || !(wave >= 0) || wave > 500) return res.status(400).json({ ok: false, error: 'Bad score' });
      d.scores[map] = d.scores[map] || {};
      const cur = d.scores[map][key];
      if (!cur || score > cur.score) { const kills = Math.max(0, Math.min(1e5, Math.floor(Number(b.kills)) || 0)), time = Math.max(0, Math.min(1e5, Math.floor(Number(b.time)) || 0));
        const build = ['light', 'medium', 'heavy'].includes(b.build) ? b.build : '';
        d.scores[map][key] = { score, wave, kills, time, build, t: Date.now() }; await save(d); }
      return res.status(200).json({ ok: true, rows: top(d, map) });
    }
    return res.status(400).json({ ok: false, error: 'Unknown action' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
}
