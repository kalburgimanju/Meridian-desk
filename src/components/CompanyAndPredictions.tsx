import React from 'react';
import { StockRecord } from '../types/market';

interface CompanyAndPredictionsProps {
  stock: StockRecord;
}

export const CompanyAndPredictions: React.FC<CompanyAndPredictionsProps> = ({ stock }) => {
  const { company, predictions } = stock;
  const impliedMeanUpside = ((predictions.meanTarget - stock.price) / stock.price) * 100;
  const c = stock.currencySymbol;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* Left: Company Details & Economic Moat */}
      <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
        <div>
          <div className="pb-3 border-b border-slate-100">
            <div className="text-xs text-slate-500">
              {company.exchange} · {company.sector} · {company.industry}
            </div>
            <h3 className="mt-0.5 text-lg font-semibold text-slate-900">
              Company Details &amp; Competitive Moat
            </h3>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-slate-100 text-xs">
            <div>
              <div className="text-slate-500">Chief Executive</div>
              <div className="mt-0.5 font-medium text-slate-900">{company.ceo}</div>
            </div>
            <div>
              <div className="text-slate-500">Headquarters</div>
              <div className="mt-0.5 font-medium text-slate-900">{company.headquarters}</div>
            </div>
            <div>
              <div className="text-slate-500">Founded</div>
              <div className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">{company.founded}</div>
            </div>
            <div>
              <div className="text-slate-500">Employees</div>
              <div className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">{company.employees}</div>
            </div>
          </div>

          <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-700">
            <div>
              <div className="font-semibold text-slate-900 mb-1">Business Overview</div>
              <p>{company.businessSummary}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 mb-1">Economic Moat</div>
              <p>{company.economicMoat}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="font-semibold text-emerald-800 mb-1.5">Primary Catalysts</div>
              <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                {company.catalysts.map((cat, idx) => (
                  <li key={idx}>{cat}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-rose-800 mb-1.5">Key Downside Risks</div>
              <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                {company.keyRisks.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Right: 12-Month Predictions & Intrinsic Valuation Scenarios */}
      <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="text-xs text-slate-500">
                {predictions.horizonMonths}-Month Quantitative Forecast · {predictions.analystCount} Institutional Analysts
              </div>
              <h3 className="mt-0.5 text-lg font-semibold text-slate-900">
                Price Predictions &amp; Valuation Scenarios
              </h3>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-xs text-slate-500">Consensus Rating</div>
              <div className="text-sm font-bold text-sky-700">{predictions.consensusRating}</div>
            </div>
          </div>

          {/* Summary Target Strip */}
          <div className="mt-4 grid grid-cols-3 gap-3 pb-4 border-b border-slate-100">
            <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
              <div className="text-[11px] text-slate-500">Current Price</div>
              <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-900">
                {c}{stock.price.toFixed(2)}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
              <div className="text-[11px] text-slate-500">12M Mean Target</div>
              <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-sky-700">
                {c}{predictions.meanTarget.toFixed(0)}
              </div>
              <div className={`text-[11px] font-mono tabular-nums ${impliedMeanUpside >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {impliedMeanUpside >= 0 ? '+' : ''}{impliedMeanUpside.toFixed(1)}% implied
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
              <div className="text-[11px] text-slate-500">DCF Fair Value</div>
              <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-900">
                {c}{predictions.dcfFairValue.toFixed(0)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-slate-600">
                MoS {stock.fundamentals.marginOfSafetyPct >= 0 ? '+' : ''}{stock.fundamentals.marginOfSafetyPct.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Bear / Base / Bull Visual Range Bar */}
          {(() => {
            const bear = predictions.scenarios[0].targetPrice;
            const bull = predictions.scenarios[2].targetPrice;
            const span = Math.max(1, bull - bear);
            const currentPos = Math.max(0, Math.min(100, ((stock.price - bear) / span) * 100));
            const meanPos = Math.max(0, Math.min(100, ((predictions.meanTarget - bear) / span) * 100));

            return (
              <div className="mt-4 pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1.5 tabular-nums">
                  <span>Bear {c}{bear.toFixed(0)}</span>
                  <span>12M Target Spectrum</span>
                  <span>Bull {c}{bull.toFixed(0)}</span>
                </div>
                <div className="relative h-2.5 bg-slate-200 rounded-full">
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-rose-300 via-sky-400 to-emerald-400 rounded-full"
                    style={{ width: '100%' }}
                  />
                  {/* Current Price Marker */}
                  <div
                    className="absolute -top-1 w-1.5 h-4.5 bg-slate-900 rounded-xs"
                    style={{ left: `calc(${currentPos}% - 3px)` }}
                    title={`Current: ${c}${stock.price}`}
                  />
                  {/* Mean Target Marker */}
                  <div
                    className="absolute -top-1 w-1.5 h-4.5 bg-sky-700 rounded-xs"
                    style={{ left: `calc(${meanPos}% - 3px)` }}
                    title={`Mean Target: ${c}${predictions.meanTarget}`}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Dark marker: Current ({c}{stock.price.toFixed(2)})</span>
                  <span>Blue marker: Mean Target ({c}{predictions.meanTarget.toFixed(0)})</span>
                </div>
              </div>
            );
          })()}

          {/* Scenario Cards */}
          <div className="mt-4 space-y-2.5">
            {predictions.scenarios.map((sc) => {
              const isBear = sc.label === 'Bear Case';
              const isBull = sc.label === 'Bull Case';
              return (
                <div
                  key={sc.label}
                  className="bg-slate-50 border border-slate-200/80 rounded-md p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold ${
                          isBear ? 'text-rose-700' : isBull ? 'text-emerald-700' : 'text-sky-800'
                        }`}
                      >
                        {sc.label}
                      </span>
                      <span className="text-slate-500 font-mono tabular-nums">
                        · Prob {sc.probabilityPct}% · Fwd P/E {sc.assumedPe.toFixed(1)}x · EPS {c}{sc.epsForecast.toFixed(2)}
                      </span>
                    </div>
                    <div className="font-mono font-bold tabular-nums">
                      <span className="text-slate-900">{c}{sc.targetPrice.toFixed(0)}</span>{' '}
                      <span className={sc.impliedReturnPct >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                        ({sc.impliedReturnPct >= 0 ? '+' : ''}{sc.impliedReturnPct.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-slate-600 leading-relaxed">{sc.thesis}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
