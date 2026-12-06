import React, { useState } from 'react';
import { StockRecord } from '../types/market';

interface FinancialAnalysisChartsProps {
  stock: StockRecord;
}

export const FinancialAnalysisCharts: React.FC<FinancialAnalysisChartsProps> = ({ stock }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const periods = stock.financials;
  const maxRev = Math.max(...periods.map((p) => p.revenueB)) * 1.15;
  const maxRoce = Math.max(...periods.map((p) => Math.max(p.rocePct, p.operatingMarginPct)), 40) * 1.15;

  const isInr = stock.market === 'IN';
  const c = stock.currencySymbol;
  const unit = stock.financialUnit;

  const formatFin = (val: number) => {
    if (isInr) {
      return `₹${Math.round(val).toLocaleString('en-IN')}`;
    }
    return `$${val.toFixed(1)}`;
  };

  const formatAxisFin = (val: number) => {
    if (isInr) {
      if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
      if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
      return `₹${val.toFixed(0)}`;
    }
    return `$${val.toFixed(0)}B`;
  };

  const W = 540;
  const H = 220;
  const padL = 50;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const groupW = plotW / periods.length;
  const barW = Math.min(20, groupW * 0.24);

  const activePeriod = hoveredIdx !== null ? periods[hoveredIdx] : periods[periods.length - 1];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs text-slate-500">Multi-Period Income &amp; Capital Efficiency ({unit})</div>
          <h3 className="mt-0.5 text-lg font-semibold text-slate-900">
            Financial Analysis ({periods[0].period} – {periods[periods.length - 1].period})
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded px-3 py-1.5">
          <span className="font-semibold text-slate-900">{activePeriod.period}</span>
          <span className="text-slate-600">
            Rev <strong className="text-slate-900">{formatFin(activePeriod.revenueB)}{isInr ? ' Cr' : 'B'}</strong>
          </span>
          <span className="text-slate-600">
            Net Inc <strong className="text-sky-700">{formatFin(activePeriod.netIncomeB)}{isInr ? ' Cr' : 'B'}</strong>
          </span>
          <span className="text-slate-600">
            FCF <strong className="text-emerald-700">{formatFin(activePeriod.freeCashFlowB)}{isInr ? ' Cr' : 'B'}</strong>
          </span>
          <span className="text-slate-600">
            RoCE <strong className="text-amber-700">{activePeriod.rocePct.toFixed(1)}%</strong>
          </span>
        </div>
      </div>

      {/* Dual Chart Grid */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Revenue, Net Income & FCF Bars */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span className="font-medium text-slate-800">Revenue, Net Income &amp; Free Cash Flow ({unit})</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-slate-800 rounded-xs inline-block" /> Rev
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs inline-block" /> Net Inc
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs inline-block" /> FCF
              </span>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" onMouseLeave={() => setHoveredIdx(null)}>
            {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
              const y = padT + plotH * (1 - frac);
              const val = maxRev * frac;
              return (
                <g key={idx}>
                  <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                  <text x={padL - 6} y={y + 3.5} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                    {formatAxisFin(val)}
                  </text>
                </g>
              );
            })}
            {periods.map((p, i) => {
              const cx = padL + groupW * (i + 0.5);
              const revH = (p.revenueB / maxRev) * plotH;
              const niH = (Math.max(0, p.netIncomeB) / maxRev) * plotH;
              const fcfH = (Math.max(0, p.freeCashFlowB) / maxRev) * plotH;
              return (
                <g key={p.period} onMouseEnter={() => setHoveredIdx(i)} className="cursor-pointer">
                  <rect
                    x={cx - barW * 1.65}
                    y={padT + plotH - revH}
                    width={barW}
                    height={revH}
                    rx={2}
                    fill="#1e293b"
                    opacity={hoveredIdx === null || hoveredIdx === i ? 1 : 0.45}
                  />
                  <rect
                    x={cx - barW * 0.5}
                    y={padT + plotH - niH}
                    width={barW}
                    height={niH}
                    rx={2}
                    fill="#0284c7"
                    opacity={hoveredIdx === null || hoveredIdx === i ? 1 : 0.45}
                  />
                  <rect
                    x={cx + barW * 0.65}
                    y={padT + plotH - fcfH}
                    width={barW}
                    height={fcfH}
                    rx={2}
                    fill="#16a34a"
                    opacity={hoveredIdx === null || hoveredIdx === i ? 1 : 0.45}
                  />
                  <text
                    x={cx}
                    y={H - 12}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${hoveredIdx === i ? 'fill-slate-900 font-semibold' : 'fill-slate-500'}`}
                  >
                    {p.period}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chart 2: RoCE % & Operating Margin % Trajectory */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span className="font-medium text-slate-800">RoCE % vs Operating Margin % Trajectory</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 bg-amber-600 inline-block" /> RoCE %
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 bg-sky-700 inline-block" /> Op Margin %
              </span>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" onMouseLeave={() => setHoveredIdx(null)}>
            {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
              const y = padT + plotH * (1 - frac);
              const val = maxRoce * frac;
              return (
                <g key={idx}>
                  <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                  <text x={padL - 6} y={y + 3.5} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                    {val.toFixed(0)}%
                  </text>
                </g>
              );
            })}

            {(() => {
              const xAt = (i: number) => padL + groupW * (i + 0.5);
              const yAt = (v: number) => padT + plotH - (v / maxRoce) * plotH;
              const rocePath = periods
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(p.rocePct)}`)
                .join(' ');
              const marginPath = periods
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(p.operatingMarginPct)}`)
                .join(' ');

              return (
                <>
                  <path d={rocePath} fill="none" stroke="#d97706" strokeWidth="2.4" />
                  <path d={marginPath} fill="none" stroke="#0369a1" strokeWidth="2.4" />
                  {periods.map((p, i) => (
                    <g key={p.period} onMouseEnter={() => setHoveredIdx(i)} className="cursor-pointer">
                      <circle cx={xAt(i)} cy={yAt(p.rocePct)} r={hoveredIdx === i ? 5.5 : 4} fill="#d97706" stroke="#fff" strokeWidth="1.5" />
                      <text x={xAt(i)} y={yAt(p.rocePct) - 9} textAnchor="middle" className="fill-amber-800 text-[9.5px] font-mono font-semibold">
                        {p.rocePct.toFixed(1)}%
                      </text>
                      <circle cx={xAt(i)} cy={yAt(p.operatingMarginPct)} r={hoveredIdx === i ? 5.5 : 4} fill="#0369a1" stroke="#fff" strokeWidth="1.5" />
                      <text x={xAt(i)} y={H - 12} textAnchor="middle" className={`text-[10px] font-mono ${hoveredIdx === i ? 'fill-slate-900 font-semibold' : 'fill-slate-500'}`}>
                        {p.period}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* Clean Financial Ledger Table */}
      <div className="mt-5 overflow-x-auto clean-scroll border-t border-slate-100 pt-4">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4 font-medium">Metric</th>
              {periods.map((p) => (
                <th key={p.period} className="py-2 px-3 text-right font-mono font-medium">
                  {p.period}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-slate-800">
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">Revenue ({unit})</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right">{formatFin(p.revenueB)}</td>
              ))}
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">Operating Income ({unit})</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right">{formatFin(p.operatingIncomeB)}</td>
              ))}
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">Net Income ({unit})</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right">{formatFin(p.netIncomeB)}</td>
              ))}
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">Free Cash Flow ({unit})</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right text-emerald-700 font-medium">{formatFin(p.freeCashFlowB)}</td>
              ))}
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">RoCE (%)</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right text-amber-700 font-medium">{p.rocePct.toFixed(1)}%</td>
              ))}
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">Operating Margin (%)</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right">{p.operatingMarginPct.toFixed(1)}%</td>
              ))}
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-2 pr-4 font-sans font-medium text-slate-700">Diluted EPS ({c})</td>
              {periods.map((p) => (
                <td key={p.period} className="py-2 px-3 text-right font-semibold">{c}{p.eps.toFixed(2)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
