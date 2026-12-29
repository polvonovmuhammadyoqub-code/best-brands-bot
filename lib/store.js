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

// Bir martalik: ayollar kiyimi erkaklarnikiga almashtirildi (rasm, nom, tavsif, o'lcham). Admin o'zgartirgan kiyimga tegmaydi.
const ERKAK = {"sviter-orma": {"olchamlar": ["S", "M", "L", "XL"], "tavsif": "Erkaklar uchun yirik naqshli qalin to‘qima sviter. Bichimi erkin, yengi uzun."}, "trench-bej": {"olchamlar": ["S", "M", "L", "XL"], "tavsif": "Erkaklar uchun ikki qator tugmali klassik trench. Bichimi to‘g‘ri, belbog‘ini bo‘sh bog‘lasa ham bo‘ladi."}, "tufli-bej": {"nom": "Bej derbi tufli", "olchamlar": ["40", "41", "42", "43", "44", "45"], "tavsif": "Erkaklar uchun zamsh derbi tufli. Tagi charm, kundalik kiyimga ham, ofisga ham mos."}, "shim-keng-bej": {"olchamlar": ["S", "M", "L", "XL"], "tavsif": "Erkaklar uchun beli baland, ikki taxlamali keng shim. Matosi og‘ir tushadi, g‘ijimlanmaydi."}, "shim-qora": {"olchamlar": ["S", "M", "L", "XL"], "tavsif": "Erkaklar shimi: belida ikki taxlama, pochasi to‘pig‘igacha torayib boradi."}, "sharf-jun": {"tavsif": "Keng va mayin erkaklar sharfi, cheti popukli. Palto va sviter bilan yaxshi turadi."}};
const ESKI = {"sviter-orma": {"nom": "O‘rma sviter", "tavsif": "Yirik naqshli qalin to‘qima. Bichimi keng, yengi uzun.", "olchamlar": ["S", "M", "L"]}, "trench-bej": {"nom": "Belbog‘li trench", "tavsif": "Ikki qator tugmali klassik trench. Belbog‘i qomatni ajratib turadi.", "olchamlar": ["S", "M", "L"]}, "tufli-bej": {"nom": "Bej tufli", "tavsif": "Uchi ingichka, poshnasi barqaror charm tufli.", "olchamlar": ["35", "36", "37", "38", "39", "40"]}, "shim-keng-bej": {"nom": "Keng klassik shim", "tavsif": "Beli baland, pochasi keng ayollar shimi. Matosi og‘ir tushadi, g‘ijimlanmaydi.", "olchamlar": ["XS", "S", "M", "L"]}, "shim-qora": {"nom": "Qora taxlamali shim", "tavsif": "Belida ikki taxlama, pochasi torayib boradi.", "olchamlar": ["XS", "S", "M", "L"]}, "sharf-jun": {"nom": "Jun sharf", "tavsif": "Keng va mayin sharf, cheti popukli.", "olchamlar": ["Bir o‘lcham"]}};
function erkak(v) {
  if (v.erkak1) return false;
  for (const p of v.products || []) {
    const n = ERKAK[p.id], e = ESKI[p.id];
    if (!n || p.nom !== e.nom || p.tavsif !== e.tavsif) continue;
    Object.assign(p, n); if (p.yoq) p.yoq = p.yoq.filter(x => n.olchamlar ? n.olchamlar.includes(x) : true);
  }
  v.erkak1 = 1; return true;
}
const mem = {};
class Conflict extends Error {}

async function read(k) {
  if (DIR) { try { return { v: JSON.parse(await fs.readFile(`${DIR}/${k}.json`, 'utf8')) }; } catch { return { v: INIT[k]() }; } }
  const r = await get(`db/${k}.json`, { access: 'private', useCache: false });
  if (!r) return { v: INIT[k]() };
  const v = JSON.parse(await new Response(r.stream).text());
  if (k === 'shop') erkak(v);   // yozilganda saqlanadi
  return { v, etag: r.blob.etag.replace(/^W\//, '') };   // siqilgan javobda belgi W/ bilan keladi, yozishda esa tozasi kerak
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
