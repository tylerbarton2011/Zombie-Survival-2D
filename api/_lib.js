// Shared helpers for the API functions (the leading underscore keeps this file from being deployed as a route).
import { get, put, del } from '@vercel/blob';
import crypto from 'node:crypto';

const SECRET = process.env.BLOB_READ_WRITE_TOKEN || 'dev-secret';

export async function rd(path) {
  try {
    const r = await get(path, { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200) return null;
    return JSON.parse(await new Response(r.stream).text());
  } catch (e) { return null; }
}
export const wr = (path, obj) => put(path, JSON.stringify(obj), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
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
export const USERS = 'zombie-survival/data.json';
