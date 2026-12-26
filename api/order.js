import { load, update } from '../lib/store.js';
import { whois, json, quiet, som, kod, izi, bor, BOT } from '../lib/tg.js';
import { adminText, adminKb, toAdmins, lines } from '../lib/orders.js';
const t = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
export async function POST(req) {
  let b; try { b = await req.json(); } catch { return json({ xato: 'So‘rov buzilgan.' }, 400); }
  const u = b.initData ? whois(b.initData) : null, sayt = !b.initData; if (!sayt && !u) return json({ xato: 'Oyna eskirgan. Do‘konni botdan qayta oching.' }, 401);
  if (sayt && b.veb) return json({ xato: 'So‘rov buzilgan.' }, 400);   // yashirin katakni faqat dasturlar to'ldiradi
  const { products } = await load('shop', 5000), items = [];
  for (const l of Array.isArray(b.items) ? b.items.slice(0, 40) : []) {   // narx faqat bazadan olinadi
    const p = products.find(p => p.id === l.id && !p.yashir), n = Math.trunc(Number(l.n));
    if (!p || !bor(p).includes(l.size) || !p.ranglar.some(r => r[0] === l.color) || !(n >= 1 && n <= 99)) return json({ xato: 'Savatdagi bir mahsulot o‘zgargan yoki sotuvdan olingan. Do‘konni qayta ochib, savatni tekshiring.' }, 409);
    items.push({ id: p.id, nom: p.nom, narx: p.narx, size: l.size, color: l.color, n });
  }
  const tel = String(b.tel ?? '').replace(/\D/g, '').replace(/^998/, ''), usul = b.usul === 'o' ? 'o' : 'y';
  const o = { uid: u?.id ?? null, username: u ? u.username || '' : (String(b.tg ?? '').match(/^(?:https?:\/\/)?(?:t\.me\/)?@?([a-z]\w{4,31})$/i)?.[1] || ''), ...(sayt ? { sayt: true, iz: izi(req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || '') } : {}), ...(['ruscha', 'inglizcha'].includes(b.til) ? { til: b.til } : {}), ...(/^[\w-]{16,40}$/.test(b.kalit) ? { kalit: b.kalit } : {}), ism: t(b.ism, 80), tel: '+998' + tel, usul, manzil: usul === 'y' ? t(b.manzil, 250) : '', izoh: t(b.izoh, 400), karta4: String(b.karta4 ?? ''), items, jami: items.reduce((s, i) => s + i.narx * i.n, 0), holat: 'yangi', vaqt: Date.now() };
  if (!items.length || o.ism.length < 3 || tel.length !== 9 || (usul === 'y' && o.manzil.length < 5) || !/^\d{4}$/.test(o.karta4)) return json({ xato: 'Ma’lumotlar to‘liq emas.' }, 400);
  let avval;
  const r = await update('orders', d => {
    avval = o.kalit && d.list.find(x => x.kalit === o.kalit && x.uid === o.uid); if (avval) return false;   // internet uzilib qayta yuborilgan
    const L = d.list.filter(x => Date.now() - x.vaqt < 3600e3), k = f => L.filter(f).length;
    if (sayt ? k(x => x.tel === o.tel) >= 5 || k(x => x.sayt && x.iz === o.iz) >= 15 || k(x => x.sayt) >= 60 : k(x => x.uid === u.id) >= 5) return false;
    o.id = ++d.last; d.list.unshift(o); d.list.length = Math.min(d.list.length, 1000);
  });
  const javob = x => json({ ok: true, id: x.id, ...(x.sayt ? { bot: `https://t.me/${BOT}?start=o_${x.id}_${kod(x)}` } : {}) });
  if (avval) return javob(avval);
  if (r.out === false) return json({ xato: 'Bir soatda ko‘pi bilan 5 ta buyurtma berish mumkin. Admin bilan bog‘laning.' }, 429);
  await Promise.all([toAdmins(adminText(o), adminKb(o)), u && quiet('sendMessage', { chat_id: u.id, parse_mode: 'HTML', text: `<b>Buyurtma №${o.id} qabul qilindi</b>\n\n${lines(o)}\n\n<b>Jami: ${som(o.jami)}</b>\n\nHozircha pul o‘tkazmang. Admin mahsulot borligini tasdiqlagach, to‘lov ma’lumoti shu chatga keladi.`, reply_markup: { inline_keyboard: [[{ text: '📦 Buyurtmalarim', callback_data: 'b' }]] } })]);
  return javob(o);
}
