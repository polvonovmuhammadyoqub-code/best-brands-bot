import crypto from 'node:crypto';
import { load, update, savePhoto } from '../lib/store.js';
import { whois, json, tg, quiet, h, photo, som, HOST } from '../lib/tg.js';
import { HOLAT, next, label, setStatus } from '../lib/orders.js';
const TUR = ['ustki', 'yengil', 'shim', 'poyabzal', 'aksessuar'];
const t = (v, n) => String(v ?? '').trim().slice(0, n);
const fresh = async () => { try { const { invalidateByTag } = await import('@vercel/functions'); await invalidateByTag('shop'); } catch (e) { console.warn('kesh:', e.message); } };
class Xato extends Error {}
const A = {
  async holat() {
    const [s, o] = await Promise.all([load('shop'), load('orders')]);
    return { products: s.products, faq: s.faq, set: s.set, admins: s.admins, subs: s.subs.length, orders: o.list.slice(0, 200).map(o => ({ ...o, holatMatn: HOLAT[o.holat], keyin: next(o).map(k => [k, label(o, k)]) })) };
  },
  async kiyim(b) {
    const x = b.p || {}, p = { nom: t(x.nom, 60), narx: Math.trunc(Number(x.narx)), turi: x.turi, tavsif: t(x.tavsif, 400),
      olchamlar: [...new Set((x.olchamlar || []).map(s => t(s, 20)).filter(Boolean))].slice(0, 20), yoq: (x.yoq || []).map(s => t(s, 20)).filter(Boolean), ranglar: (x.ranglar || []).map(r => [t(r[0], 30), r[1]]).filter(r => r[0] && /^#[0-9a-f]{6}$/i.test(r[1])).slice(0, 8) };
    { const b = p.yoq.find(s => !p.olchamlar.includes(s)); if (b) throw new Xato(`Tugagan o‘lcham «${b}» o‘lchamlar ro‘yxatida yo‘q.`); }
    if (p.nom.length < 2) throw new Xato('Nomini yozing.'); if (!(p.narx >= 1000 && p.narx <= 1e9)) throw new Xato('Narxini so‘mda to‘g‘ri yozing.');
    if (!TUR.includes(p.turi)) throw new Xato('Turini tanlang.'); if (!p.olchamlar.length) throw new Xato('Kamida bitta o‘lcham yozing.'); if (!p.ranglar.length) throw new Xato('Kamida bitta rang yozing.');
    if (b.rasm) {
      const buf = Buffer.from(String(b.rasm).replace(/^data:image\/jpeg;base64,/, ''), 'base64');
      if (buf.length > 3e6 || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Xato('Surat ochilmadi, boshqasini tanlang.');
      const f = crypto.randomUUID() + '.jpg'; await savePhoto(f, buf); p.surat = 'api/img?f=' + f;
    } else if (!x.id) throw new Xato('Surat qo‘shing.');
    let id = x.id;
    await update('shop', d => {
      if (x.id) { const e = d.products.find(e => e.id === x.id); if (!e) throw new Xato('Bu kiyim o‘chirilgan.'); Object.assign(e, p); if (p.surat) delete e.garderob; }
      else { id = 'k' + crypto.randomBytes(5).toString('hex'); d.products.unshift({ id, ...p }); }
    }); await fresh(); return { id };
  },
  async yashir(b) { await update('shop', d => { const e = d.products.find(e => e.id === b.id); if (!e) throw new Xato('Topilmadi.'); if (e.yashir) delete e.yashir; else { if (d.products.filter(p => !p.yashir).length < 2) throw new Xato('Do‘konda kamida bitta kiyim qolishi kerak.'); e.yashir = true; } }); await fresh(); },
  async tugadi(b) { await update('shop', d => { const e = d.products.find(e => e.id === b.id); if (!e) throw new Xato('Topilmadi.'); if (e.tugagan) delete e.tugagan; else e.tugagan = true; }); await fresh(); },
  async ochir(b) { await update('shop', d => { if (d.products.filter(p => !p.yashir && p.id !== b.id).length < 1) throw new Xato('Do‘konda kamida bitta kiyim qolishi kerak.'); d.products = d.products.filter(e => e.id !== b.id); }); await fresh(); },
  async faq(b) { const L = (b.faq || []).map(q => [t(q[0], 60), t(q[1], 1500)]).filter(q => q[0] && q[1]).slice(0, 30); await update('shop', d => { d.faq = L; }); await fresh(); },
  async sozlama(b) {
    const s = b.set || {}, karta = String(s.karta ?? '').replace(/\D/g, ''); if (karta && karta.length !== 16) throw new Xato('Do‘kon kartasi 16 raqam bo‘lishi kerak.');
    const telegram = t(s.telegram, 40).replace(/^(https?:\/\/)?(t\.me\/)?@?/, ''); if (!/^[a-z]\w{4,31}$/i.test(telegram)) throw new Xato('Admin username noto‘g‘ri.');
    const tel = String(s.telefon ?? '').replace(/\D/g, ''); if (!/^998\d{9}$/.test(tel)) throw new Xato('Telefon +998 va 9 ta raqam bo‘lishi kerak.');
    await update('shop', d => { Object.assign(d.set, { telegram, telefon: '+' + tel, karta: karta.replace(/(\d{4})(?=\d)/g, '$1 '), kartaEgasi: t(s.kartaEgasi, 60), manzil: t(s.manzil, 200) }); }); await fresh();
  },
  async buyurtma(b) { const r = await setStatus(Number(b.id), b.holat); if (!r.ok) throw new Xato('Holat allaqachon o‘zgargan. Ro‘yxatni yangilang.'); return { sent: r.sent, kartasiz: r.kartasiz }; },
  async adminQosh(b, me) { boss(me); const id = Number(b.id); if (!Number.isSafeInteger(id) || id < 1) throw new Xato('Telegram ID raqam bo‘ladi. Uni yangi admin botga /id yozib biladi.'); await update('shop', d => { if (d.admins.some(a => a.id === id)) return false; d.admins.push({ id, nom: t(b.nom, 40) || String(id) }); }); await quiet('sendMessage', { chat_id: id, text: 'Siz do‘kon admini bo‘ldingiz. Panel: /panel' }); },
  async adminOl(b, me) { boss(me); await update('shop', d => { d.admins = d.admins.filter(a => a.super || a.id !== Number(b.id)); }); },
  // Yangilik faqat o'zi obuna bo'lganlarga boradi
  async xabar(b) {
    const text = t(b.matn, 900), d = await load('shop'), p = d.products.find(p => p.id === b.id && !p.yashir); if (!text && !p) throw new Xato('Xabar matnini yozing yoki kiyim tanlang.');
    const body = [p && `<b>${h(p.nom)}</b>\n${som(p.narx)}`, h(text)].filter(Boolean).join('\n\n') + '\n\n<i>Xabarni to‘xtatish: /yangiliklar</i>';
    const kb = { inline_keyboard: [[{ text: '🛍 Do‘konda ko‘rish', web_app: { url: HOST + '/' + (p ? '?p=' + p.id : '') } }]] };
    let ok = 0; const gone = [], rest = [...d.subs].slice(0, 900);
    const one = async id => { for (let i = 0; i < 2; i++) try { await (p ? tg('sendPhoto', { chat_id: id, photo: photo(p), caption: body, parse_mode: 'HTML', reply_markup: kb }) : tg('sendMessage', { chat_id: id, text: body, parse_mode: 'HTML', reply_markup: kb })); ok++; return; } catch (e) { if (e.code === 429) { await new Promise(r => setTimeout(r, (e.retry || 1) * 1000)); continue; } if (e.code === 403) gone.push(id); return; } };
    while (rest.length) { await Promise.all([...rest.splice(0, 20).map(one), new Promise(r => setTimeout(r, 1000))]); }
    if (gone.length) await update('shop', d => { d.subs = d.subs.filter(i => !gone.includes(i)); });
    return { ok, jami: d.subs.length };
  },
};
const boss = me => { if (!me.super) throw new Xato('Adminlarni faqat bosh admin o‘zgartiradi.'); };
export async function POST(req) {
  let b; try { b = await req.json(); } catch { return json({ xato: 'So‘rov buzilgan.' }, 400); }
  const u = whois(b.initData); if (!u) return json({ xato: 'Panelni botdagi /panel orqali oching.' }, 401);
  const me = (await load('shop')).admins.find(a => a.id === u.id); if (!me) return json({ xato: 'Bu bo‘lim faqat adminlar uchun.' }, 403);
  if (!Object.hasOwn(A, b.amal)) return json({ xato: 'Noma’lum amal.' }, 400);
  try { return json({ ok: true, men: me, ...(await A[b.amal](b, me)) }); }
  catch (e) { if (e instanceof Xato) return json({ xato: e.message }, 400); console.error(e); return json({ xato: 'Saqlanmadi, birozdan keyin qayta urining.' }, 500); }
}
