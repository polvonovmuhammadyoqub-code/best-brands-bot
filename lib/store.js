// Ma'lumotlar ombori: Vercel Blob (yopiq). LOCAL_DIR berilsa, sinov uchun oddiy fayllar.
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import fs from 'node:fs/promises';
import { PRODUCTS } from './seed.js';

const DIR = process.env.LOCAL_DIR;
export const FAQ = [
  ['Qanday buyurtma beraman?', '«Do‘konni ochish» tugmasini bosing, kiyim va o‘lchamni tanlab savatga qo‘shing. Keyin ism, telefon va manzilni yozib, «Buyurtma berish»ni bosing. Buyurtma raqami shu chatga keladi.'],
  ['To‘lov qanday bo‘ladi?', 'Avval admin mahsulot borligini tasdiqlaydi. Keyin bot do‘kon kartasini yuboradi. Pulni o‘tkazib, chek rasmini shu chatga yuborasiz.'],
  ['Yetkazib berish qancha turadi?', 'Narxi va muddati manzilingizga bog‘liq. Buyurtma berganingizdan keyin admin aniq javob beradi.'],
  ['O‘lchamni qanday tanlayman?', 'Menyudagi «O‘lcham topish»ni bosing: bo‘y va vazningizga qarab taxminiy o‘lcham chiqadi. Ikkilansangiz, admindan so‘rang.'],
  ['Kiyim to‘g‘ri kelmasa-chi?', 'Almashtirish va qaytarish shartlarini buyurtmadan oldin admin bilan kelishib oling.'],
  ['Karta ma’lumotim xavfsizmi?', 'Biz faqat kartangizning oxirgi 4 raqamini so‘raymiz. To‘liq raqam, muddat, CVV va SMS kodni hech kimga bermang, admin ham ularni so‘ramaydi.'],
];
const INIT = {
  shop: () => ({ products: PRODUCTS, faq: FAQ, admins: [], subs: [],
    set: { nom: 'best brands', telegram: process.env.OWNER || 'mupolvonov', telefon: '+998921985099', shahar: 'Toshkent', manzil: '', karta: '', kartaEgasi: '' } }),
  orders: () => ({ last: 1000, list: [] }),
};
const mem = {};
class Conflict extends Error {}

async function read(k) {
  if (DIR) { try { return { v: JSON.parse(await fs.readFile(`${DIR}/${k}.json`, 'utf8')) }; } catch { return { v: INIT[k]() }; } }
  const r = await get(`db/${k}.json`, { access: 'private', useCache: false });
  if (!r) return { v: INIT[k]() };
  return { v: JSON.parse(await new Response(r.stream).text()), etag: r.blob.etag.replace(/^W\//, '') };   // siqilgan javobda belgi W/ bilan keladi, yozishda esa tozasi kerak
}
async function write(k, v, etag) {
  const s = JSON.stringify(v);
  if (DIR) { await fs.mkdir(DIR, { recursive: true }); return fs.writeFile(`${DIR}/${k}.json`, s); }
  try { await put(`db/${k}.json`, s, { access: 'private', contentType: 'application/json', ...(etag ? { ifMatch: etag, allowOverwrite: true } : {}) }); }
  catch (e) { if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) throw new Conflict(); throw e; }
}
// ttl: necha ms eskirgan nusxa ham bo'laveradi (bepul limitni tejaydi)
export async function load(k, ttl = 0) {
  const m = mem[k]; if (m && Date.now() - m.t < ttl) return m.v;
  const { v } = await read(k); mem[k] = { v, t: Date.now() }; return v;
}
// O'qib, o'zgartirib, yozadi. Ikki kishi bir paytda yozsa, qaytadan urinadi.
// fn "false" qaytarsa, hech narsa yozilmaydi.
export async function update(k, fn) {
  for (let i = 0; i < 6; i++) {
    const { v, etag } = await read(k); const out = await fn(v);
    if (out === false) return { v, out };
    try { await write(k, v, etag); mem[k] = { v, t: Date.now() }; return { v, out }; }
    catch (e) { if (!(e instanceof Conflict)) throw e; console.warn('baza band', k, i, etag); await new Promise(r => setTimeout(r, 80 + Math.random() * 250)); }
  }
  throw new Error('Baza band, qayta urinib ko‘ring');
}
export async function savePhoto(name, buf) {
  if (DIR) { await fs.mkdir(`${DIR}/foto`, { recursive: true }); return fs.writeFile(`${DIR}/foto/${name}`, buf); }
  await put(`foto/${name}`, buf, { access: 'private', contentType: 'image/jpeg' });
}
export async function readPhoto(name) {
  if (DIR) { try { return await fs.readFile(`${DIR}/foto/${name}`); } catch { return null; } }
  const r = await get(`foto/${name}`, { access: 'private' }); return r ? r.stream : null;
}
