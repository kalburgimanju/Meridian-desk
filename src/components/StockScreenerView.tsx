import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GuruStrategy, MarketRegion, StockRecord } from '../types/market';
import { assessBullishBearishAndBuyToday, evaluateStockAcrossAllStrategies } from '../utils/strategyEvaluator';

interface StockScreenerViewProps {
  stocks: StockRecord[];
  strategies: GuruStrategy[];
  marketFilter: 'ALL' | MarketRegion;
  selectedTicker: string;
  onChangeMarketFilter: (market: 'ALL' | MarketRegion) => void;
  onSelectStockAndOpen: (ticker: string) => void;
}

type SortField = 'bullishScore' | 'satisfiedCount' | 'return10MPct' | 'peRatio' | 'rocePct' | 'riskRewardRatio';

export const StockScreenerView: React.FC<StockScreenerViewProps> = ({
  stocks,
  strategies,
  marketFilter,
  selectedTicker,
  onChangeMarketFilter,
  onSelectStockAndOpen,
}) => {
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('All');
  const [minRoce, setMinRoce] = useState<number>(0);
  const [maxPe, setMaxPe] = useState<number>(75);
  const [minRR, setMinRR] = useState<number>(0);
  const [onlyBuyToday, setOnlyBuyToday] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortField>('bullishScore');

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(stocks.map((s) => s.company.sector)))],
    [stocks]
  );

  const enriched = useMemo(() => {
    return stocks
      .map((stock) => {
        const evals = evaluateStockAcrossAllStrategies(stock, strategies);
        const satisfied = evals.filter((e) => e.status === 'Satisfied');
        const signal = assessBullishBearishAndBuyToday(stock, strategies);
        return {
          stock,
          satisfiedCount: satisfied.length,
          signal,
        };
      })
      .filter(({ stock, signal }) => {
        if (marketFilter !== 'ALL' && stock.market !== marketFilter) return false;
        if (onlyBuyToday && !signal.canBuyToday) return false;
        const q = query.trim().toLowerCase();
        const matchesQ =
          !q ||
          stock.ticker.toLowerCase().includes(q) ||
          stock.name.toLowerCase().includes(q) ||
          stock.company.industry.toLowerCase().includes(q);
        const matchesSector = sectorFilter === 'All' || stock.company.sector === sectorFilter;
        const matchesRoce = stock.fundamentals.rocePct >= minRoce;
        const matchesPe = stock.fundamentals.peRatio <= maxPe;
        const matchesRR = stock.entryExit.riskRewardRatio >= minRR;
        return matchesQ && matchesSector && matchesRoce && matchesPe && matchesRR;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'peRatio':
            return a.stock.fundamentals.peRatio - b.stock.fundamentals.peRatio;
          case 'rocePct':
            return b.stock.fundamentals.rocePct - a.stock.fundamentals.rocePct;
          case 'riskRewardRatio':
            return b.stock.entryExit.riskRewardRatio - a.stock.entryExit.riskRewardRatio;
          case 'return10MPct':
            return b.stock.return10MPct - a.stock.return10MPct;
          case 'satisfiedCount':
            if (b.satisfiedCount !== a.satisfiedCount) return b.satisfiedCount - a.satisfiedCount;
            return b.signal.bullishScore - a.signal.bullishScore;
          case 'bullishScore':
          default:
            return b.signal.bullishScore - a.signal.bullishScore;
        }
      });
  }, [stocks, strategies, marketFilter, onlyBuyToday, query, sectorFilter, minRoce, maxPe, minRR, sortBy]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500">Multi-Factor Global Screener · India (NSE) &amp; US (NYSE/NASDAQ)</div>
          <h2 className="mt-0.5 text-xl font-bold text-slate-900">
            Quantitative Screener — Bullish Score, P/E, RoCE, Risk-Reward &amp; Buy Today
          </h2>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md">
          {(
            [
              { id: 'ALL', label: 'All Markets' },
              { id: 'IN', label: 'India (NSE)' },
              { id: 'US', label: 'US Markets' },
            ] as Array<{ id: 'ALL' | MarketRegion; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeMarketFilter(m.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                marketFilter === m.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Search Ticker or Company</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="TCS.NS, NVDA, Bank, IT..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Sector</label>
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Min RoCE: <span className="font-mono">{minRoce}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={minRoce}
            onChange={(e) => setMinRoce(Number(e.target.value))}
            className="w-full accent-sky-700"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Max P/E: <span className="font-mono">{maxPe}x</span>
          </label>
          <input
            type="range"
            min={12}
            max={75}
            step={2}
            value={maxPe}
            onChange={(e) => setMaxPe(Number(e.target.value))}
            className="w-full accent-sky-700"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Min RR: <span className="font-mono">{minRR.toFixed(1)}:1</span>
          </label>
          <input
            type="range"
            min={0}
            max={2.4}
            step={0.2}
            value={minRR}
            onChange={(e) => setMinRR(Number(e.target.value))}
            className="w-full accent-sky-700"
          />
        </div>
      </div>

      {/* Sort Bar + Buy Today Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-600 font-mono tabular-nums">
            Showing {enriched.length} equities
          </span>
          <button
            type="button"
            onClick={() => setOnlyBuyToday((v) => !v)}
            className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
              onlyBuyToday
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {onlyBuyToday ? 'Showing: Buy Today Only' : 'Filter: Buy Today Only'}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-md">
          {(
            [
              { id: 'bullishScore', label: 'Bullish Score' },
              { id: 'satisfiedCount', label: 'Guru Fit' },
              { id: 'return10MPct', label: '10M Return' },
              { id: 'rocePct', label: 'Highest RoCE' },
              { id: 'peRatio', label: 'Lowest P/E' },
              { id: 'riskRewardRatio', label: 'Best RR' },
            ] as Array<{ id: SortField; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortBy(opt.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                sortBy === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Screener Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {enriched.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-800">No equities match your current filter thresholds.</p>
            <p className="mt-1 text-xs text-slate-500">Relax P/E, RoCE, or Buy Today filters to widen results.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSectorFilter('All');
                setMinRoce(0);
                setMaxPe(75);
                setMinRR(0);
                setOnlyBuyToday(false);
              }}
              className="mt-3 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
            >
              Reset Screener Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto clean-scroll">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="py-2.5 px-4 font-medium">Company</th>
                  <th className="py-2.5 px-3 text-right font-medium">Price</th>
                  <th className="py-2.5 px-3 text-right font-medium">10M Return</th>
                  <th className="py-2.5 px-3 text-right font-medium">P/E</th>
                  <th className="py-2.5 px-3 text-right font-medium">RoCE %</th>
                  <th className="py-2.5 px-3 text-right font-medium">RR Ratio</th>
                  <th className="py-2.5 px-3 text-right font-medium">Bullish / Bearish</th>
                  <th className="py-2.5 px-3 text-right font-medium">Guru Fit</th>
                  <th className="py-2.5 px-4 text-right font-medium">Today&apos;s Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enriched.map(({ stock, satisfiedCount, signal }) => {
                  const isSelected = stock.ticker === selectedTicker;
                  return (
                    <tr
                      key={stock.ticker}
                      onClick={() => onSelectStockAndOpen(stock.ticker)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 px-4">
                        <div className="font-mono font-bold text-slate-900">
                          {stock.ticker}{' '}
                          <span className="font-sans font-medium text-slate-700">{stock.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {stock.company.exchange} · {stock.company.sector} · {stock.company.industry}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                        {stock.currencySymbol}{stock.price.toFixed(stock.market === 'IN' ? 0 : 2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                        +{stock.return10MPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                        {stock.fundamentals.peRatio.toFixed(1)}x
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-amber-700">
                        {stock.fundamentals.rocePct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-sky-700">
                        {stock.entryExit.riskRewardRatio.toFixed(2)} : 1
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="text-emerald-700 font-bold">{signal.bullishScore}</span>
                        <span className="text-slate-300 mx-1">/</span>
                        <span className="text-rose-700">{signal.bearishScore}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                        {satisfiedCount} / 10
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-semibold whitespace-nowrap ${
                          signal.canBuyToday
                            ? 'text-emerald-700'
                            : signal.buyTodayAction === 'Avoid / Trim'
                            ? 'text-rose-700'
                            : signal.buyTodayAction === 'Accumulate on Dip'
                            ? 'text-sky-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {signal.buyTodayAction}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
