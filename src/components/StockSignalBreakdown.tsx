import React, { useMemo } from 'react';
import { TrendingDown, TrendingUp, AlertTriangle } from 'lucide-react';
import { GuruStrategy, StockRecord } from '../types/market';
import { assessBullishBearishAndBuyToday } from '../utils/strategyEvaluator';

interface StockSignalBreakdownProps {
  stock: StockRecord;
  strategies: GuruStrategy[];
}

export const StockSignalBreakdown: React.FC<StockSignalBreakdownProps> = ({
  stock,
  strategies,
}) => {
  const assessment = useMemo(
    () => assessBullishBearishAndBuyToday(stock, strategies),
    [stock, strategies]
  );

  const c = stock.currencySymbol;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Bullish vs Bearish Meter & Verdict */}
        <div className="lg:col-span-5 space-y-3 lg:pr-5 lg:border-r lg:border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Conviction &amp; Timing Score</div>
              <h3 className="text-lg font-bold text-slate-900">
                {stock.ticker} Bullish / Bearish Meter
              </h3>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div
                className={`text-sm font-bold inline-flex items-center gap-1 ${
                  assessment.stance === 'Strong Bullish' || assessment.stance === 'Bullish'
                    ? 'text-emerald-700'
                    : assessment.stance === 'Bearish'
                    ? 'text-rose-700'
                    : 'text-amber-700'
                }`}
              >
                {assessment.stance === 'Bearish' ? (
                  <TrendingDown className="w-4 h-4" />
                ) : assessment.stance === 'Neutral' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <TrendingUp className="w-4 h-4" />
                )}
                {assessment.stance}
              </div>
              <div className="text-[11px] text-slate-500">
                Today: <strong className="text-slate-900">{assessment.buyTodayAction}</strong>
              </div>
            </div>
          </div>

          {/* Dual Bullish / Bearish Split Meter */}
          <div>
            <div className="flex items-baseline justify-between font-mono tabular-nums mb-1.5">
              <span className="text-sm font-bold text-emerald-700">
                Bullish {assessment.bullishScore} / 100
              </span>
              <span className="text-sm font-bold text-rose-700">
                Bearish {assessment.bearishScore} / 100
              </span>
            </div>
            <div className="w-full h-3 bg-rose-200 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${assessment.bullishScore}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-md p-3 text-xs leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-900 mb-0.5">
              Can you buy {stock.ticker} today?{' '}
              <span
                className={
                  assessment.canBuyToday
                    ? 'text-emerald-700'
                    : assessment.buyTodayAction === 'Avoid / Trim'
                    ? 'text-rose-700'
                    : 'text-amber-700'
                }
              >
                {assessment.canBuyToday ? 'Yes — Active Buy Zone' : assessment.buyTodayAction}
              </span>
            </div>
            <p>{assessment.actionSummary}</p>
            <div className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap gap-4 font-mono tabular-nums text-[11px] text-slate-600">
              <span>
                Buy Zone: <strong className="text-slate-900">{c}{stock.entryExit.optimalEntryLow.toFixed(0)}–{c}{stock.entryExit.optimalEntryHigh.toFixed(0)}</strong>
              </span>
              <span>
                Stop: <strong className="text-rose-700">{c}{stock.entryExit.stopLoss.toFixed(0)}</strong>
              </span>
              <span>
                Target: <strong className="text-sky-700">{c}{stock.entryExit.targetExit1.toFixed(0)}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right: 5 Quantitative Factor Contributions */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">Score Factor Breakdown</span>
            <span className="text-slate-500 font-mono">Total 100 pts</span>
          </div>
          {assessment.factors.map((f) => {
            const pct = Math.round((f.points / f.maxPoints) * 100);
            return (
              <div key={f.label} className="text-xs">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-slate-800 truncate">{f.label}</span>
                    <span className="text-[11px] text-slate-500 truncate">· {f.detail}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
                    <span
                      className={`text-[11px] font-semibold ${
                        f.signal === 'Bullish'
                          ? 'text-emerald-700'
                          : f.signal === 'Bearish'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {f.signal}
                    </span>
                    <span className="text-slate-900 font-semibold">
                      {f.points}/{f.maxPoints}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      f.signal === 'Bullish'
                        ? 'bg-emerald-600'
                        : f.signal === 'Bearish'
                        ? 'bg-rose-500'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
