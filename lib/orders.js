import { load, update } from './store.js';
import { quiet, h, som } from './tg.js';
export const HOLAT = { yangi: '🆕 Yangi', tasdiq: '✅ Tasdiqlangan, to‘lov kutilmoqda', chek: '🧾 Chek tekshirilmoqda', tolandi: '💳 To‘langan', yolda: '🚚 Yo‘lda', tayyor: '📦 Olib ketishga tayyor', yetdi: '🎉 Topshirildi', bekor: '❌ Bekor qilingan' };
const NEXT = { yangi: ['tasdiq', 'bekor'], tasdiq: ['tolandi', 'bekor'], chek: ['tolandi', 'tasdiq', 'bekor'], tolandi: ['yolda', 'bekor'], yolda: ['yetdi'], tayyor: ['yetdi'], yetdi: [], bekor: [] };
const TUGMA = { tasdiq: '✅ Tasdiqlash', tolandi: '💳 To‘lov tushdi', yolda: '🚚 Yo‘lga chiqdi', tayyor: '📦 Olib ketishga tayyor', yetdi: '🎉 Topshirildi', bekor: '❌ Bekor qilish' };
export const next = o => (NEXT[o.holat] || []).map(s => s === 'yolda' && o.usul === 'o' ? 'tayyor' : s);
export const label = (o, s) => o.holat === 'chek' && s === 'tasdiq' ? '⚠️ To‘lov tushmadi' : TUGMA[s];
export const lines = o => o.items.map((i, n) => `${n + 1}. ${h(i.nom)}, ${h(i.size)}, ${h(i.color)}, ${i.n} ta: ${som(i.narx * i.n)}`).join('\n');
export function adminText(o) {
  return `<b>Buyurtma №${o.id}</b>\n${HOLAT[o.holat]}\n\n${lines(o)}\n\n<b>Jami: ${som(o.jami)}</b>\n\n👤 ${o.uid ? `<a href="tg://user?id=${o.uid}">${h(o.ism)}</a>` : h(o.ism)}${o.username ? ' @' + h(o.username) : ''}\n📞 ${h(o.tel)}\n${o.usul === 'y' ? '🚚 ' + h(o.manzil) : '🏬 Olib ketish'}\n💳 Mijoz kartasi oxiri: ${h(o.karta4)}${o.izoh ? '\n💬 ' + h(o.izoh) : ''}${o.sayt ? `\n🌐 Saytdan${o.til ? ', tili: ' + o.til : ''}${o.uid ? '' : '. Mijoz botga ulanmagan, o‘zingiz bog‘laning'}` : ''}`;
}
export const adminKb = o => ({ inline_keyboard: next(o).map(s => [{ text: label(o, s), callback_data: `o:${o.id}:${s}` }]) });
export async function toAdmins(text, reply_markup) {
  const { admins } = await load('shop', 60000);
  await Promise.all(admins.map(a => quiet('sendMessage', { chat_id: a.id, text, parse_mode: 'HTML', reply_markup })));
}
const ADMIN = set => ({ inline_keyboard: [[{ text: '👤 Admin bilan bog‘lanish', url: `https://t.me/${set.telegram}` }]] });
// Mijozga boradigan xabar: holat o'zgarganda va saytdagi buyurtma botga ulanganda
export function mijozga(o, set, s = o.holat) {
  return `<b>Buyurtma №${o.id}</b>\n` + ({
    yangi: `${lines(o)}\n\n<b>Jami: ${som(o.jami)}</b>\n\nBuyurtma qabul qilingan. Hozircha pul o‘tkazmang: admin mahsulot borligini tasdiqlagach, to‘lov ma’lumoti shu chatga keladi.`,
    chek: 'Chekingiz tekshirilmoqda.',
    tasdiq: o.eski === 'chek' ? 'To‘lov hali ko‘rinmadi. Chekni tekshirib, qaytadan yuboring yoki admin bilan bog‘laning.' :
      `Mahsulot bor, buyurtmangiz tasdiqlandi.\n\nTo‘lov: <b>${som(o.jami)}</b>\n` + (set.karta ? `Karta: <code>${h(set.karta)}</code>${set.kartaEgasi ? '\n' + h(set.kartaEgasi) : ''}\n\nPulni o‘tkazib, <b>chek rasmini shu chatga yuboring</b>.` : 'Karta raqamini admin sizga yuboradi. O‘tkazgach, chek rasmini shu chatga yuboring.') + (o.usul === 'y' ? '\nYetkazish narxini admin alohida aytadi.' : ''),
    tolandi: 'To‘lovingiz qabul qilindi. Rahmat! Buyurtma tayyorlanmoqda.',
    yolda: 'Buyurtmangiz yo‘lga chiqdi.', tayyor: 'Buyurtmangiz tayyor, olib ketishingiz mumkin.' + (set.manzil ? `\nManzil: ${h(set.manzil)}` : ' Manzilni admin yuboradi.'),
    yetdi: 'Buyurtmangiz topshirildi. Xaridingiz uchun rahmat!', bekor: 'Buyurtmangiz bekor qilindi. Savol bo‘lsa, admin bilan bog‘laning.',
  }[s]);
}
export const xabarBer = (o, set) => o.uid ? quiet('sendMessage', { chat_id: o.uid, parse_mode: 'HTML', text: mijozga(o, set), reply_markup: ADMIN(set) }) : null;
export async function setStatus(id, s) {
  let bad; const { v } = await update('orders', d => { const o = d.list.find(o => o.id === id); if (!o || !next(o).includes(s)) { bad = true; return false; } o.eski = o.holat; o.holat = s; });
  const o = v.list.find(o => o.id === id); if (bad) return { o, ok: false };
  const { set } = await load('shop', 60000);
  const sent = await xabarBer(o, set);
  return { o, ok: true, sent: !!sent, kartasiz: s === 'tasdiq' && o.eski === 'yangi' && !set.karta };
}
