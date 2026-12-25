const TF = ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w', '1M'];

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const symbol = q.get('symbol') ?? '', interval = q.get('interval') ?? '';
  if (!/^[A-Z0-9]{2,12}$/.test(symbol) || !TF.includes(interval))
    return Response.json({ error: 'Неверные параметры' }, { status: 400 });
  try {
    const r = await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${symbol}USDT&interval=${interval}&limit=500`,
      { next: { revalidate: interval === '1m' ? 10 : 30 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return Response.json({ error: 'На Binance нет такой пары или превышен лимит' }, { status: 502 });
    const rows: (string | number)[][] = await r.json();
    return Response.json(rows.map(k => ({ time: Number(k[0]) / 1000, open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5] })));
  } catch {
    return Response.json({ error: 'Binance недоступен' }, { status: 503 });
  }
}
