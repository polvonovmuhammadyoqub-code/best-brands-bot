import { load } from '../lib/store.js';
export async function GET(req) {
  const f = new URL(req.url).searchParams.get('f'), d = await load('shop', 5000);
  const o = f === 'config' ? ['SHOP', { ...d.set, karta: '', kartaEgasi: '', kadrlar: 56 }] : ['PRODUCTS', d.products];
  return new Response(`const ${o[0]} = ${JSON.stringify(o[1]).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '')};`, { headers: {
    'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate',
    'vercel-cdn-cache-control': 'max-age=600', 'vercel-cache-tag': 'shop' } });
}
