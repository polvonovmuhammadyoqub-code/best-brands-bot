import { load, FAQ } from '../lib/store.js';
import { BOT } from '../lib/tg.js';
// Admin o'zgartirmagan javoblar saytda saytga mos matn bilan chiqadi
const SAYT = [
  'Kiyim va o‘lchamni tanlab, savatga qo‘shing. Ism, telefon va manzilni yozib, «Buyurtma berish»ni bosing. Buyurtma raqami darhol chiqadi.',
  'Avval sotuvchi mahsulot borligini tasdiqlaydi, keyin do‘kon kartasini yuboradi. Undan oldin pul o‘tkazmang.',
  'Narxi va muddati manzilingizga bog‘liq. Buyurtma berganingizdan keyin sotuvchi aniq javob beradi.',
  'Kiyim oynasidagi «O‘lcham jadvali»ni oching. Ko‘p kiyimlarda bo‘y va vazningizni yozib, taxminiy o‘lchamni bilsa ham bo‘ladi. Ikkilansangiz, sotuvchidan so‘rang.',
  'Almashtirish va qaytarish shartlarini buyurtmadan oldin sotuvchi bilan kelishib oling.',
  'Biz faqat kartangizning oxirgi 4 raqamini so‘raymiz. To‘liq raqam, muddat, CVV va SMS kodni hech kimga bermang, sotuvchi ham ularni so‘ramaydi.',
];
const savol = f => f.map(([q, a]) => { const i = FAQ.findIndex(x => x[0] === q && x[1] === a); return [q, i < 0 ? a : SAYT[i]]; });
export async function GET(req) {
  const d = await load('shop', 5000);   // manzil /config.js yoki ?f=config ko'rinishida kelishi mumkin
  const o = /config/.test(req.url) ? ['SHOP', { ...d.set, karta: '', kartaEgasi: '', kadrlar: 56, bot: BOT, faq: savol(d.faq || []) }] : ['PRODUCTS', d.products];
  return new Response(`const ${o[0]} = ${JSON.stringify(o[1]).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '')};`, { headers: {
    'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate',
    'vercel-cdn-cache-control': 'max-age=600', 'vercel-cache-tag': 'shop' } });
}
