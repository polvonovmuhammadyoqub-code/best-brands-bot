import { readPhoto } from '../lib/store.js';
export async function GET(req) {
  const f = new URL(req.url).searchParams.get('f') || ''; if (!/^[a-z0-9-]{3,80}\.jpg$/.test(f)) return new Response('404', { status: 404 });
  const b = await readPhoto(f); if (!b) return new Response('404', { status: 404 });
  return new Response(b, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=31536000, s-maxage=31536000, immutable' } });
}
