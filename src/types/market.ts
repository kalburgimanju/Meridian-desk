export type StrategySatisfactionStatus = 'Satisfied' | 'Partial' | 'Not Met';

export interface StrategyCriterion {
  id: string;
  label: string;
  thresholdText: string;
  evaluate: (stock: StockRecord) => {
    passed: boolean;
    actualFormatted: string;
  };
}

export interface GuruStrategy {
  id: string;
  rank: number;
  name: string;
  guru: string;
  guruTitle: string;
  philosophy: string;
  holdingHorizon: string;
  riskProfile: 'Conservative' | 'Moderate' | 'Growth' | 'Opportunistic';
  benchmark10MReturn: number; // % return over last 10 months
  sp500Alpha10M: number; // % alpha over S&P 500
  annualized5Y: number; // % CAGR
  winRate: number; // % of holdings positive over 10M
  maxDrawdown10M: number; // %
  avgPe: number;
  avgRoce: number;
  keyMetricFocus: string;
  signatureQuote: string;
  criteria: StrategyCriterion[];
}

export interface MonthlyPricePoint {
  date: string; // e.g., "2026-03"
  label: string; // e.g., "Mar 26"
  open: number;
  high: number;
  low: number;
  close: number;
  ma20: number;
  ma50: number;
  sp500Normalized: number; // Rebased to stock's starting price for visual benchmark comparison
  volumeM: number; // Millions
  signal?: {
    type: 'ENTRY' | 'EXIT' | 'ADD';
    note: string;
  };
}

export interface FinancialPeriod {
  period: string; // e.g., "FY22", "FY23", "FY24", "FY25", "TTM 26"
  revenueB: number;
  operatingIncomeB: number;
  netIncomeB: number;
  freeCashFlowB: number;
  rocePct: number;
  operatingMarginPct: number;
  eps: number;
}

export interface PredictionScenario {
  label: 'Bear Case' | 'Base Case' | 'Bull Case';
  targetPrice: number;
  impliedReturnPct: number;
  assumedPe: number;
  epsForecast: number;
  probabilityPct: number;
  thesis: string;
}

export interface EntryExitPlan {
  optimalEntryLow: number;
  optimalEntryHigh: number;
  currentPrice: number;
  stopLoss: number;
  targetExit1: number;
  targetExit2: number;
  riskRewardRatio: number; // RR
  positionBias: 'Accumulate' | 'Hold / Wait Pullback' | 'Take Partial Profit' | 'Breakout Watch';
  technicalSetup: string;
  supportLevel: number;
  resistanceLevel: number;
}

export type MarketRegion = 'US' | 'IN';

export interface StockFundamentals {
  marketCapDisplay: string;
  peRatio: number;
  forwardPe: number;
  pegRatio: number;
  rocePct: number;
  roePct: number;
  debtToEquity: number;
  fcfYieldPct: number;
  operatingMarginPct: number;
  grossMarginPct: number;
  revenueGrowthYoYPct: number;
  epsGrowthYoYPct: number;
  dividendYieldPct: number;
  evToEbitda: number;
  currentRatio: number;
  beta: number;
  intrinsicValue: number; // DCF / Blended Fair Value
  marginOfSafetyPct: number;
}

export interface CompanyDetails {
  ceo: string;
  headquarters: string;
  founded: number;
  employees: string;
  exchange: string;
  sector: string;
  industry: string;
  businessSummary: string;
  economicMoat: string;
  catalysts: string[];
  keyRisks: string[];
}

export interface StockRecord {
  ticker: string;
  name: string;
  market: MarketRegion;
  currencySymbol: '$' | '₹';
  financialUnit: '$B' | '₹ Cr';
  benchmarkName: 'S&P 500' | 'NIFTY 50';
  price: number;
  dayChangePct: number;
  return10MPct: number;
  benchmarkReturn10MPct: number;
  week52Low: number;
  week52High: number;
  fundamentals: StockFundamentals;
  company: CompanyDetails;
  entryExit: EntryExitPlan;
  monthlyHistory: MonthlyPricePoint[];
  financials: FinancialPeriod[];
  predictions: {
    horizonMonths: number;
    consensusRating: 'Strong Buy' | 'Buy' | 'Hold';
    analystCount: number;
    meanTarget: number;
    dcfFairValue: number;
    scenarios: PredictionScenario[];
  };
  similarTickers: string[];
}

export interface StrategyEvaluationResult {
  strategy: GuruStrategy;
  passedCount: number;
  totalCount: number;
  passRatio: number;
  status: StrategySatisfactionStatus;
  ruleBreakdown: Array<{
    criterionId: string;
    label: string;
    thresholdText: string;
    actualFormatted: string;
    passed: boolean;
  }>;
}

export type MarketSentimentStance = 'Strong Bullish' | 'Bullish' | 'Neutral' | 'Bearish';
export type TodayTradeAction = 'Buy Today' | 'Accumulate on Dip' | 'Hold / Wait' | 'Avoid / Trim';

export interface BullishBearishAssessment {
  bullishScore: number; // 0 to 100
  bearishScore: number; // 100 - bullishScore
  stance: MarketSentimentStance;
  buyTodayAction: TodayTradeAction;
  canBuyToday: boolean;
  distanceToEntryPct: number;
  actionSummary: string;
  factors: Array<{
    label: string;
    points: number;
    maxPoints: number;
    signal: 'Bullish' | 'Neutral' | 'Bearish';
    detail: string;
  }>;
}
