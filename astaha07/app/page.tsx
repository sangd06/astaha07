'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Coin = { id: string; symbol: string; name: string; image: string; current_price: number; price_change_percentage_24h: number | null; total_volume: number; market_cap: number; sparkline_in_7d: { price: number[] } };
const usd = (v?: number) => v == null ? '—' : '$' + Intl.NumberFormat('en', v > 1e6 ? { notation: 'compact', maximumFractionDigits: 2 } : { maximumSignificantDigits: 6 }).format(v);
const spark = (p: number[]) => { const lo = Math.min(...p), span = Math.max(...p) - lo || 1; return p.map((v, i) => `${i / (p.length - 1) * 80},${24 - (v - lo) / span * 24}`).join(' '); };

export default function Dashboard() {
  const [data, setData] = useState<any>(null), [error, setError] = useState(false);
  const [query, setQuery] = useState(''), [view, setView] = useState('Все'), [fav, setFav] = useState<string[]>([]);
  useEffect(() => {
    try { setFav(JSON.parse(localStorage.getItem('fav') ?? '[]')); } catch {}
    const load = () => fetch('/api/market').then(r => r.json()).then(d => { setData((old: any) => ({ ...d, coins: d.coins ?? old?.coins, updated: d.coins ? d.updated : old?.updated })); setError(!d.coins); }).catch(() => setError(true));
    load(); const t = setInterval(load, 60000); return () => clearInterval(t);
  }, []);
  const toggle = (id: string) => { const next = fav.includes(id) ? fav.filter(x => x !== id) : [...fav, id]; setFav(next); localStorage.setItem('fav', JSON.stringify(next)); };
  if (!data) return <p className="muted">{error ? 'Нет связи с сервером. Повтор через минуту.' : 'Загрузка рынка…'}</p>;
  let coins: Coin[] = (data.coins ?? []).filter((c: Coin) => (c.name + c.symbol).toLowerCase().includes(query.toLowerCase()));
  const change = (c: Coin) => c.price_change_percentage_24h ?? 0;
  if (view === 'Избранное') coins = coins.filter(c => fav.includes(c.id));
  if (view === 'Рост') coins = [...coins].sort((a, b) => change(b) - change(a));
  if (view === 'Падение') coins = [...coins].sort((a, b) => change(a) - change(b));
  if (view === 'Объём') coins = [...coins].sort((a, b) => b.total_volume - a.total_volume);
  const g = data.global;
  return <>
    <div className="cards">
      {[['Капитализация', usd(g?.total_market_cap.usd)], ['Объём 24ч', usd(g?.total_volume.usd)], ['Доминация BTC', g ? g.market_cap_percentage.btc.toFixed(1) + '%' : '—'], ['Доминация ETH', g ? g.market_cap_percentage.eth.toFixed(1) + '%' : '—'], ['Страх и жадность', data.fng ? `${data.fng.value} (${data.fng.value_classification})` : '—']].map(([k, v]) => <div className="card" key={k}><span className="muted">{k}</span><b>{v}</b></div>)}
    </div>
    <div className="row">
      <input aria-label="Поиск монеты" placeholder="Поиск монеты" value={query} onChange={e => setQuery(e.target.value)} />
      {['Все', 'Избранное', 'Рост', 'Падение', 'Объём'].map(v => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}
    </div>
    <p className={error ? 'dn' : 'muted'}>{error ? 'CoinGecko не отвечает, новых котировок нет. ' : ''}{data.updated ? 'Обновлено ' + new Date(data.updated).toISOString().slice(11, 19) + ' UTC' : ''}</p>
    <div className="scroll"><table><thead><tr><th>★</th><th>Монета</th><th>Цена</th><th>24ч</th><th>Объём</th><th>Капитализация</th><th>7 дней</th></tr></thead><tbody>
      {coins.map(c => <tr key={c.id}>
        <td><button aria-label="В избранное" aria-pressed={fav.includes(c.id)} onClick={() => toggle(c.id)}>★</button></td>
        <td><Link href={`/coin/${c.symbol.toUpperCase()}`}><img src={c.image} alt="" width={18} height={18} /> {c.name} <span className="muted">{c.symbol.toUpperCase()}</span></Link></td>
        <td>{usd(c.current_price)}</td><td className={change(c) >= 0 ? 'up' : 'dn'}>{change(c).toFixed(2)}%</td>
        <td>{usd(c.total_volume)}</td><td>{usd(c.market_cap)}</td>
        <td><svg width="80" height="24"><polyline fill="none" stroke="var(--accent)" points={spark(c.sparkline_in_7d.price)} /></svg></td>
      </tr>)}
    </tbody></table></div>
    {!coins.length && <p className="muted">Ничего не найдено. Измените поиск или добавьте монеты звёздочкой.</p>}
  </>;
}
