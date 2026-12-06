import React, { useMemo } from 'react';
import { ArrowUpRight, CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import { GuruStrategy, MarketRegion, StockRecord } from '../types/market';
import { SP500_10M_RETURN, NIFTY50_10M_RETURN } from '../data/stocksDataset';
import { assessBullishBearishAndBuyToday, getStocksForStrategy } from '../utils/strategyEvaluator';

interface Top10StrategiesSectionProps {
  strategies: GuruStrategy[];
  stocks: StockRecord[];
  marketFilter: 'ALL' | MarketRegion;
  selectedStrategyId: string;
  selectedTicker: string;
  onSelectStrategy: (strategyId: string) => void;
  onSelectStock: (ticker: string) => void;
}

export const Top10StrategiesSection: React.FC<Top10StrategiesSectionProps> = ({
  strategies,
  stocks,
  marketFilter,
  selectedStrategyId,
  selectedTicker,
  onSelectStrategy,
  onSelectStock,
}) => {
  const activeStrategy = useMemo(
    () => strategies.find((s) => s.id === selectedStrategyId) || strategies[0],
    [strategies, selectedStrategyId]
  );

  const scopedStocks = useMemo(
    () => (marketFilter === 'ALL' ? stocks : stocks.filter((s) => s.market === marketFilter)),
    [stocks, marketFilter]
  );

  const strategyStocks = useMemo(
    () => getStocksForStrategy(activeStrategy, scopedStocks),
    [activeStrategy, scopedStocks]
  );

  const maxReturn = Math.max(...strategies.map((s) => s.benchmark10MReturn), 36);

  return (
    <section aria-labelledby="top-10-strategies-heading" className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500">
            Institutional Factor Models · S&amp;P 500 10M (+{SP500_10M_RETURN.toFixed(1)}%) · NIFTY 50 10M (+{NIFTY50_10M_RETURN.toFixed(1)}%)
          </div>
          <h2 id="top-10-strategies-heading" className="mt-0.5 text-xl font-bold text-slate-900">
            Top 10 Stock Market Guru Strategies
          </h2>
        </div>
        <div className="text-xs text-slate-600">
          Select any guru strategy to inspect its 10-month performance, quantitative rules, and qualifying Indian &amp; US stocks.
        </div>
      </div>

      {/* Main Split: Top 10 Leaderboard (Left) + Selected Guru Strategy & Performing Stocks (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Top 10 Strategies Leaderboard */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <span className="text-xs font-semibold text-slate-800">
              10-Month Strategy Leaderboard
            </span>
            <span className="text-[11px] text-slate-500 font-mono">10M Return / Alpha</span>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {strategies.map((strat) => {
              const isSelected = strat.id === activeStrategy.id;
              const barWidth = Math.min(100, (strat.benchmark10MReturn / maxReturn) * 100);
              const satisfiedCount = getStocksForStrategy(strat, scopedStocks).filter(
                (item) => item.evaluation.status === 'Satisfied'
              ).length;

              return (
                <button
                  key={strat.id}
                  type="button"
                  onClick={() => onSelectStrategy(strat.id)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-sky-50/80 ring-1 ring-inset ring-sky-200'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums shrink-0">
                        {String(strat.rank).padStart(2, '0')}.
                      </span>
                      <span className={`text-sm font-semibold truncate ${isSelected ? 'text-sky-900' : 'text-slate-900'}`}>
                        {strat.guru}
                      </span>
                      <span className="text-xs text-slate-500 truncate">
                        · {strat.riskProfile}
                      </span>
                    </div>
                    <div className="mt-0.5 pl-6 text-xs text-slate-600 truncate">
                      {strat.name}
                    </div>
                    <div className="mt-1.5 pl-6 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isSelected ? 'bg-sky-600' : 'bg-slate-700'}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono tabular-nums whitespace-nowrap">
                        {satisfiedCount} picks
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="text-sm font-bold text-emerald-700">
                      +{strat.benchmark10MReturn.toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-sky-700">
                      +{strat.sp500Alpha10M.toFixed(1)}% alpha
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Strategy Dossier & Stocks Performing Under Strategy */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
          <div>
            {/* Strategy Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="text-xs text-slate-500">
                  Rank {String(activeStrategy.rank).padStart(2, '0')} · {activeStrategy.guru} ({activeStrategy.guruTitle}) · {activeStrategy.holdingHorizon}
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {activeStrategy.name}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  {activeStrategy.philosophy}
                </p>
                <p className="mt-2 text-xs italic text-slate-500">
                  “{activeStrategy.signatureQuote}” — {activeStrategy.guru}
                </p>
              </div>
            </div>

            {/* Strategy Performance Strip */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-[11px] text-slate-500">10M Return</div>
                <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-emerald-700">
                  +{activeStrategy.benchmark10MReturn.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Alpha vs Index</div>
                <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-sky-700">
                  +{activeStrategy.sp500Alpha10M.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">5Y CAGR</div>
                <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-slate-900">
                  {activeStrategy.annualized5Y.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">10M Win Rate</div>
                <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-slate-900">
                  {activeStrategy.winRate}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Avg P/E</div>
                <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-slate-900">
                  {activeStrategy.avgPe.toFixed(1)}x
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Avg RoCE</div>
                <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-amber-700">
                  {activeStrategy.avgRoce.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Screening Rules */}
            <div className="mt-4 pb-4 border-b border-slate-100">
              <div className="text-xs font-semibold text-slate-800 mb-2">
                Quantitative Screening Rules ({activeStrategy.keyMetricFocus})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {activeStrategy.criteria.map((c) => (
                  <div
                    key={c.id}
                    className="bg-slate-50 border border-slate-200/80 rounded px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-slate-700 truncate">{c.label}</span>
                    <span className="font-mono font-semibold text-slate-900 shrink-0 tabular-nums">
                      {c.thresholdText}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Performing Stocks Table for Selected Guru Strategy */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800">
                  Stock Performance Under {activeStrategy.guru}&apos;s Strategy ({scopedStocks.length} tracked)
                </span>
                <span className="text-[11px] text-slate-500">
                  Click any stock to load full research &amp; chart
                </span>
              </div>

              <div className="overflow-x-auto clean-scroll">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">Stock</th>
                      <th className="py-2 px-2 text-right font-medium">Price</th>
                      <th className="py-2 px-2 text-right font-medium">10M Perf</th>
                      <th className="py-2 px-2 text-right font-medium">P/E</th>
                      <th className="py-2 px-2 text-right font-medium">RoCE</th>
                      <th className="py-2 px-2 text-right font-medium">RR</th>
                      <th className="py-2 px-2 text-right font-medium">Bullish</th>
                      <th className="py-2 pl-2 text-right font-medium">Fit / Rules</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {strategyStocks.slice(0, 9).map(({ stock, evaluation }) => {
                      const isActive = stock.ticker === selectedTicker;
                      const signal = assessBullishBearishAndBuyToday(stock, strategies);
                      return (
                        <tr
                          key={stock.ticker}
                          onClick={() => onSelectStock(stock.ticker)}
                          className={`cursor-pointer transition-colors ${
                            isActive ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-slate-900">{stock.ticker}</span>
                              <span className="text-slate-600 truncate max-w-[130px]">{stock.name}</span>
                              {isActive && <ArrowUpRight className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                            {stock.currencySymbol}{stock.price.toFixed(stock.market === 'IN' ? 0 : 2)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono tabular-nums font-semibold text-emerald-700">
                            +{stock.return10MPct.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-800">
                            {stock.fundamentals.peRatio.toFixed(1)}x
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono tabular-nums text-amber-700 font-medium">
                            {stock.fundamentals.rocePct.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono tabular-nums text-sky-700 font-medium">
                            {stock.entryExit.riskRewardRatio.toFixed(2)}:1
                          </td>
                          <td
                            className={`py-2.5 px-2 text-right font-mono tabular-nums font-semibold ${
                              signal.bullishScore >= 62
                                ? 'text-emerald-700'
                                : signal.bullishScore < 45
                                ? 'text-rose-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {signal.bullishScore}
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                                evaluation.status === 'Satisfied'
                                  ? 'text-emerald-700'
                                  : evaluation.status === 'Partial'
                                  ? 'text-amber-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              {evaluation.status === 'Satisfied' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              ) : evaluation.status === 'Partial' ? (
                                <MinusCircle className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 text-slate-400" />
                              )}
                              {evaluation.passedCount}/{evaluation.totalCount} · {evaluation.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
