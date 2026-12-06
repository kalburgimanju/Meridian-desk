import React, { useMemo, useRef, useState } from 'react';
import { Bookmark, Download, LayoutDashboard, Menu, Search, SlidersHorizontal, X } from 'lucide-react';
import { TOP_10_GURU_STRATEGIES } from './data/guruStrategies';
import { STOCKS_DATASET } from './data/stocksDataset';
import { MarketRegion } from './types/market';
import { assessBullishBearishAndBuyToday, evaluateStockAcrossAllStrategies } from './utils/strategyEvaluator';
import { TodaySignalsBoard } from './components/TodaySignalsBoard';
import { Top10StrategiesSection } from './components/Top10StrategiesSection';
import { StockFundamentalsGrid } from './components/StockFundamentalsGrid';
import { StockSignalBreakdown } from './components/StockSignalBreakdown';
import { EntryExitChart10M } from './components/EntryExitChart10M';
import { StockStrategyMatrix } from './components/StockStrategyMatrix';
import { FinancialAnalysisCharts } from './components/FinancialAnalysisCharts';
import { CompanyAndPredictions } from './components/CompanyAndPredictions';
import { SimilarStocksComparison } from './components/SimilarStocksComparison';
import { StockScreenerView } from './components/StockScreenerView';

type ActiveView = 'dashboard' | 'screener';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [marketFilter, setMarketFilter] = useState<'ALL' | MarketRegion>('ALL');
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>(TOP_10_GURU_STRATEGIES[0].id);
  const [selectedTicker, setSelectedTicker] = useState<string>('TCS.NS');
  const [sidebarSearch, setSidebarSearch] = useState<string>('');
  const [watchlist, setWatchlist] = useState<string[]>(['TCS.NS', 'ICICIBANK.NS', 'NVDA', 'GOOGL']);
  const [onlyWatchlist, setOnlyWatchlist] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const stockDeepDiveRef = useRef<HTMLDivElement | null>(null);

  const selectedStock = useMemo(
    () => STOCKS_DATASET.find((s) => s.ticker === selectedTicker) || STOCKS_DATASET[0],
    [selectedTicker]
  );

  const selectedStockEvals = useMemo(
    () => evaluateStockAcrossAllStrategies(selectedStock, TOP_10_GURU_STRATEGIES),
    [selectedStock]
  );

  const satisfiedCount = useMemo(
    () => selectedStockEvals.filter((e) => e.status === 'Satisfied').length,
    [selectedStockEvals]
  );

  const sidebarStocks = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    return STOCKS_DATASET.filter((s) => {
      if (marketFilter !== 'ALL' && s.market !== marketFilter) return false;
      if (onlyWatchlist && !watchlist.includes(s.ticker)) return false;
      if (!q) return true;
      return (
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.company.sector.toLowerCase().includes(q)
      );
    });
  }, [marketFilter, sidebarSearch, onlyWatchlist, watchlist]);

  const handleMarketChange = (nextMarket: 'ALL' | MarketRegion) => {
    setMarketFilter(nextMarket);
    if (nextMarket !== 'ALL' && selectedStock.market !== nextMarket) {
      const firstMatch = STOCKS_DATASET.find((s) => s.market === nextMarket);
      if (firstMatch) setSelectedTicker(firstMatch.ticker);
    }
  };

  const handleSelectStock = (ticker: string, scrollToAnalysis = false) => {
    setSelectedTicker(ticker);
    setActiveView('dashboard');
    setMobileMenuOpen(false);
    if (scrollToAnalysis && stockDeepDiveRef.current) {
      setTimeout(() => {
        stockDeepDiveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const toggleWatchlist = (ticker: string) => {
    setWatchlist((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'Ticker',
      'Market',
      'Exchange',
      'Company',
      'Sector',
      'Currency',
      'Price',
      '10M_Return_%',
      'PE_Ratio',
      'Forward_PE',
      'RoCE_%',
      'Risk_Reward_RR',
      'Bullish_Score',
      'Bearish_Score',
      'Today_Action',
      'DCF_Intrinsic_Value',
      'Margin_of_Safety_%',
      'Optimal_Entry_Zone',
      'Stop_Loss',
      'Target_Exit_1',
      'Guru_Strategies_Satisfied',
    ];
    const rows = STOCKS_DATASET.map((s) => {
      const sat = evaluateStockAcrossAllStrategies(s, TOP_10_GURU_STRATEGIES).filter(
        (e) => e.status === 'Satisfied'
      ).length;
      const sig = assessBullishBearishAndBuyToday(s, TOP_10_GURU_STRATEGIES);
      return [
        s.ticker,
        s.market,
        s.company.exchange,
        `"${s.name}"`,
        `"${s.company.sector}"`,
        s.currencySymbol,
        s.price.toFixed(2),
        s.return10MPct.toFixed(1),
        s.fundamentals.peRatio.toFixed(1),
        s.fundamentals.forwardPe.toFixed(1),
        s.fundamentals.rocePct.toFixed(1),
        s.entryExit.riskRewardRatio.toFixed(2),
        sig.bullishScore,
        sig.bearishScore,
        `"${sig.buyTodayAction}"`,
        s.fundamentals.intrinsicValue.toFixed(2),
        s.fundamentals.marginOfSafetyPct.toFixed(1),
        `${s.entryExit.optimalEntryLow}-${s.entryExit.optimalEntryHigh}`,
        s.entryExit.stopLoss.toFixed(2),
        s.entryExit.targetExit1.toFixed(2),
        `${sat}/10`,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `meridian-desk-india-us-report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isWatchlisted = watchlist.includes(selectedStock.ticker);

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
          Meridian Desk
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Workspace Views */}
      <div className="p-3 space-y-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            setActiveView('dashboard');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
            activeView === 'dashboard'
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Strategic Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('screener');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
            activeView === 'screener'
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          <span>Multi-Factor Screener</span>
        </button>
      </div>

      {/* Market Scope Switcher */}
      <div className="px-3 pt-3 pb-2 border-b border-slate-200">
        <div className="text-[11px] font-medium text-slate-500 px-1 mb-1.5">Market Universe</div>
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-md">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'IN', label: 'India' },
              { id: 'US', label: 'US' },
            ] as Array<{ id: 'ALL' | MarketRegion; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleMarketChange(m.id)}
              className={`py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                marketFilter === m.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Equity Universe Quick-Jump */}
      <div className="p-3 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-semibold text-slate-700">Tracked Equities</span>
          <button
            type="button"
            onClick={() => setOnlyWatchlist((v) => !v)}
            className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors ${
              onlyWatchlist
                ? 'bg-sky-100 text-sky-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {onlyWatchlist ? `Watchlist (${watchlist.length})` : 'All'}
          </button>
        </div>

        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Find TCS.NS, NVDA..."
            aria-label="Filter tracked equities"
            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
          />
        </div>

        <div className="flex-1 overflow-y-auto clean-scroll space-y-0.5 pr-0.5">
          {sidebarStocks.map((s) => {
            const isSelected = s.ticker === selectedStock.ticker && activeView === 'dashboard';
            const sig = assessBullishBearishAndBuyToday(s, TOP_10_GURU_STRATEGIES);
            return (
              <button
                key={s.ticker}
                type="button"
                onClick={() => handleSelectStock(s.ticker, true)}
                className={`w-full text-left px-2.5 py-2 rounded-md transition-colors flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-sky-50 text-sky-950 ring-1 ring-inset ring-sky-200'
                    : 'hover:bg-slate-100/80 text-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-bold truncate">{s.ticker}</span>
                    {watchlist.includes(s.ticker) && (
                      <Bookmark className="w-3 h-3 text-sky-600 fill-sky-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{s.name}</div>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <div className="text-xs font-medium text-slate-900">
                    {s.currencySymbol}{s.price.toFixed(0)}
                  </div>
                  <div
                    className={`text-[10.5px] font-semibold ${
                      sig.canBuyToday
                        ? 'text-emerald-700'
                        : sig.bullishScore < 45
                        ? 'text-rose-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {sig.canBuyToday ? `Buy · ${sig.bullishScore}` : `Score ${sig.bullishScore}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on Left, Single Primary CTA on Right */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 truncate">
              <span className="font-semibold text-slate-900 whitespace-nowrap">Equity Research</span>
              <span aria-hidden="true">/</span>
              <span className="whitespace-nowrap">
                {marketFilter === 'IN' ? 'India (NSE)' : marketFilter === 'US' ? 'US Markets' : 'India & US'}
              </span>
              {activeView === 'dashboard' && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="font-mono font-semibold text-sky-800 whitespace-nowrap">
                    {selectedStock.ticker}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </header>

        {/* Main Scroll Workspace */}
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          {activeView === 'screener' ? (
            <StockScreenerView
              stocks={STOCKS_DATASET}
              strategies={TOP_10_GURU_STRATEGIES}
              marketFilter={marketFilter}
              selectedTicker={selectedStock.ticker}
              onChangeMarketFilter={handleMarketChange}
              onSelectStockAndOpen={(ticker) => handleSelectStock(ticker, true)}
            />
          ) : (
            <>
              {/* Workspace Market Filter Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  Market Scope:{' '}
                  <strong className="text-slate-900">
                    {marketFilter === 'IN'
                      ? 'Indian Stock Market (NSE)'
                      : marketFilter === 'US'
                      ? 'US Equities (NYSE / NASDAQ)'
                      : 'Global Coverage — India (NSE) & US Markets'}
                  </strong>
                </div>
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-md">
                  {(
                    [
                      { id: 'ALL', label: `All Markets (${STOCKS_DATASET.length})` },
                      { id: 'IN', label: `India NSE (${STOCKS_DATASET.filter((s) => s.market === 'IN').length})` },
                      { id: 'US', label: `US Markets (${STOCKS_DATASET.filter((s) => s.market === 'US').length})` },
                    ] as Array<{ id: 'ALL' | MarketRegion; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleMarketChange(m.id)}
                      className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                        marketFilter === m.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. Today's Bullish / Bearish Score & Buy Today Board */}
              <TodaySignalsBoard
                stocks={STOCKS_DATASET}
                strategies={TOP_10_GURU_STRATEGIES}
                marketFilter={marketFilter}
                selectedTicker={selectedStock.ticker}
                onSelectStock={(ticker) => handleSelectStock(ticker, true)}
              />

              {/* 2. Top 10 Guru Strategies & Strategy Stock Performance */}
              <Top10StrategiesSection
                strategies={TOP_10_GURU_STRATEGIES}
                stocks={STOCKS_DATASET}
                marketFilter={marketFilter}
                selectedStrategyId={selectedStrategyId}
                selectedTicker={selectedStock.ticker}
                onSelectStrategy={(id) => setSelectedStrategyId(id)}
                onSelectStock={(ticker) => handleSelectStock(ticker, true)}
              />

              {/* Divider */}
              <hr className="border-slate-200" />

              {/* 3. Selected Stock Deep-Dive Header */}
              <section ref={stockDeepDiveRef} aria-labelledby="stock-analysis-heading" className="space-y-5 scroll-mt-16">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{selectedStock.company.exchange}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedStock.company.sector}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedStock.company.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700">
                        Satisfies {satisfiedCount} of 10 Guru Strategies
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <h2 id="stock-analysis-heading" className="text-2xl font-bold text-slate-900">
                        {selectedStock.name}{' '}
                        <span className="font-mono text-slate-500 font-semibold">
                          ({selectedStock.ticker})
                        </span>
                      </h2>
                      <div className="flex items-baseline gap-2 font-mono tabular-nums">
                        <span className="text-2xl font-bold text-slate-900">
                          {selectedStock.currencySymbol}{selectedStock.price.toFixed(selectedStock.market === 'IN' ? 0 : 2)}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            selectedStock.dayChangePct >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {selectedStock.dayChangePct >= 0 ? '+' : ''}
                          {selectedStock.dayChangePct.toFixed(2)}% today
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stock Switcher & Watchlist Action */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedStock.ticker}
                      onChange={(e) => handleSelectStock(e.target.value, false)}
                      aria-label="Switch active stock"
                      className="px-3 py-2 text-xs font-mono font-semibold bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600"
                    >
                      {STOCKS_DATASET.map((s) => (
                        <option key={s.ticker} value={s.ticker}>
                          [{s.market}] {s.ticker} — {s.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(selectedStock.ticker)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        isWatchlisted
                          ? 'bg-sky-50 border-sky-300 text-sky-900'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${isWatchlisted ? 'fill-sky-700 text-sky-700' : ''}`}
                      />
                      {isWatchlisted ? 'Watchlisted' : 'Add to Watchlist'}
                    </button>
                  </div>
                </div>

                {/* 4. Bullish vs Bearish Score & Can-Buy-Today Breakdown */}
                <StockSignalBreakdown stock={selectedStock} strategies={TOP_10_GURU_STRATEGIES} />

                {/* 5. Key Fundamentals (P/E, RoCE, RR, 10M Perf, Intrinsic DCF) + Detailed Ratios */}
                <StockFundamentalsGrid stock={selectedStock} />

                {/* 6. 10-Month Performance & Interactive Entry / Exit Chart */}
                <EntryExitChart10M stock={selectedStock} />

                {/* 7. Cross-Strategy Evaluation Matrix (Which Strategies It Satisfies & Why) */}
                <StockStrategyMatrix
                  stock={selectedStock}
                  strategies={TOP_10_GURU_STRATEGIES}
                  onSelectStrategy={(strategyId) => {
                    setSelectedStrategyId(strategyId);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />

                {/* 8. Multi-Period Financial Analysis Charts & Ledger */}
                <FinancialAnalysisCharts stock={selectedStock} />

                {/* 9. Company Details & 12-Month Quantitative Predictions */}
                <CompanyAndPredictions stock={selectedStock} />

                {/* 10. Similar Stocks & Side-by-Side Comparison (P/E, RoCE, RR, Bullish Score) */}
                <SimilarStocksComparison
                  stock={selectedStock}
                  allStocks={STOCKS_DATASET}
                  strategies={TOP_10_GURU_STRATEGIES}
                  onSelectStock={(ticker) => handleSelectStock(ticker, true)}
                />
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
