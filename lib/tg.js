import crypto from 'node:crypto';
const API = process.env.TG_API || 'https://api.telegram.org';
export const HOST = 'https://' + (process.env.PUBLIC_HOST || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'localhost');
// Webhook siri tokendan hosil bo'ladi, alohida yozish shart emas
export const SIR = process.env.WEBHOOK_SECRET || crypto.createHmac('sha256', process.env.BOT_TOKEN || '').update('webhook').digest('hex');
export const BOT = process.env.BOT_NAME || 'Toshkentstore_bot';
export async function tg(method, body = {}) {
  const f = body instanceof FormData;
  const r = await fetch(`${API}/bot${process.env.BOT_TOKEN}/${method}`, { method: 'POST', body: f ? body : JSON.stringify(body), headers: f ? {} : { 'content-type': 'application/json' } });
  const j = await r.json(); if (!j.ok) { const e = new Error(`${method}: ${j.description}`); e.code = j.error_code; e.retry = j.parameters?.retry_after; throw e; }
  return j.result;
}
// Foydalanuvchi botni bloklagan bo'lsa ham jarayon to'xtamasin
export const quiet = (m, b) => tg(m, b).catch(e => { console.warn(e.message); return null; });
export const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const som = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' so‘m';
export const photo = p => p.surat.startsWith('img/') ? `${HOST}/foto/${p.surat.slice(4).replace('.webp', '.jpg')}?v=2` : `${HOST}/${p.surat}`;
export const same = (a, b) => { const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b ?? '')); return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y); };
// Mini App kim tomonidan ochilganini Telegram imzosi orqali tekshiradi
export function whois(initData) {
  if (!process.env.BOT_TOKEN) return null;
  const q = new URLSearchParams(initData || ''), hash = q.get('hash'); if (!hash) return null; q.delete('hash');
  const s = [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const key = crypto.createHmac('sha256', 'WebAppData').update(process.env.BOT_TOKEN).digest();
  if (!same(crypto.createHmac('sha256', key).update(s).digest('hex'), hash)) return null;
  if (Date.now() / 1000 - Number(q.get('auth_date')) > 86400) return null;
  try { return JSON.parse(q.get('user')); } catch { return null; }
}
// Oddiy saytdan berilgan buyurtmani mijoz botga ulashi uchun havoladagi kod
export const kod = o => crypto.createHmac('sha256', process.env.BOT_TOKEN || '').update(`buyurtma:${o.id}:${o.vaqt}`).digest('hex').slice(0, 20);
export const izi = s => crypto.createHmac('sha256', process.env.BOT_TOKEN || '').update('ip:' + s).digest('hex').slice(0, 16);
// Sotuvda bor o'lchamlar; bo'sh bo'lsa, kiyim tugagan
export const bor = p => p.tugagan ? [] : p.olchamlar.filter(s => !(p.yoq || []).includes(s));
export const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
