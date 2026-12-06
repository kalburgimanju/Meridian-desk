import React, { useMemo, useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { GuruStrategy, StockRecord } from '../types/market';
import { assessBullishBearishAndBuyToday, evaluateStockAcrossAllStrategies } from '../utils/strategyEvaluator';

interface SimilarStocksComparisonProps {
  stock: StockRecord;
  allStocks: StockRecord[];
  strategies: GuruStrategy[];
  onSelectStock: (ticker: string) => void;
}

export const SimilarStocksComparison: React.FC<SimilarStocksComparisonProps> = ({
  stock,
  allStocks,
  strategies,
  onSelectStock,
}) => {
  const peers = useMemo(
    () =>
      stock.similarTickers
        .map((t) => allStocks.find((s) => s.ticker === t))
        .filter((s): s is StockRecord => Boolean(s)),
    [stock, allStocks]
  );

  const [compareTicker, setCompareTicker] = useState<string>(peers[0]?.ticker || '');

  const activePeer = peers.find((p) => p.ticker === compareTicker) || peers[0];
  const cohort = [stock, ...peers];

  // Scatter plot bounds for P/E vs RoCE %
  const W = 460;
  const H = 230;
  const padL = 46;
  const padR = 24;
  const padT = 20;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxPe = Math.max(...cohort.map((c) => c.fundamentals.peRatio), 45) * 1.12;
  const minPe = Math.min(...cohort.map((c) => c.fundamentals.peRatio), 10) * 0.85;
  const maxRoce = Math.max(...cohort.map((c) => c.fundamentals.rocePct), 40) * 1.12;
  const minRoce = Math.min(...cohort.map((c) => c.fundamentals.rocePct), 15) * 0.85;

  const xAtPe = (pe: number) => padL + ((pe - minPe) / Math.max(1, maxPe - minPe)) * plotW;
  const yAtRoce = (roce: number) => padT + ((maxRoce - roce) / Math.max(1, maxRoce - minRoce)) * plotH;

  return (
    <section aria-labelledby="similar-stocks-heading" className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs text-slate-500">
            Peer Group Matrix · P/E Ratio, RoCE %, Risk-Reward (RR), Bullish Score &amp; Guru Strategy Fit
          </div>
          <h3 id="similar-stocks-heading" className="mt-0.5 text-lg font-semibold text-slate-900">
            Similar Stocks &amp; Side-by-Side Comparison ({stock.ticker} vs Peers)
          </h3>
        </div>

        {activePeer && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Direct Delta vs:</span>
            <select
              value={activePeer.ticker}
              onChange={(e) => setCompareTicker(e.target.value)}
              aria-label="Select peer stock for side-by-side comparison"
              className="px-2.5 py-1.5 font-mono font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              {peers.map((p) => (
                <option key={p.ticker} value={p.ticker}>
                  {p.ticker} — {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Top Split: P/E vs RoCE Scatter Plot + Direct Head-to-Head Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* P/E vs RoCE Quality-Value Map */}
        <div className="xl:col-span-5 bg-slate-50 border border-slate-200/80 rounded-md p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-800">Value vs Quality Map (P/E vs RoCE %)</span>
            <span className="text-[11px] text-slate-500">Top-Left = High RoCE / Low P/E</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            {/* Grid */}
            {[0, 0.5, 1].map((f, i) => {
              const y = padT + plotH * f;
              const roceVal = maxRoce - (maxRoce - minRoce) * f;
              return (
                <g key={`y-${i}`}>
                  <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                  <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9.5px] font-mono">
                    {roceVal.toFixed(0)}%
                  </text>
                </g>
              );
            })}
            {[0, 0.5, 1].map((f, i) => {
              const x = padL + plotW * f;
              const peVal = minPe + (maxPe - minPe) * f;
              return (
                <g key={`x-${i}`}>
                  <line x1={x} x2={x} y1={padT} y2={padT + plotH} stroke="#e2e8f0" strokeWidth="1" />
                  <text x={x} y={H - 18} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
                    {peVal.toFixed(0)}x
                  </text>
                </g>
              );
            })}
            <text x={padL + plotW / 2} y={H - 4} textAnchor="middle" className="fill-slate-500 text-[10px]">
              Trailing P/E Ratio (Lower = Cheaper)
            </text>

            {/* Cohort Bubbles */}
            {cohort.map((item) => {
              const cx = xAtPe(item.fundamentals.peRatio);
              const cy = yAtRoce(item.fundamentals.rocePct);
              const isPrimary = item.ticker === stock.ticker;
              const isCompared = activePeer && item.ticker === activePeer.ticker;
              return (
                <g
                  key={item.ticker}
                  onClick={() => (isPrimary ? undefined : onSelectStock(item.ticker))}
                  className={isPrimary ? '' : 'cursor-pointer'}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isPrimary ? 8 : isCompared ? 7 : 5.5}
                    fill={isPrimary ? '#0369a1' : isCompared ? '#d97706' : '#475569'}
                    fillOpacity={0.85}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={cy - 10}
                    textAnchor="middle"
                    className={`text-[10px] font-mono font-bold ${
                      isPrimary ? 'fill-sky-800' : isCompared ? 'fill-amber-800' : 'fill-slate-700'
                    }`}
                  >
                    {item.ticker}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Head-to-Head Side-by-Side Comparison Card */}
        {activePeer && (
          <div className="xl:col-span-7 bg-slate-50 border border-slate-200/80 rounded-md p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <span className="font-mono text-sky-800">{stock.ticker}</span>
                <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono text-amber-800">{activePeer.ticker}</span>
                <span className="font-normal text-slate-500">Head-to-Head Metric Comparison</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectStock(activePeer.ticker)}
                className="text-xs font-medium text-sky-700 hover:text-sky-900 underline underline-offset-2 whitespace-nowrap"
              >
                Switch to {activePeer.ticker} Full Analysis
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                {
                  metric: 'P/E Ratio (TTM)',
                  a: `${stock.fundamentals.peRatio.toFixed(1)}x`,
                  b: `${activePeer.fundamentals.peRatio.toFixed(1)}x`,
                  winner: stock.fundamentals.peRatio <= activePeer.fundamentals.peRatio ? stock.ticker : activePeer.ticker,
                  note: 'Lower multiple preferred',
                },
                {
                  metric: 'RoCE % (Capital Efficiency)',
                  a: `${stock.fundamentals.rocePct.toFixed(1)}%`,
                  b: `${activePeer.fundamentals.rocePct.toFixed(1)}%`,
                  winner: stock.fundamentals.rocePct >= activePeer.fundamentals.rocePct ? stock.ticker : activePeer.ticker,
                  note: 'Higher return preferred',
                },
                {
                  metric: 'Risk-Reward Ratio (RR)',
                  a: `${stock.entryExit.riskRewardRatio.toFixed(2)} : 1`,
                  b: `${activePeer.entryExit.riskRewardRatio.toFixed(2)} : 1`,
                  winner: stock.entryExit.riskRewardRatio >= activePeer.entryExit.riskRewardRatio ? stock.ticker : activePeer.ticker,
                  note: 'Higher asymmetry preferred',
                },
                {
                  metric: '10-Month Price Return',
                  a: `+${stock.return10MPct.toFixed(1)}%`,
                  b: `+${activePeer.return10MPct.toFixed(1)}%`,
                  winner: stock.return10MPct >= activePeer.return10MPct ? stock.ticker : activePeer.ticker,
                  note: '10M relative strength',
                },
                {
                  metric: 'Bullish Conviction Score',
                  a: `${assessBullishBearishAndBuyToday(stock, strategies).bullishScore}/100`,
                  b: `${assessBullishBearishAndBuyToday(activePeer, strategies).bullishScore}/100`,
                  winner:
                    assessBullishBearishAndBuyToday(stock, strategies).bullishScore >=
                    assessBullishBearishAndBuyToday(activePeer, strategies).bullishScore
                      ? stock.ticker
                      : activePeer.ticker,
                  note: 'Higher composite signal score',
                },
                {
                  metric: 'Margin of Safety (DCF)',
                  a: `${stock.fundamentals.marginOfSafetyPct >= 0 ? '+' : ''}${stock.fundamentals.marginOfSafetyPct.toFixed(1)}%`,
                  b: `${activePeer.fundamentals.marginOfSafetyPct >= 0 ? '+' : ''}${activePeer.fundamentals.marginOfSafetyPct.toFixed(1)}%`,
                  winner: stock.fundamentals.marginOfSafetyPct >= activePeer.fundamentals.marginOfSafetyPct ? stock.ticker : activePeer.ticker,
                  note: 'Discount to intrinsic value',
                },
              ].map((row) => (
                <div key={row.metric} className="bg-white border border-slate-200/80 rounded p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">{row.metric}</span>
                    <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                      Edge: {row.winner}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between font-mono tabular-nums">
                    <span className="text-sky-800 font-bold">
                      {stock.ticker}: {row.a}
                    </span>
                    <span className="text-amber-800 font-bold">
                      {activePeer.ticker}: {row.b}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{row.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full Similar Stocks Comparison Table */}
      <div className="overflow-x-auto clean-scroll border-t border-slate-100 pt-4">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Stock / Sector</th>
              <th className="py-2 px-2.5 text-right font-medium">Price</th>
              <th className="py-2 px-2.5 text-right font-medium">10M Return</th>
              <th className="py-2 px-2.5 text-right font-medium">P/E Ratio</th>
              <th className="py-2 px-2.5 text-right font-medium">RoCE %</th>
              <th className="py-2 px-2.5 text-right font-medium">RR Ratio</th>
              <th className="py-2 px-2.5 text-right font-medium">Bullish</th>
              <th className="py-2 px-2.5 text-right font-medium">Today</th>
              <th className="py-2 pl-2.5 text-right font-medium">Guru Fit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cohort.map((item) => {
              const isCurrent = item.ticker === stock.ticker;
              const satisfiedCount = evaluateStockAcrossAllStrategies(item, strategies).filter(
                (e) => e.status === 'Satisfied'
              ).length;
              const signal = assessBullishBearishAndBuyToday(item, strategies);

              return (
                <tr
                  key={item.ticker}
                  onClick={() => (isCurrent ? undefined : onSelectStock(item.ticker))}
                  className={`${
                    isCurrent
                      ? 'bg-sky-50/70 font-medium'
                      : 'hover:bg-slate-50 cursor-pointer'
                  } transition-colors`}
                >
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{item.ticker}</span>
                      <span className="text-slate-700 truncate max-w-[150px]">{item.name}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-mono text-sky-700 font-semibold">
                          (Selected)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">{item.company.industry}</div>
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-900">
                    {item.currencySymbol}{item.price.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                    +{item.return10MPct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-900">
                    {item.fundamentals.peRatio.toFixed(1)}x
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-amber-700 font-semibold">
                    {item.fundamentals.rocePct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-sky-700 font-semibold">
                    {item.entryExit.riskRewardRatio.toFixed(2)} : 1
                  </td>
                  <td
                    className={`py-2.5 px-2.5 text-right font-mono tabular-nums font-bold ${
                      signal.bullishScore >= 62
                        ? 'text-emerald-700'
                        : signal.bullishScore < 45
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {signal.bullishScore}/100
                  </td>
                  <td
                    className={`py-2.5 px-2.5 text-right font-semibold whitespace-nowrap ${
                      signal.canBuyToday
                        ? 'text-emerald-700'
                        : signal.buyTodayAction === 'Avoid / Trim'
                        ? 'text-rose-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {signal.buyTodayAction}
                  </td>
                  <td className="py-2.5 pl-2.5 text-right font-mono tabular-nums text-slate-900 font-semibold">
                    {satisfiedCount} / 10
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
