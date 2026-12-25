export const dynamic = 'force-dynamic';

async function get(url: string) {
  const key = process.env.COINGECKO_API_KEY;
  const r = await fetch(url, {
    headers: key && url.includes('coingecko') ? { 'x-cg-demo-api-key': key } : {},
    next: { revalidate: 60 }, signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
export async function GET() {
  const cg = 'https://api.coingecko.com/api/v3';
  const [coins, global, fng] = await Promise.allSettled([
    get(`${cg}/coins/markets?vs_currency=usd&per_page=100&sparkline=true`),
    get(`${cg}/global`),
    get('https://api.alternative.me/fng/'),
  ]);
  return Response.json({
    coins: coins.status === 'fulfilled' ? coins.value : null,
    global: global.status === 'fulfilled' ? global.value.data : null,
    fng: fng.status === 'fulfilled' ? fng.value.data[0] : null,
    updated: Date.now(),
  });
}
