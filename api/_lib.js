// Shared helpers for the API functions (the leading underscore keeps this file from being deployed as a route).
import { get, put, del } from '@vercel/blob';
import crypto from 'node:crypto';

// Storage backend: a Redis database when its env vars exist (Upstash via the Vercel Marketplace, free tier),
// otherwise Vercel Blob. Documents are JSON strings either way.
const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const REDIS = !!(REDIS_URL && REDIS_TOKEN);
// Presence, invites, signalling and lobbies are short-lived: let the database expire them so nothing piles up.
const EPHEMERAL = /^zs\/(pres|inv|sig|lobby|run|rl)\//;
// Set AUTH_SECRET in the project env to stop logins depending on the storage token. Tokens signed with the old secret keep working, so nobody is logged out.
const LEGACY_SECRET = process.env.BLOB_READ_WRITE_TOKEN || REDIS_TOKEN || 'dev-secret';
const SECRET = process.env.AUTH_SECRET || LEGACY_SECRET;

// Storage errors must never look like "no data": a failed read used to be treated as an empty document, which made
// logins fail with "wrong password" and let a registration overwrite every existing account.
export class StorageError extends Error {}
async function redis(cmd) {
  let r;
  try { r = await fetch(REDIS_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) }); }
  catch (e) { throw new StorageError('redis unreachable'); }
  let j; try { j = await r.json(); } catch (e) { throw new StorageError('redis bad response'); }
  if (!r.ok || j.error) throw new StorageError(String(j.error || r.status));
  return j.result;
}
const isMissing = (e) => !!e && (e.name === 'BlobNotFoundError' || /not.?found|does not exist/i.test(String(e.message)));
export async function rd(path) {
  if (REDIS) {
    const v = await redis(['GET', path]);
    if (v === null || v === undefined) return null;
    try { return JSON.parse(v); } catch (e) { throw new StorageError('unreadable document'); }
  }
  let r;
  try { r = await get(path, { access: 'private', useCache: false }); }
  catch (e) { if (isMissing(e)) return null; throw new StorageError(String(e && e.message || e)); }
  if (!r || r.statusCode === 404) return null;
  if (r.statusCode !== 200) throw new StorageError('read status ' + r.statusCode);
  try { return JSON.parse(await new Response(r.stream).text()); } catch (e) { throw new StorageError('unreadable document'); }
}
// Accounts from before the move live in the old Blob document. When using Redis that store may be unreachable, which must not block anyone.
export async function rdLegacy(path) {
  if (!REDIS) return rd(path);
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try { const r = await get(path, { access: 'private', useCache: false }); if (!r || r.statusCode !== 200) return null; return JSON.parse(await new Response(r.stream).text()); } catch (e) { return null; }
}
export async function wr(path, obj) {
  if (REDIS) { await redis(EPHEMERAL.test(path) ? ['SET', path, JSON.stringify(obj), 'EX', '172800'] : ['SET', path, JSON.stringify(obj)]); return {}; }
  try { return await put(path, JSON.stringify(obj), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' }); }
  catch (e) { throw new StorageError(String(e && e.message || e)); }
}
// Atomic create: returns false when the document already exists (used so two people cannot register one name).
export async function create(path, obj) {
  if (REDIS) return (await redis(EPHEMERAL.test(path) ? ['SET', path, JSON.stringify(obj), 'NX', 'EX', '172800'] : ['SET', path, JSON.stringify(obj), 'NX'])) === 'OK';
  try { await put(path, JSON.stringify(obj), { access: 'private', allowOverwrite: false, addRandomSuffix: false, contentType: 'application/json' }); return true; }
  catch (e) { if (/already exists|exists/i.test(String(e && e.message))) return false; throw new StorageError(String(e && e.message || e)); }
}
export async function rm(path) { try { if (REDIS) await redis(['DEL', path]); else await del(path); } catch (e) { /* already gone */ } }

const mac = (secret, name) => crypto.createHmac('sha256', secret).update(name).digest('hex');
export const sign = (name) => name + '.' + mac(SECRET, name);
export function verify(tok) {
  if (typeof tok !== 'string') return null;
  const i = tok.lastIndexOf('.');
  if (i < 1) return null;
  const name = tok.slice(0, i);
  const b = Buffer.from(tok);
  for (const sec of SECRET === LEGACY_SECRET ? [SECRET] : [SECRET, LEGACY_SECRET]) {
    const a = Buffer.from(name + '.' + mac(sec, name));
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return name;
  }
  return null;
}
// Lets the packaged desktop app (a different origin) call the API. Tokens travel in the body, never in cookies, so '*' is safe.
export function cors(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  return false;
}
export const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
export const USERS = 'zombie-survival/data.json'; // legacy single document (read-only; migrated lazily)
export const userPath = (k) => `zs/u/${k}.json`;
export const scorePath = (m) => `zs/scores/${m}.json`;
