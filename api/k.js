// Ulashilgan kiyim havolasi: Telegram va boshqa ilovalarda shu kiyimning surati va nomi chiqadi, bosgan odam do'konga o'tadi
import { load } from '../lib/store.js';
import { h, som, photo, HOST } from '../lib/tg.js';
export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id') || '', p = (await load('shop', 30000)).products.find(p => p.id === id && !p.yashir);
  if (!p) return new Response(null, { status: 302, headers: { location: '/' } });
  const u = `/?p=${encodeURIComponent(p.id)}`, d = `${som(p.narx)}. ${p.tavsif}`;
  return new Response(`<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><title>${h(p.nom)} | best brands</title><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${h(d)}"><link rel="canonical" href="${h(HOST + u)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="best brands"><meta property="og:title" content="${h(p.nom)}"><meta property="og:description" content="${h(d)}"><meta property="og:image" content="${h(photo(p))}"><meta property="og:url" content="${h(`${HOST}/k/${p.id}`)}"><meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=${h(u)}"></head><body><a href="${h(u)}">${h(p.nom)}</a></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'vercel-cdn-cache-control': 'max-age=600', 'vercel-cache-tag': 'shop' } });
}
