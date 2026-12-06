import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { GuruStrategy, MarketRegion, StockRecord } from '../types/market';
import { assessBullishBearishAndBuyToday } from '../utils/strategyEvaluator';

interface TodaySignalsBoardProps {
  stocks: StockRecord[];
  strategies: GuruStrategy[];
  marketFilter: 'ALL' | MarketRegion;
  selectedTicker: string;
  onSelectStock: (ticker: string) => void;
}

type SignalFilterTab = 'buy_today' | 'bullish' | 'bearish' | 'all';

export const TodaySignalsBoard: React.FC<TodaySignalsBoardProps> = ({
  stocks,
  strategies,
  marketFilter,
  selectedTicker,
  onSelectStock,
}) => {
  const [tab, setTab] = useState<SignalFilterTab>('buy_today');

  const scopedStocks = useMemo(() => {
    const filtered =
      marketFilter === 'ALL' ? stocks : stocks.filter((s) => s.market === marketFilter);
    return filtered
      .map((stock) => ({
        stock,
        assessment: assessBullishBearishAndBuyToday(stock, strategies),
      }))
      .sort((a, b) => b.assessment.bullishScore - a.assessment.bullishScore);
  }, [stocks, strategies, marketFilter]);

  const buyTodayPicks = useMemo(
    () => scopedStocks.filter((x) => x.assessment.canBuyToday),
    [scopedStocks]
  );

  const bullishPicks = useMemo(
    () => scopedStocks.filter((x) => x.assessment.bullishScore >= 62),
    [scopedStocks]
  );

  const bearishPicks = useMemo(
    () =>
      scopedStocks
        .filter((x) => x.assessment.bullishScore < 55 || x.assessment.buyTodayAction === 'Avoid / Trim')
        .sort((a, b) => b.assessment.bearishScore - a.assessment.bearishScore),
    [scopedStocks]
  );

  const displayedRows = useMemo(() => {
    if (tab === 'buy_today') return buyTodayPicks;
    if (tab === 'bullish') return bullishPicks;
    if (tab === 'bearish') return bearishPicks;
    return scopedStocks;
  }, [tab, buyTodayPicks, bullishPicks, bearishPicks, scopedStocks]);

  const marketLabel =
    marketFilter === 'IN' ? 'Indian Market (NSE)' : marketFilter === 'US' ? 'US Market (NYSE/NASDAQ)' : 'India (NSE) & US Markets';

  return (
    <section aria-labelledby="today-signals-heading" className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs text-slate-500">
            Daily Execution Desk · {marketLabel} · Dec 05, 2026
          </div>
          <h2 id="today-signals-heading" className="mt-0.5 text-xl font-bold text-slate-900">
            Today&apos;s Actionable Signals — Bullish / Bearish Score &amp; Buy Today Picks
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Scores combine Guru Strategy alignment, Risk-Reward (RR), Entry Zone proximity today, 10M relative trend, and DCF Margin of Safety.
          </p>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-md">
          <button
            type="button"
            onClick={() => setTab('buy_today')}
            className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              tab === 'buy_today' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Buy Today ({buyTodayPicks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bullish')}
            className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              tab === 'bullish' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bullish ({bullishPicks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bearish')}
            className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              tab === 'bearish' ? 'bg-white text-rose-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bearish / Caution ({bearishPicks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              tab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({scopedStocks.length})
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2.5">
          <div className="text-slate-500">Actionable Buy Today</div>
          <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-emerald-700">
            {buyTodayPicks.length} Stocks
          </div>
          <div className="text-[11px] text-slate-500">Inside/near entry zone &amp; RR &ge; 2.0</div>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2.5">
          <div className="text-slate-500">Bullish Conviction (&ge;62)</div>
          <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-sky-800">
            {bullishPicks.length} / {scopedStocks.length}
          </div>
          <div className="text-[11px] text-slate-500">Positive trend &amp; factor alignment</div>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2.5">
          <div className="text-slate-500">Bearish / Extended Caution</div>
          <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-rose-700">
            {bearishPicks.length} Stocks
          </div>
          <div className="text-[11px] text-slate-500">Weak RR or stretched above fair value</div>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2.5">
          <div className="text-slate-500">Highest Conviction Pick</div>
          {scopedStocks[0] && (
            <>
              <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-900">
                {scopedStocks[0].stock.ticker} ({scopedStocks[0].assessment.bullishScore}/100)
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                {scopedStocks[0].assessment.buyTodayAction}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Signals Table */}
      {displayedRows.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 rounded-md">
          <p className="text-sm font-medium text-slate-800">No stocks in this signal bucket right now.</p>
          <p className="mt-1 text-xs text-slate-500">Switch tabs or market filter to inspect all setups.</p>
        </div>
      ) : (
        <div className="overflow-x-auto clean-scroll">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3 font-medium">Stock / Market</th>
                <th className="py-2 px-2.5 text-right font-medium">Price</th>
                <th className="py-2 px-2.5 text-right font-medium">Entry Zone</th>
                <th className="py-2 px-2.5 text-right font-medium">Stop / Target</th>
                <th className="py-2 px-2.5 text-right font-medium">RR</th>
                <th className="py-2 px-2.5 text-right font-medium">P/E · RoCE</th>
                <th className="py-2 px-3 font-medium min-w-[165px]">Bullish vs Bearish Score</th>
                <th className="py-2 pl-2.5 text-right font-medium">Today&apos;s Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedRows.map(({ stock, assessment }) => {
                const isSelected = stock.ticker === selectedTicker;
                const c = stock.currencySymbol;
                return (
                  <tr
                    key={stock.ticker}
                    onClick={() => onSelectStock(stock.ticker)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-50/75' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-900">{stock.ticker}</span>
                        <span className="text-[11px] text-slate-500">
                          {stock.market === 'IN' ? 'NSE' : stock.company.exchange}
                        </span>
                        {isSelected && <ArrowUpRight className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate max-w-[175px]">{stock.name}</div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {c}{stock.price.toLocaleString('en-US', { minimumFractionDigits: stock.market === 'IN' ? 0 : 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {c}{stock.entryExit.optimalEntryLow.toFixed(0)}–{c}{stock.entryExit.optimalEntryHigh.toFixed(0)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="text-rose-700">{c}{stock.entryExit.stopLoss.toFixed(0)}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-sky-700">{c}{stock.entryExit.targetExit1.toFixed(0)}</span>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {stock.entryExit.riskRewardRatio.toFixed(2)}:1
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {stock.fundamentals.peRatio.toFixed(1)}x · <span className="text-amber-700">{stock.fundamentals.rocePct.toFixed(1)}%</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1">
                        <span className="text-emerald-700 font-semibold">
                          Bull {assessment.bullishScore}%
                        </span>
                        <span className="text-rose-700 font-medium">
                          Bear {assessment.bearishScore}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-rose-200 rounded-full overflow-hidden flex">
                        <div
                          className={`h-full ${
                            assessment.bullishScore >= 62
                              ? 'bg-emerald-600'
                              : assessment.bullishScore >= 45
                              ? 'bg-amber-500'
                              : 'bg-rose-600'
                          }`}
                          style={{ width: `${assessment.bullishScore}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-2.5 pl-2.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          assessment.buyTodayAction === 'Buy Today'
                            ? 'text-emerald-700'
                            : assessment.buyTodayAction === 'Accumulate on Dip'
                            ? 'text-sky-700'
                            : assessment.buyTodayAction === 'Avoid / Trim'
                            ? 'text-rose-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {assessment.buyTodayAction === 'Buy Today' ? (
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                        ) : assessment.buyTodayAction === 'Avoid / Trim' ? (
                          <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
                        ) : (
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        {assessment.buyTodayAction}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
