'use client';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import { analyze, ema, rsi, type Candle, type Series } from '../../../lib/indicators';

const TF = ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w', '1M'];
const EMAS: Record<number, string> = { 20: '#F5BD4F', 50: '#6CC7F5', 100: '#B693FF', 200: '#F4F6F8' };

export default function CoinPage() {
  const symbol = String(useParams().symbol).toUpperCase();
  const [tf, setTf] = useState('4h'), [type, setType] = useState('Свечи'), [on, setOn] = useState<number[]>([20, 50, 200]);
  const [candles, setCandles] = useState<Candle[]>([]), [error, setError] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true; setCandles([]); setError('');
    const load = () => fetch(`/api/klines?symbol=${symbol}&interval=${tf}`).then(r => r.json()).then(d => { if (!live) return; if (d.error) setError(d.error); else { setCandles(d); setError(''); } }).catch(() => live && setError('Нет связи с сервером'));
    load(); const t = setInterval(load, 30000);
    return () => { live = false; clearInterval(t); };
  }, [symbol, tf]);
  const range = useRef<{ key: string; value: any }>({ key: '', value: null });
  useEffect(() => {
    if (!box.current || !candles.length) return;
    const chart = createChart(box.current, { autoSize: true, layout: { background: { type: ColorType.Solid, color: '#141920' }, textColor: '#858F9D' }, grid: { vertLines: { color: '#252C35' }, horzLines: { color: '#252C35' } }, timeScale: { timeVisible: true } });
    const time = (i: number) => candles[i].time as any;
    const points = candles.map(c => ({ ...c, time: c.time as any, value: c.close }));
    if (type === 'Свечи') chart.addCandlestickSeries({ upColor: '#00D6A0', downColor: '#FF5364', borderVisible: false }).setData(points);
    else (type === 'Линия' ? chart.addLineSeries() : chart.addAreaSeries()).setData(points);
    const vol = chart.addHistogramSeries({ priceScaleId: 'vol', priceFormat: { type: 'volume' } });
    vol.priceScale().applyOptions({ scaleMargins: { top: 0.65, bottom: 0.2 } });
    vol.setData(candles.map(c => ({ time: c.time as any, value: c.volume, color: c.close >= c.open ? '#00D6A055' : '#FF536455' })));
    chart.priceScale('right').applyOptions({ scaleMargins: { top: 0.05, bottom: 0.38 } });
    const line = (s: Series, color: string, priceScaleId = 'right') => { const l = chart.addLineSeries({ color, lineWidth: 1, priceScaleId }); l.setData(s.flatMap((value, i) => value === null ? [] : [{ time: time(i), value }])); return l; };
    const close = candles.map(c => c.close);
    on.forEach(n => line(ema(close, n), EMAS[n]));
    line(rsi(close), '#B693FF', 'rsi').priceScale().applyOptions({ scaleMargins: { top: 0.83, bottom: 0 } });
    const key = symbol + tf;
    if (range.current.key === key && range.current.value) chart.timeScale().setVisibleLogicalRange(range.current.value);
    return () => { range.current = { key, value: chart.timeScale().getVisibleLogicalRange() }; chart.remove(); };
  }, [candles, type, on]);
  const a = candles.length > 20 ? analyze(candles) : null;
  const n = (v: number | null) => v === null ? '—' : v.toLocaleString('ru-RU', { maximumSignificantDigits: 6 });
  return <>
    <h1>{symbol}/USDT {a && <span>{n(candles.at(-1)!.close)}</span>}</h1>
    <div className="row">{TF.map(x => <button key={x} aria-pressed={tf === x} onClick={() => setTf(x)}>{x}</button>)}</div>
    <div className="row">
      {['Свечи', 'Линия', 'Область'].map(x => <button key={x} aria-pressed={type === x} onClick={() => setType(x)}>{x}</button>)}
      {Object.keys(EMAS).map(Number).map(x => <button key={x} aria-pressed={on.includes(x)} onClick={() => setOn(on.includes(x) ? on.filter(y => y !== x) : [...on, x])}>EMA {x}</button>)}
      <button onClick={() => box.current?.requestFullscreen?.()}>Во весь экран</button>
    </div>
    {error && <p className="dn">{error}</p>}
    {!candles.length && !error && <p className="muted">Загрузка свечей…</p>}
    <div ref={box} style={{ height: 520 }} />
    {a && <><div className="cards" style={{ marginTop: 12 }}>
      {[['Тренд', a.trend], ['Структура', a.structure], ['RSI 14', n(a.rsi)], ['ATR 14', n(a.atr)], ['Поддержка', n(a.support)], ['Сопротивление', n(a.resistance)]].map(([k, v]) => <div className="card" key={k}><span className="muted">{k}</span><b>{v}</b></div>)}
    </div><p className="muted">Расчёт по закрытым свечам Binance Spot. Тренд: положение цены и EMA 50 относительно EMA 200. Уровни и структура: свинг-точки с окном 3 свечи. Это не торговый сигнал и не финансовый совет.</p></>}
  </>;
}
