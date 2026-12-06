import React from 'react';
import { StockRecord } from '../types/market';

interface StockFundamentalsGridProps {
  stock: StockRecord;
}

export const StockFundamentalsGrid: React.FC<StockFundamentalsGridProps> = ({ stock }) => {
  const f = stock.fundamentals;
  const ee = stock.entryExit;
  const c = stock.currencySymbol;

  const headlineMetrics = [
    {
      label: 'P/E Ratio (TTM)',
      value: `${f.peRatio.toFixed(1)}x`,
      sub: `Fwd ${f.forwardPe.toFixed(1)}x · PEG ${f.pegRatio.toFixed(2)}`,
      tone: 'text-slate-900',
    },
    {
      label: 'RoCE (Capital Return)',
      value: `${f.rocePct.toFixed(1)}%`,
      sub: `ROE ${f.roePct.toFixed(1)}% · OpM ${f.operatingMarginPct.toFixed(1)}%`,
      tone: f.rocePct >= 25 ? 'text-amber-700' : 'text-slate-900',
    },
    {
      label: 'Risk-Reward (RR)',
      value: `${ee.riskRewardRatio.toFixed(2)} : 1`,
      sub: `Entry ${c}${ee.optimalEntryLow.toFixed(0)}–${c}${ee.optimalEntryHigh.toFixed(0)} · SL ${c}${ee.stopLoss.toFixed(0)}`,
      tone: ee.riskRewardRatio >= 2 ? 'text-emerald-700' : 'text-sky-700',
    },
    {
      label: '10M Performance',
      value: `${stock.return10MPct >= 0 ? '+' : ''}${stock.return10MPct.toFixed(1)}%`,
      sub: `Alpha vs ${stock.benchmarkName} ${(stock.return10MPct - stock.benchmarkReturn10MPct) >= 0 ? '+' : ''}${(stock.return10MPct - stock.benchmarkReturn10MPct).toFixed(1)}%`,
      tone: stock.return10MPct >= 0 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      label: 'Intrinsic Value (DCF)',
      value: `${c}${f.intrinsicValue.toFixed(0)}`,
      sub: `Margin of Safety ${f.marginOfSafetyPct >= 0 ? '+' : ''}${f.marginOfSafetyPct.toFixed(1)}%`,
      tone: f.marginOfSafetyPct >= 10 ? 'text-emerald-700' : f.marginOfSafetyPct < 0 ? 'text-rose-700' : 'text-slate-900',
    },
  ];

  const detailedFundamentals = [
    { label: 'Market Cap', value: f.marketCapDisplay },
    { label: 'P/E Ratio (TTM)', value: `${f.peRatio.toFixed(1)}x` },
    { label: 'Forward P/E', value: `${f.forwardPe.toFixed(1)}x` },
    { label: 'PEG Ratio', value: `${f.pegRatio.toFixed(2)}` },
    { label: 'RoCE %', value: `${f.rocePct.toFixed(1)}%` },
    { label: 'ROE %', value: `${f.roePct.toFixed(1)}%` },
    { label: 'Risk-Reward (RR)', value: `${ee.riskRewardRatio.toFixed(2)} : 1` },
    { label: 'EV / EBITDA', value: `${f.evToEbitda.toFixed(1)}x` },
    { label: 'FCF Yield', value: `${f.fcfYieldPct.toFixed(2)}%` },
    { label: 'Gross Margin', value: `${f.grossMarginPct.toFixed(1)}%` },
    { label: 'Operating Margin', value: `${f.operatingMarginPct.toFixed(1)}%` },
    { label: 'Revenue Growth YoY', value: `+${f.revenueGrowthYoYPct.toFixed(1)}%` },
    { label: 'EPS Growth YoY', value: `+${f.epsGrowthYoYPct.toFixed(1)}%` },
    { label: 'Debt / Equity', value: `${f.debtToEquity.toFixed(2)}` },
    { label: 'Current Ratio', value: `${f.currentRatio.toFixed(2)}x` },
    { label: 'Dividend Yield', value: `${f.dividendYieldPct.toFixed(2)}%` },
    { label: 'Beta (Volatility)', value: `${f.beta.toFixed(2)}` },
    { label: '52-Week Range', value: `${c}${stock.week52Low.toFixed(0)} – ${c}${stock.week52High.toFixed(0)}` },
  ];

  return (
    <div className="space-y-4">
      {/* Primary 5-Column Key KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {headlineMetrics.map((m) => (
          <div key={m.label} className="bg-white border border-slate-200 rounded-lg px-4 py-3.5">
            <div className="text-xs text-slate-500">{m.label}</div>
            <div className={`mt-1 text-2xl font-bold font-mono tabular-nums ${m.tone}`}>
              {m.value}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums truncate">
              {m.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Full Fundamentals Ledger */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="text-xs text-slate-500">Institutional Valuation &amp; Capital Ratios</div>
            <h3 className="text-base font-semibold text-slate-900">
              {stock.ticker} Fundamental Ratios &amp; Balance Sheet Health
            </h3>
          </div>
          <div className="text-xs font-mono text-slate-500">
            Position Bias: <strong className="text-slate-900">{ee.positionBias}</strong>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-x-5 gap-y-3">
          {detailedFundamentals.map((item) => (
            <div key={item.label} className="py-1.5 border-b border-slate-100">
              <div className="text-[11px] text-slate-500 truncate">{item.label}</div>
              <div className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
