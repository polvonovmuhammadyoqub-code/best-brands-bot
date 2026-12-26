import { load, update } from '../lib/store.js';
import { tg, quiet, h, som, photo, same, HOST, SIR, BOT, bor, kod } from '../lib/tg.js';
import { HOLAT, adminText, adminKb, toAdmins, setStatus, lines, xabarBer } from '../lib/orders.js';

const TUR = { ustki: '🧥 Ustki kiyim', yengil: '👕 Futbolka va sviter', shim: '👖 Shim', poyabzal: '👟 Poyabzal', aksessuar: '👜 Aksessuar' };
const btn = (text, callback_data) => ({ text, callback_data }), app = (text, q = '') => ({ text, web_app: { url: `${HOST}/${q}` } });
const HOME = [btn('⬅️ Bosh menyu', 'm')];
const shop = () => load('shop', 30000), ber = d => d.products.filter(p => !p.yashir);
const adminmi = (d, id) => d.admins.find(a => a.id === id);

const V = {   // har bir bo'lim: {text, kb} yoki {photo, text, kb}
  menu: (d, id) => ({ photo: `${HOST}/bot/salom.jpg`, text: `<b>best brands</b>\nErkaklar va ayollar uchun kiyim, poyabzal va aksessuarlar. Toshkent.\n\nKerakli bo‘limni tanlang yoki kiyim nomini yozing, masalan: <i>palto</i>.`, kb: [
    [app('🛍 Do‘konni ochish')], [btn('👗 Katalog', 'k'), btn('📦 Buyurtmalarim', 'b')], [btn('📏 O‘lcham topish', 's'), btn('❓ Savollar', 'f')],
    [btn(d.subs.includes(id) ? '🔕 Yangiliklarni o‘chirish' : '🔔 Yangi kiyimlardan xabar', 'n')], [btn('👤 Admin bilan bog‘lanish', 'a')], ...(adminmi(d, id) ? [[app('⚙️ Admin panel', 'admin.html')]] : [])] }),
  katalog: d => ({ text: '<b>Katalog</b>\nQaysi bo‘limni ko‘ramiz?', kb: [...Object.entries(TUR).filter(([k]) => ber(d).some(p => p.turi === k)).map(([k, v]) => [btn(`${v} (${ber(d).filter(p => p.turi === k).length})`, `l:${k}:0`)]), HOME] }),
  kiyim(d, p, nav) {
    const xabar = `Assalomu alaykum! «${p.nom}» haqida so‘ramoqchiman.`;
    return { photo: photo(p), text: `<b>${h(p.nom)}</b>\n${som(p.narx)}\n\n${h(p.tavsif)}\n\n${bor(p).length ? 'O‘lcham: ' + bor(p).map(h).join(', ') : '<b>Hozir sotuvda yo‘q.</b>'}\nRang: ${p.ranglar.map(r => h(r[0])).join(', ')}`, kb: [
      ...(nav ? [nav] : []), [app(bor(p).length ? '🛒 O‘lcham tanlash va buyurtma' : '🛍 Do‘konda ko‘rish', '?p=' + p.id)],
      [{ text: '💬 Admindan so‘rash', url: `https://t.me/${d.set.telegram}?text=${encodeURIComponent(xabar)}` }, { text: '↗️ Do‘stga yuborish', url: `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${BOT}?start=p_${p.id}`)}&text=${encodeURIComponent(p.nom)}` }],
      [btn('⬅️ Bo‘limlar', 'k'), btn('Bosh menyu', 'm')]] };
  },
  bolim(d, tur, i) { const L = ber(d).filter(p => p.turi === tur); if (!L.length) return V.katalog(d); i = ((i % L.length) + L.length) % L.length;
    return V.kiyim(d, L[i], L.length > 1 ? [btn('◀️', `l:${tur}:${(i - 1 + L.length) % L.length}`), btn(`${i + 1} / ${L.length}`, 'x'), btn('▶️', `l:${tur}:${(i + 1) % L.length}`)] : null); },
  savol: d => ({ text: '<b>Ko‘p beriladigan savollar</b>', kb: [...d.faq.map((q, i) => [btn(q[0], `q:${i}`)]), [btn('👤 Admin bilan bog‘lanish', 'a')], HOME] }),
  javob: (d, i) => { const q = d.faq[i]; return q ? { text: `<b>${h(q[0])}</b>\n\n${h(q[1])}`, kb: [[btn('⬅️ Boshqa savollar', 'f')], [btn('👤 Admin bilan bog‘lanish', 'a')]] } : V.savol(d); },
  aloqa: ({ set }) => ({ text: `<b>Admin bilan bog‘lanish</b>\n\nTelegram: @${h(set.telegram)}\nTelefon: ${h(set.telefon)}\nShahar: ${h(set.shahar)}${set.manzil ? `\nManzil: ${h(set.manzil)}` : ''}`, kb: [[{ text: `✍️ @${set.telegram} ga yozish`, url: `https://t.me/${set.telegram}` }], [btn('❓ Savollar', 'f')], HOME] }),
  async meniki(id) { const L = (await load('orders')).list.filter(o => o.uid === id).slice(0, 5);
    return { text: L.length ? '<b>Oxirgi buyurtmalaringiz</b>\n\n' + L.map(o => `<b>№${o.id}</b>, ${new Date(o.vaqt + 5 * 3600e3).toISOString().slice(0, 10).split('-').reverse().join('.')}\n${HOLAT[o.holat]}\n${lines(o)}\nJami: ${som(o.jami)}`).join('\n\n').slice(0, 3500).replace(/<[^>]*$/, '') : 'Sizda hali buyurtma yo‘q.', kb: [[app('🛍 Do‘konni ochish')], [btn('👤 Admin bilan bog‘lanish', 'a')], HOME] }; },
  boy: () => ({ text: '<b>O‘lcham topish</b>\nBo‘yingiz qancha?', kb: [[155, 160, 165], [170, 175, 180], [185, 190, 195]].map(r => r.map(n => btn(`${n} sm`, `s:${n}`))).concat([HOME]) }),
  vazn: b => ({ text: `<b>O‘lcham topish</b>\nBo‘y: ${b} sm. Vazningiz qancha?`, kb: [[45, 50, 55], [60, 65, 70], [75, 80, 85], [90, 95, 100]].map(r => r.map(n => btn(`${n} kg`, `s:${b}:${n}`))).concat([[btn('⬅️ Bo‘yni o‘zgartirish', 's')]]) }),
  olcham(d, b, w) {
    const O = ['XS', 'S', 'M', 'L', 'XL', 'XXL']; let i = w < 50 ? 0 : w < 60 ? 1 : w < 70 ? 2 : w < 80 ? 3 : w < 91 ? 4 : 5; if (b >= 185 && i < 3) i++; const s = O[i];
    const L = ber(d).filter(p => bor(p).includes(s)).slice(0, 6);
    return { text: `Sizga taxminan <b>${s}</b> mos keladi (${b} sm, ${w} kg).\n\nBu taxminiy hisob: bichim har xil bo‘ladi, ikkilansangiz admindan so‘rang.${L.length ? `\n\n${s} o‘lchami bor kiyimlar:` : ''}`, kb: [...L.map(p => [btn(`${p.nom}, ${som(p.narx)}`, `p:${p.id}`)]), [btn('🔄 Qayta hisoblash', 's'), btn('👤 Admin', 'a')], HOME] };
  },
};
const norm = s => s.toLowerCase().replace(/[‘’'`ʻʼ]/g, '');

async function send(chat_id, v) {
  const m = { chat_id, parse_mode: 'HTML', reply_markup: { inline_keyboard: v.kb } };
  if (v.photo) { const r = await quiet('sendPhoto', { ...m, photo: v.photo, caption: v.text }); if (r) return r; }
  return quiet('sendMessage', { ...m, text: v.text, link_preview_options: { is_disabled: true } });
}
// Bitta xabar joyida almashadi, chat to'lib ketmaydi
async function swap(msg, v) {
  const at = { chat_id: msg.chat.id, message_id: msg.message_id }, reply_markup = { inline_keyboard: v.kb };
  try {
    if (v.photo && msg.photo) return await tg('editMessageMedia', { ...at, media: { type: 'photo', media: v.photo, caption: v.text, parse_mode: 'HTML' }, reply_markup });
    if (!v.photo && !msg.photo) return await tg('editMessageText', { ...at, text: v.text, parse_mode: 'HTML', reply_markup, link_preview_options: { is_disabled: true } });
  } catch (e) { if (/not modified/.test(e.message)) return; console.warn(e.message); }
  await send(msg.chat.id, v); await quiet('deleteMessage', at);
}
// Do'kon egasi birinchi marta kirganda bosh admin bo'lib yoziladi, keyin faqat raqamli ID ishlaydi
async function claim(d, u) {
  if (d.admins.some(a => a.super) || !u.username || norm(u.username) !== norm(process.env.OWNER || 'mupolvonov')) return d;
  const { v } = await update('shop', x => { if (x.admins.some(a => a.super)) return false; x.admins = [{ id: u.id, nom: u.first_name || u.username, super: true }, ...x.admins.filter(a => a.id !== u.id)]; });
  return v;
}
async function obuna(id) { let on; const { v } = await update('shop', d => { on = !d.subs.includes(id); d.subs = on ? [...d.subs, id] : d.subs.filter(i => i !== id); }); console.log('obuna', on ? 'yoqildi' : 'o‘chirildi', v.subs.length); return { on, v }; }

async function message(m) {
  if (m.chat.type !== 'private') return; const id = m.chat.id, x = (m.text || '').trim(); let d = await claim(await shop(), m.from);
  if (m.photo || m.document) {
    const cur = (await load('orders')).list.find(o => o.uid === id && ['tasdiq', 'chek'].includes(o.holat));
    if (!cur) return quiet('sendMessage', { chat_id: id, text: 'Hozir chek kutilayotgan buyurtmangiz yo‘q. Rasmni admin @' + d.set.telegram + ' ga yuboring.' });
    const { v } = await update('orders', o => { const c = o.list.find(c => c.id === cur.id); if (c.holat !== 'tasdiq') return false; c.holat = 'chek'; });
    const o = v.list.find(o => o.id === cur.id);
    await Promise.all(d.admins.map(a => quiet('copyMessage', { chat_id: a.id, from_chat_id: id, message_id: m.message_id, caption: `Chek: buyurtma №${o.id}, ${som(o.jami)}` })));
    await toAdmins(adminText(o), adminKb(o));
    return quiet('sendMessage', { chat_id: id, text: `Chek qabul qilindi (buyurtma №${o.id}). Admin tekshirib, javob beradi.` });
  }
  const [c, arg = ''] = x.split(/\s+/), cmd = c.startsWith('/') ? c.slice(1).split('@')[0].toLowerCase() : '';
  if (cmd === 'start' && arg.startsWith('p_')) { const p = ber(d).find(p => p.id === arg.slice(2)); if (p) return send(id, V.kiyim(d, p)); }
  if (cmd === 'start' && arg.startsWith('o_')) {   // oddiy saytda berilgan buyurtma shu chatga ulanadi
    const [, n, k] = arg.split('_'), { v } = await update('orders', d => { const o = d.list.find(o => o.id === Number(n)); if (!o?.sayt || o.uid || !same(kod(o), k)) return false; o.uid = id; if (m.from.username) o.username = m.from.username; });
    const o = v.list.find(o => o.id === Number(n));
    if (o?.uid === id) return xabarBer(o, d.set);
    await quiet('sendMessage', { chat_id: id, text: 'Bu buyurtma havolasi ishlamadi yoki boshqa chatga ulangan. Admin @' + d.set.telegram + ' ga yozing.' });
  }
  if (cmd === 'id') return quiet('sendMessage', { chat_id: id, text: `Sizning Telegram ID: <code>${id}</code>`, parse_mode: 'HTML' });
  if (cmd === 'panel') return adminmi(d, id) ? send(id, { text: '<b>Admin panel</b>\nBuyurtmalar, kiyimlar, savollar, to‘lov kartasi va yangiliklar.', kb: [[app('⚙️ Panelni ochish', 'admin.html')], HOME] }) : quiet('sendMessage', { chat_id: id, text: 'Bu bo‘lim faqat adminlar uchun.' });
  if (cmd === 'yangiliklar') { const r = await obuna(id); return quiet('sendMessage', { chat_id: id, text: r.on ? 'Yoqildi. Yangi kiyim chiqsa, xabar beramiz.' : 'O‘chirildi. Endi yangilik kelmaydi.' }); }
  const v = { katalog: () => V.katalog(d), buyurtmalarim: () => V.meniki(id), savollar: () => V.savol(d), aloqa: () => V.aloqa(d), olcham: () => V.boy() }[cmd];
  if (v) return send(id, await v()); if (cmd || !x) return send(id, V.menu(d, id));
  const q = norm(x), L = q.length > 1 ? ber(d).filter(p => norm([p.nom, TUR[p.turi], p.tavsif, ...p.ranglar.map(r => r[0])].join(' ')).includes(q)) : [];
  if (L.length === 1) return send(id, V.kiyim(d, L[0]));
  if (L.length) return send(id, { text: `«${h(x.slice(0, 60))}» bo‘yicha ${L.length} ta mahsulot topildi:`, kb: [...L.slice(0, 10).map(p => [btn(`${p.nom}, ${som(p.narx)}`, `p:${p.id}`)]), HOME] });
  return send(id, { text: 'Bunday kiyim topilmadi. Katalogni ko‘ring yoki savolingizni adminga yozing.', kb: [[btn('👗 Katalog', 'k'), btn('❓ Savollar', 'f')], [btn('👤 Admin bilan bog‘lanish', 'a')], HOME] });
}
async function callback(q) {
  const id = q.from.id, m = q.message, [a, b, c] = (q.data || '').split(':'); let note; if (!m) return quiet('answerCallbackQuery', { callback_query_id: q.id });
  let d = await claim(await shop(), q.from), v;
  if (a === 'o') {
    if (!adminmi(await load('shop'), id)) note = 'Faqat adminlar uchun.';
    else { const r = await setStatus(Number(b), c); note = !r.ok ? 'Holat allaqachon o‘zgargan.' : r.kartasiz ? 'Tasdiqlandi. Karta raqami panelda yo‘q, uni mijozga o‘zingiz yuboring.' : r.sent ? 'Saqlandi, mijozga xabar ketdi.' : 'Saqlandi, lekin mijozga xabar bormadi. O‘zingiz yozing.';
      if (r.o) await quiet('editMessageText', { chat_id: m.chat.id, message_id: m.message_id, text: adminText(r.o), parse_mode: 'HTML', reply_markup: adminKb(r.o) }); }
    return quiet('answerCallbackQuery', { callback_query_id: q.id, text: note, show_alert: true });
  }
  if (a === 'n') { const r = await obuna(id); d = r.v; note = r.on ? 'Yoqildi. Yangi kiyim chiqsa, xabar beramiz.' : 'O‘chirildi.'; v = V.menu(d, id); }
  else if (a === 'm') v = V.menu(d, id); else if (a === 'k') v = V.katalog(d); else if (a === 'l') v = V.bolim(d, b, Number(c) || 0);
  else if (a === 'p') { const p = ber(d).find(p => p.id === b); v = p ? V.kiyim(d, p) : V.katalog(d); }
  else if (a === 'f') v = V.savol(d); else if (a === 'q') v = V.javob(d, Number(b)); else if (a === 'a') v = V.aloqa(d); else if (a === 'b') v = await V.meniki(id);
  else if (a === 's') v = !b ? V.boy() : !c ? V.vazn(Number(b)) : V.olcham(d, Number(b), Number(c));
  await Promise.all([quiet('answerCallbackQuery', { callback_query_id: q.id, text: note }), v && swap(m, v)]);
}
export async function POST(req) {
  if (!process.env.BOT_TOKEN || !same(req.headers.get('x-telegram-bot-api-secret-token'), SIR)) return new Response('403', { status: 403 });
  try { const u = await req.json(); if (u.message) await message(u.message); else if (u.callback_query) await callback(u.callback_query); } catch (e) { console.error(e); }
  return new Response('ok');   // xato bo'lsa ham 200: Telegram bitta xabarni qayta-qayta yubormasin
}
