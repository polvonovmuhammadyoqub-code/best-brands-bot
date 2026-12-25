import { load, update } from '../lib/store.js';
import { whois, json, quiet, som } from '../lib/tg.js';
import { adminText, adminKb, toAdmins, lines } from '../lib/orders.js';
const t = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
export async function POST(req) {
  let b; try { b = await req.json(); } catch { return json({ xato: 'So‘rov buzilgan.' }, 400); }
  const u = whois(b.initData); if (!u) return json({ xato: 'Oyna eskirgan. Do‘konni botdan qayta oching.' }, 401);
  const { products } = await load('shop', 5000), items = [];
  for (const l of Array.isArray(b.items) ? b.items.slice(0, 40) : []) {   // narx faqat bazadan olinadi
    const p = products.find(p => p.id === l.id && !p.yashir), n = Math.trunc(Number(l.n));
    if (!p || !p.olchamlar.includes(l.size) || !p.ranglar.some(r => r[0] === l.color) || !(n >= 1 && n <= 99)) return json({ xato: 'Savatdagi bir mahsulot o‘zgargan yoki sotuvdan olingan. Do‘konni qayta ochib, savatni tekshiring.' }, 409);
    items.push({ id: p.id, nom: p.nom, narx: p.narx, size: l.size, color: l.color, n });
  }
  const tel = String(b.tel ?? '').replace(/\D/g, '').replace(/^998/, ''), usul = b.usul === 'o' ? 'o' : 'y';
  const o = { uid: u.id, username: u.username || '', ism: t(b.ism, 80), tel: '+998' + tel, usul, manzil: usul === 'y' ? t(b.manzil, 250) : '', izoh: t(b.izoh, 400), karta4: String(b.karta4 ?? ''), items, jami: items.reduce((s, i) => s + i.narx * i.n, 0), holat: 'yangi', vaqt: Date.now() };
  if (!items.length || o.ism.length < 3 || tel.length !== 9 || (usul === 'y' && o.manzil.length < 5) || !/^\d{4}$/.test(o.karta4)) return json({ xato: 'Ma’lumotlar to‘liq emas.' }, 400);
  const r = await update('orders', d => {
    if (d.list.filter(x => x.uid === u.id && Date.now() - x.vaqt < 3600e3).length >= 5) return false;
    o.id = ++d.last; d.list.unshift(o); d.list.length = Math.min(d.list.length, 1000);
  });
  if (r.out === false) return json({ xato: 'Bir soatda ko‘pi bilan 5 ta buyurtma berish mumkin. Admin bilan bog‘laning.' }, 429);
  await Promise.all([toAdmins(adminText(o), adminKb(o)), quiet('sendMessage', { chat_id: u.id, parse_mode: 'HTML', text: `<b>Buyurtma №${o.id} qabul qilindi</b>\n\n${lines(o)}\n\n<b>Jami: ${som(o.jami)}</b>\n\nHozircha pul o‘tkazmang. Admin mahsulot borligini tasdiqlagach, to‘lov ma’lumoti shu chatga keladi.`, reply_markup: { inline_keyboard: [[{ text: '📦 Buyurtmalarim', callback_data: 'b' }]] } })]);
  return json({ ok: true, id: o.id });
}
