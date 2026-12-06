import React, { useMemo, useState, useEffect } from 'react';
import { RotateCcw, TrendingUp, TrendingDown } from 'lucide-react';
import { StockRecord } from '../types/market';
import { calculateRiskReward } from '../utils/strategyEvaluator';

interface EntryExitChart10MProps {
  stock: StockRecord;
}

export const EntryExitChart10M: React.FC<EntryExitChart10MProps> = ({ stock }) => {
  const [showMA, setShowMA] = useState(true);
  const [showSP500, setShowSP500] = useState(true);
  const [showLevels, setShowLevels] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const [plannedEntry, setPlannedEntry] = useState<number>(stock.entryExit.optimalEntryHigh);
  const [plannedStop, setPlannedStop] = useState<number>(stock.entryExit.stopLoss);
  const [plannedTarget, setPlannedTarget] = useState<number>(stock.entryExit.targetExit1);

  useEffect(() => {
    setPlannedEntry(stock.entryExit.optimalEntryHigh);
    setPlannedStop(stock.entryExit.stopLoss);
    setPlannedTarget(stock.entryExit.targetExit1);
    setHoverIdx(null);
  }, [stock]);

  const liveRR = useMemo(
    () => calculateRiskReward(plannedEntry, plannedStop, plannedTarget),
    [plannedEntry, plannedStop, plannedTarget]
  );

  const riskPct = plannedEntry > 0 ? ((plannedEntry - plannedStop) / plannedEntry) * 100 : 0;
  const rewardPct = plannedEntry > 0 ? ((plannedTarget - plannedEntry) / plannedEntry) * 100 : 0;
  const breakEvenWinRate = liveRR > 0 ? (1 / (1 + liveRR)) * 100 : 0;

  const series = stock.monthlyHistory;

  const chartGeom = useMemo(() => {
    const W = 860;
    const H = 370;
    const padL = 56;
    const padR = 78;
    const padT = 26;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allPrices: number[] = [];
    series.forEach((pt) => {
      allPrices.push(pt.high, pt.low, pt.close);
      if (showMA) allPrices.push(pt.ma20, pt.ma50);
      if (showSP500) allPrices.push(pt.sp500Normalized);
    });
    if (showLevels) {
      allPrices.push(plannedStop, plannedTarget, stock.entryExit.optimalEntryLow, plannedEntry);
    }

    const rawMin = Math.min(...allPrices);
    const rawMax = Math.max(...allPrices);
    const padRange = (rawMax - rawMin) * 0.1 || 10;
    const minY = Math.max(0, rawMin - padRange);
    const maxY = rawMax + padRange;

    const xAt = (i: number) => padL + (i / Math.max(1, series.length - 1)) * plotW;
    const yAt = (val: number) => padT + ((maxY - val) / (maxY - minY)) * plotH;

    const yTicks = Array.from({ length: 5 }, (_, idx) => {
      const v = minY + ((maxY - minY) * idx) / 4;
      return { value: v, y: yAt(v) };
    });

    const pricePath = series
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(pt.close).toFixed(1)}`)
      .join(' ');

    const areaPath = `${pricePath} L ${xAt(series.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const ma50Path = series
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(pt.ma50).toFixed(1)}`)
      .join(' ');

    const spPath = series
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(pt.sp500Normalized).toFixed(1)}`)
      .join(' ');

    const maxVol = Math.max(...series.map((s) => s.volumeM));

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      minY,
      maxY,
      xAt,
      yAt,
      yTicks,
      pricePath,
      areaPath,
      ma50Path,
      spPath,
      maxVol,
    };
  }, [series, showMA, showSP500, showLevels, plannedStop, plannedTarget, plannedEntry, stock.entryExit.optimalEntryLow]);

  const activePoint = hoverIdx !== null ? series[hoverIdx] : series[series.length - 1];
  const alpha10M = stock.return10MPct - stock.benchmarkReturn10MPct;
  const c = stock.currencySymbol;

  const resetLevels = () => {
    setPlannedEntry(stock.entryExit.optimalEntryHigh);
    setPlannedStop(stock.entryExit.stopLoss);
    setPlannedTarget(stock.entryExit.targetExit1);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Last 10 Months Performance & Trade Blueprint</span>
            <span aria-hidden="true">·</span>
            <span>Feb 2026 – Dec 2026</span>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-4">
            <h3 className="text-lg font-semibold text-slate-900">
              {stock.ticker} 10-Month Price & Entry / Exit Signals
            </h3>
            <div className="flex items-center gap-3 text-sm font-mono tabular-nums">
              <span className={stock.return10MPct >= 0 ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                10M: {stock.return10MPct >= 0 ? '+' : ''}
                {stock.return10MPct.toFixed(1)}%
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-600">
                {stock.benchmarkName}: +{stock.benchmarkReturn10MPct.toFixed(1)}%
              </span>
              <span className="text-slate-300">|</span>
              <span className={alpha10M >= 0 ? 'text-sky-700 font-medium' : 'text-amber-700 font-medium'}>
                Alpha: {alpha10M >= 0 ? '+' : ''}
                {alpha10M.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Toggle Controls */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-md">
          <button
            type="button"
            onClick={() => setShowLevels((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              showLevels ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Entry / Exit Levels
          </button>
          <button
            type="button"
            onClick={() => setShowMA((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              showMA ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            50D Moving Avg
          </button>
          <button
            type="button"
            onClick={() => setShowSP500((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              showSP500 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {stock.benchmarkName} Overlay
          </button>
        </div>
      </div>

      {/* Live Hover Readout Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-xs bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
          <span className="font-semibold text-slate-900">{activePoint.label}</span>
          <span className="text-slate-600">
            O <strong className="text-slate-900">{c}{activePoint.open.toFixed(2)}</strong>
          </span>
          <span className="text-slate-600">
            H <strong className="text-slate-900">{c}{activePoint.high.toFixed(2)}</strong>
          </span>
          <span className="text-slate-600">
            L <strong className="text-slate-900">{c}{activePoint.low.toFixed(2)}</strong>
          </span>
          <span className="text-slate-600">
            C <strong className="text-slate-900">{c}{activePoint.close.toFixed(2)}</strong>
          </span>
          <span className="text-slate-600">
            50D MA <strong className="text-amber-700">{c}{activePoint.ma50.toFixed(2)}</strong>
          </span>
          <span className="text-slate-600">
            Vol <strong className="text-slate-900">{activePoint.volumeM.toFixed(1)}M</strong>
          </span>
        </div>
        {activePoint.signal ? (
          <div className="text-xs font-medium text-slate-800">
            <span
              className={
                activePoint.signal.type === 'EXIT'
                  ? 'text-rose-700 font-semibold'
                  : 'text-emerald-700 font-semibold'
              }
            >
              {activePoint.signal.type} Signal:
            </span>{' '}
            {activePoint.signal.note}
          </div>
        ) : (
          <div className="text-slate-500">Hover chart points to inspect monthly OHLC &amp; signal triggers</div>
        )}
      </div>

      {/* SVG Chart Canvas */}
      <div className="mt-3 relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
          className="w-full h-auto min-w-[640px] select-none"
          role="img"
          aria-label={`${stock.ticker} 10-month price chart with entry and exit levels`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={`areaGrad-${stock.ticker}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {chartGeom.yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={chartGeom.padL}
                x2={chartGeom.W - chartGeom.padR}
                y1={tick.y}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={chartGeom.padL - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {c}{tick.value.toFixed(0)}
              </text>
            </g>
          ))}

          {/* Volume Bars at bottom */}
          {series.map((pt, i) => {
            const barH = (pt.volumeM / chartGeom.maxVol) * 34;
            const x = chartGeom.xAt(i) - 9;
            const y = chartGeom.padT + chartGeom.plotH - barH;
            const isUp = i === 0 ? true : pt.close >= series[i - 1].close;
            return (
              <rect
                key={pt.date}
                x={x}
                y={y}
                width={18}
                height={barH}
                rx={2}
                fill={isUp ? '#bbf7d0' : '#fecdd3'}
                opacity={0.7}
              />
            );
          })}

          {/* Shaded Optimal Entry Zone & Target/Stop Lines */}
          {showLevels && (
            <g>
              {/* Entry Zone Band */}
              {(() => {
                const yTop = chartGeom.yAt(Math.max(plannedEntry, stock.entryExit.optimalEntryLow));
                const yBot = chartGeom.yAt(Math.min(plannedEntry, stock.entryExit.optimalEntryLow));
                const bandH = Math.max(6, Math.abs(yBot - yTop));
                return (
                  <>
                    <rect
                      x={chartGeom.padL}
                      y={yTop}
                      width={chartGeom.plotW}
                      height={bandH}
                      fill="#16a34a"
                      fillOpacity={0.09}
                    />
                    <line
                      x1={chartGeom.padL}
                      x2={chartGeom.W - chartGeom.padR}
                      y1={chartGeom.yAt(plannedEntry)}
                      y2={chartGeom.yAt(plannedEntry)}
                      stroke="#16a34a"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                    <g transform={`translate(${chartGeom.W - chartGeom.padR + 6}, ${chartGeom.yAt(plannedEntry)})`}>
                      <rect x={0} y={-9} width={70} height={18} rx={3} fill="#15803d" />
                      <text x={35} y={3.5} textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
                        IN {c}{plannedEntry.toFixed(0)}
                      </text>
                    </g>
                  </>
                );
              })()}

              {/* Target Exit Line */}
              <line
                x1={chartGeom.padL}
                x2={chartGeom.W - chartGeom.padR}
                y1={chartGeom.yAt(plannedTarget)}
                y2={chartGeom.yAt(plannedTarget)}
                stroke="#0369a1"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <g transform={`translate(${chartGeom.W - chartGeom.padR + 6}, ${chartGeom.yAt(plannedTarget)})`}>
                <rect x={0} y={-9} width={70} height={18} rx={3} fill="#0369a1" />
                <text x={35} y={3.5} textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
                  TP {c}{plannedTarget.toFixed(0)}
                </text>
              </g>

              {/* Stop Loss Line */}
              <line
                x1={chartGeom.padL}
                x2={chartGeom.W - chartGeom.padR}
                y1={chartGeom.yAt(plannedStop)}
                y2={chartGeom.yAt(plannedStop)}
                stroke="#dc2626"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <g transform={`translate(${chartGeom.W - chartGeom.padR + 6}, ${chartGeom.yAt(plannedStop)})`}>
                <rect x={0} y={-9} width={70} height={18} rx={3} fill="#dc2626" />
                <text x={35} y={3.5} textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
                  SL {c}{plannedStop.toFixed(0)}
                </text>
              </g>
            </g>
          )}

          {/* S&P 500 Benchmark Overlay */}
          {showSP500 && (
            <path
              d={chartGeom.spPath}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeDasharray="3 3"
            />
          )}

          {/* 50-Day Moving Average */}
          {showMA && (
            <path d={chartGeom.ma50Path} fill="none" stroke="#d97706" strokeWidth="1.75" />
          )}

          {/* Area + Price Line */}
          <path d={chartGeom.areaPath} fill={`url(#areaGrad-${stock.ticker})`} />
          <path d={chartGeom.pricePath} fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />

          {/* Historical Entry & Exit Signal Markers */}
          {series.map((pt, i) => {
            const cx = chartGeom.xAt(i);
            const cy = chartGeom.yAt(pt.close);
            if (!pt.signal) {
              return (
                <circle
                  key={pt.date}
                  cx={cx}
                  cy={cy}
                  r={hoverIdx === i ? 5 : 3}
                  fill={hoverIdx === i ? '#0369a1' : '#0f172a'}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
              );
            }
            const isExit = pt.signal.type === 'EXIT';
            const fill = isExit ? '#dc2626' : '#16a34a';
            return (
              <g key={pt.date} transform={`translate(${cx}, ${cy})`}>
                <circle r={6.5} fill={fill} stroke="#ffffff" strokeWidth={2} />
                <text
                  y={isExit ? -13 : 17}
                  textAnchor="middle"
                  className="text-[9.5px] font-mono font-bold"
                  fill={fill}
                >
                  {pt.signal.type}
                </text>
              </g>
            );
          })}

          {/* Hover Vertical Line */}
          {hoverIdx !== null && (
            <line
              x1={chartGeom.xAt(hoverIdx)}
              x2={chartGeom.xAt(hoverIdx)}
              y1={chartGeom.padT}
              y2={chartGeom.padT + chartGeom.plotH}
              stroke="#64748b"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* X-Axis Labels */}
          {series.map((pt, i) => (
            <text
              key={pt.date}
              x={chartGeom.xAt(i)}
              y={chartGeom.H - 14}
              textAnchor="middle"
              className={`text-[10px] font-mono ${hoverIdx === i ? 'fill-slate-900 font-semibold' : 'fill-slate-500'}`}
            >
              {pt.label}
            </text>
          ))}

          {/* Invisible Interactive Hover Columns */}
          {series.map((pt, i) => {
            const colW = chartGeom.plotW / series.length;
            return (
              <rect
                key={`hit-${pt.date}`}
                x={chartGeom.xAt(i) - colW / 2}
                y={chartGeom.padT}
                width={colW}
                height={chartGeom.plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-1 flex flex-wrap items-center gap-5 text-xs text-slate-600 pb-4 border-b border-slate-100">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-0.5 bg-slate-900 inline-block" /> {stock.ticker} Close
        </span>
        {showMA && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-amber-600 inline-block" /> 50D Moving Avg
          </span>
        )}
        {showSP500 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" /> {stock.benchmarkName} Rebased
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> Entry / Add Signal
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" /> Trim / Exit Signal
        </span>
      </div>

      {/* Interactive Entry / Stop / Target Exit Planner & RR Calculator */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Planned Entry Price ({c})
            </label>
            <input
              type="number"
              step={stock.market === 'IN' ? '5' : '0.5'}
              value={plannedEntry}
              onChange={(e) => setPlannedEntry(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
            />
            <span className="mt-1 block text-[11px] text-slate-500 font-mono tabular-nums">
              Model Zone: {c}{stock.entryExit.optimalEntryLow.toFixed(0)}–{c}{stock.entryExit.optimalEntryHigh.toFixed(0)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Stop-Loss Exit ({c})
            </label>
            <input
              type="number"
              step={stock.market === 'IN' ? '5' : '0.5'}
              value={plannedStop}
              onChange={(e) => setPlannedStop(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-600 focus:bg-white"
            />
            <span className="mt-1 block text-[11px] text-rose-700 font-mono tabular-nums">
              Risk: -{riskPct.toFixed(1)}% ({c}{Math.max(0, plannedEntry - plannedStop).toFixed(2)}/sh)
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Target Exit Price ({c})
            </label>
            <input
              type="number"
              step={stock.market === 'IN' ? '5' : '0.5'}
              value={plannedTarget}
              onChange={(e) => setPlannedTarget(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
            />
            <span className="mt-1 block text-[11px] text-emerald-700 font-mono tabular-nums">
              Reward: +{rewardPct.toFixed(1)}% (Exit 2: {c}{stock.entryExit.targetExit2.toFixed(0)})
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-md p-3.5">
          <div>
            <div className="text-xs text-slate-500">Live Risk-Reward (RR)</div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span
                className={`text-xl font-bold font-mono tabular-nums ${
                  liveRR >= 2 ? 'text-emerald-700' : liveRR >= 1.5 ? 'text-sky-700' : 'text-amber-700'
                }`}
              >
                {liveRR > 0 ? `${liveRR.toFixed(2)} : 1` : 'Invalid'}
              </span>
              <span className="text-xs text-slate-600 inline-flex items-center gap-1">
                {liveRR >= 2 ? (
                  <>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Favorable Setup
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3.5 h-3.5 text-amber-600" /> Tight Margin
                  </>
                )}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
              Min Win Rate: {breakEvenWinRate > 0 ? `${breakEvenWinRate.toFixed(1)}%` : '—'} · Support {c}{stock.entryExit.supportLevel.toFixed(0)} · Res {c}{stock.entryExit.resistanceLevel.toFixed(0)}
            </div>
          </div>

          <button
            type="button"
            onClick={resetLevels}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Model
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-600 leading-relaxed">
        <strong className="text-slate-800">Technical &amp; Execution Readout:</strong> {stock.entryExit.technicalSetup}
      </p>
    </div>
  );
};
