// Shared helpers for the API functions (the leading underscore keeps this file from being deployed as a route).
import { get, put, del } from '@vercel/blob';
import crypto from 'node:crypto';

const SECRET = process.env.BLOB_READ_WRITE_TOKEN || 'dev-secret';

// Storage errors must never look like "no data": a failed read used to be treated as an empty document, which made
// logins fail with "wrong password" and let a registration overwrite every existing account.
export class StorageError extends Error {}
const isMissing = (e) => !!e && (e.name === 'BlobNotFoundError' || /not.?found|does not exist/i.test(String(e.message)));
export async function rd(path) {
  let r;
  try { r = await get(path, { access: 'private', useCache: false }); }
  catch (e) { if (isMissing(e)) return null; throw new StorageError(String(e && e.message || e)); }
  if (!r || r.statusCode === 404) return null;
  if (r.statusCode !== 200) throw new StorageError('read status ' + r.statusCode);
  try { return JSON.parse(await new Response(r.stream).text()); } catch (e) { throw new StorageError('unreadable document'); }
}
export async function wr(path, obj) {
  try { return await put(path, JSON.stringify(obj), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' }); }
  catch (e) { throw new StorageError(String(e && e.message || e)); }
}
// Atomic create: returns false when the document already exists (used so two people cannot register one name).
export async function create(path, obj) {
  try { await put(path, JSON.stringify(obj), { access: 'private', allowOverwrite: false, addRandomSuffix: false, contentType: 'application/json' }); return true; }
  catch (e) { if (/already exists|exists/i.test(String(e && e.message))) return false; throw new StorageError(String(e && e.message || e)); }
}
export async function rm(path) { try { await del(path); } catch (e) { /* already gone */ } }

export const sign = (name) => name + '.' + crypto.createHmac('sha256', SECRET).update(name).digest('hex');
export function verify(tok) {
  if (typeof tok !== 'string') return null;
  const i = tok.lastIndexOf('.');
  if (i < 1) return null;
  const name = tok.slice(0, i);
  const a = Buffer.from(sign(name)), b = Buffer.from(tok);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? name : null;
}
export const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
export const USERS = 'zombie-survival/data.json'; // legacy single document (read-only; migrated lazily)
export const userPath = (k) => `zs/u/${k}.json`;
export const scorePath = (m) => `zs/scores/${m}.json`;
