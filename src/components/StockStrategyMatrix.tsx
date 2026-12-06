import React, { useMemo, useState } from 'react';
import { CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import { GuruStrategy, StockRecord } from '../types/market';
import { evaluateStockAcrossAllStrategies } from '../utils/strategyEvaluator';

interface StockStrategyMatrixProps {
  stock: StockRecord;
  strategies: GuruStrategy[];
  onSelectStrategy: (strategyId: string) => void;
}

export const StockStrategyMatrix: React.FC<StockStrategyMatrixProps> = ({
  stock,
  strategies,
  onSelectStrategy,
}) => {
  const evaluations = useMemo(
    () => evaluateStockAcrossAllStrategies(stock, strategies),
    [stock, strategies]
  );

  const [expandedStrategyId, setExpandedStrategyId] = useState<string>(evaluations[0].strategy.id);

  const satisfiedList = evaluations.filter((e) => e.status === 'Satisfied');
  const partialList = evaluations.filter((e) => e.status === 'Partial');
  const activeEval =
    evaluations.find((e) => e.strategy.id === expandedStrategyId) || evaluations[0];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs text-slate-500">
            Cross-Strategy Qualification Matrix · All 10 Guru Frameworks
          </div>
          <h3 className="mt-0.5 text-lg font-semibold text-slate-900">
            How {stock.ticker} Performs Across Guru Strategies
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-emerald-700 font-semibold">
            {satisfiedList.length} Satisfied
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-amber-700 font-medium">
            {partialList.length} Partial Fit
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600">
            {evaluations.length - satisfiedList.length - partialList.length} Not Met
          </span>
        </div>
      </div>

      {/* Explicit Satisfied Summary Sentence */}
      <div className="mt-3 px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-md text-xs text-slate-700">
        <strong className="text-slate-900">{stock.ticker} satisfies {satisfiedList.length} of 10 guru strategies:</strong>{' '}
        {satisfiedList.length > 0
          ? satisfiedList.map((e) => `${e.strategy.guru} (${e.strategy.name})`).join(' · ')
          : 'Currently meets partial criteria across growth/value screens without a full 4/5+ pass.'}
      </div>

      {/* Split View: All 10 Strategy Satisfaction Table + Rule-by-Rule Audit */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 overflow-x-auto clean-scroll">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3 font-medium">Guru &amp; Strategy</th>
                <th className="py-2 px-2.5 text-right font-medium">Strat 10M</th>
                <th className="py-2 px-2.5 text-right font-medium">Rules Passed</th>
                <th className="py-2 pl-2.5 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {evaluations.map((ev) => {
                const isSelected = ev.strategy.id === activeEval.strategy.id;
                return (
                  <tr
                    key={ev.strategy.id}
                    onClick={() => setExpandedStrategyId(ev.strategy.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-900">{ev.strategy.guru}</div>
                      <div className="text-[11px] text-slate-500">{ev.strategy.name}</div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-emerald-700 font-medium">
                      +{ev.strategy.benchmark10MReturn.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-800">
                      {ev.passedCount} / {ev.totalCount}
                    </td>
                    <td className="py-2.5 pl-2.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          ev.status === 'Satisfied'
                            ? 'text-emerald-700'
                            : ev.status === 'Partial'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {ev.status === 'Satisfied' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : ev.status === 'Partial' ? (
                          <MinusCircle className="w-3.5 h-3.5 text-amber-600" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        {ev.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right: Rule-by-Rule Breakdown for Selected Strategy */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-md p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] text-slate-500">Rule Audit for {stock.ticker}</div>
                <div className="text-sm font-bold text-slate-900">
                  {activeEval.strategy.guru} — {activeEval.strategy.name}
                </div>
              </div>
              <span
                className={`text-xs font-mono font-bold whitespace-nowrap ${
                  activeEval.status === 'Satisfied'
                    ? 'text-emerald-700'
                    : activeEval.status === 'Partial'
                    ? 'text-amber-700'
                    : 'text-slate-500'
                }`}
              >
                {activeEval.passedCount}/{activeEval.totalCount} Passed
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {activeEval.ruleBreakdown.map((rule) => (
                <div
                  key={rule.criterionId}
                  className="bg-white border border-slate-200/80 rounded px-3 py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {rule.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 truncate">{rule.label}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        Required: {rule.thresholdText}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-mono font-semibold tabular-nums shrink-0 ${
                      rule.passed ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {rule.actualFormatted}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectStrategy(activeEval.strategy.id)}
            className="mt-4 w-full py-2 px-3 text-xs font-medium text-sky-800 bg-white border border-sky-200 rounded-md hover:bg-sky-50 transition-colors"
          >
            Inspect All Stocks in {activeEval.strategy.guru}&apos;s Strategy
          </button>
        </div>
      </div>
    </div>
  );
};
