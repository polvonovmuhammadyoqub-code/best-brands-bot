// Birinchi joylashda va token almashtirilgach bir marta brauzerda ochiladi.
// Faqat shu botni shu saytga qayta ulaydi, shuning uchun kalit so'ramaydi va sir ko'rsatmaydi.
import { tg, json, HOST, SIR } from '../lib/tg.js';
import { load } from '../lib/store.js';
export async function GET() {
  if (!process.env.BOT_TOKEN) return json({ xato: 'Vercel sozlamalarida BOT_TOKEN yo‘q. Qo‘shib, Redeploy qiling.' }, 500);
  const out = {}, run = async (k, f) => { try { await f(); out[k] = 'tayyor'; } catch (e) { console.error(k, e.message); out[k] = 'xato: ' + (k === 'ombor' ? 'Blob ombori ulanmagan yoki yopiq (private) emas' : 'token noto‘g‘ri yoki Telegram javob bermadi'); } };
  await run('ombor', () => load('shop'));
  await run('bot', () => tg('setWebhook', { url: HOST + '/api/bot', secret_token: SIR, allowed_updates: ['message', 'callback_query'], max_connections: 20 }));
  await run('buyruqlar', () => tg('setMyCommands', { commands: [['start', 'Bosh menyu'], ['katalog', 'Kiyimlar katalogi'], ['buyurtmalarim', 'Buyurtmalarim holati'], ['olcham', 'O‘lcham topish'], ['savollar', 'Ko‘p beriladigan savollar'], ['aloqa', 'Admin bilan bog‘lanish'], ['yangiliklar', 'Yangi kiyimlardan xabar']].map(([command, description]) => ({ command, description })) }));
  await run('menyu', () => tg('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Do‘kon', web_app: { url: HOST + '/' } } }));
  return json(out);
}
