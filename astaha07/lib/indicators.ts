export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };
export type Series = (number | null)[];

export function sma(v: number[], n: number): Series {
  let sum = 0;
  return v.map((x, i) => { sum += x; if (i >= n) sum -= v[i - n]; return i >= n - 1 ? sum / n : null; });
}
export function ema(v: number[], n: number, k = 2 / (n + 1)): Series {
  let e = 0;
  return v.map((x, i) => {
    if (i < n) { e += x / n; return i === n - 1 ? e : null; }
    return (e += (x - e) * k);
  });
}
export function rsi(v: number[], n = 14): Series {
  const d = v.slice(1).map((x, i) => x - v[i]);
  const up = ema(d.map(x => Math.max(x, 0)), n, 1 / n), dn = ema(d.map(x => Math.max(-x, 0)), n, 1 / n);
  return [null, ...up.map((u, i) => u === null ? null : u + dn[i]! === 0 ? 50 : 100 * u / (u + dn[i]!))];
}
export function atr(c: Candle[], n = 14): Series {
  return ema(c.map((x, i) => { const p = c[i - 1]?.close ?? x.close; return Math.max(x.high - x.low, Math.abs(x.high - p), Math.abs(x.low - p)); }), n, 1 / n);
}
/** Свинг-точки: экстремум среди w свечей слева и справа. */
export function swings(c: Candle[], w = 3) {
  const highs: number[] = [], lows: number[] = [];
  for (let i = w; i < c.length - w; i++) {
    const s = c.slice(i - w, i + w + 1);
    if (s.every(x => x.high <= c[i].high)) highs.push(c[i].high);
    if (s.every(x => x.low >= c[i].low)) lows.push(c[i].low);
  }
  return { highs, lows };
}
export function analyze(all: Candle[]) {
  const c = all.slice(0, -1); // только закрытые свечи
  const close = c.map(x => x.close), price = close.at(-1)!;
  const e50 = ema(close, 50).at(-1) ?? null, e200 = ema(close, 200).at(-1) ?? null;
  const { highs, lows } = swings(c);
  const hh = highs.length > 1 ? highs.at(-1)! > highs.at(-2)! : null;
  const hl = lows.length > 1 ? lows.at(-1)! > lows.at(-2)! : null;
  const trend = e50 === null || e200 === null ? 'Мало данных'
    : price > e200 && e50 > e200 ? 'Бычий' : price < e200 && e50 < e200 ? 'Медвежий' : 'Нейтральный';
  const above = highs.filter(x => x > price), below = lows.filter(x => x < price);
  return {
    price, trend, e50, e200, rsi: rsi(close).at(-1) ?? null, atr: atr(c).at(-1) ?? null,
    resistance: above.length ? Math.min(...above) : null,
    support: below.length ? Math.max(...below) : null,
    structure: hh === null || hl === null ? 'Недостаточно свингов' : `${hh ? 'HH' : 'LH'} / ${hl ? 'HL' : 'LL'}`,
  };
}
