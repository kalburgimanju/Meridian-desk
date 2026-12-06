import { GuruStrategy } from '../types/market';

export const TOP_10_GURU_STRATEGIES: GuruStrategy[] = [
  {
    id: 'greenblatt-magic-formula',
    rank: 1,
    name: 'Magic Formula (High RoCE + Yield)',
    guru: 'Joel Greenblatt',
    guruTitle: 'Founder, Gotham Capital',
    philosophy:
      'Ranks businesses by combining high Return on Capital Employed (RoCE) with an attractive earnings yield, capturing superior capital efficiency at reasonable prices.',
    holdingHorizon: '1–3 Years',
    riskProfile: 'Moderate',
    benchmark10MReturn: 29.4,
    sp500Alpha10M: 18.0,
    annualized5Y: 22.8,
    winRate: 78,
    maxDrawdown10M: -8.6,
    avgPe: 21.8,
    avgRoce: 39.4,
    keyMetricFocus: 'RoCE >= 25% & EV/EBITDA <= 18x',
    signatureQuote: 'Buying good businesses at bargain prices outperforms over time.',
    criteria: [
      {
        id: 'roce-25',
        label: 'Return on Capital Employed (RoCE)',
        thresholdText: '>= 25.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.rocePct >= 25,
          actualFormatted: `${s.fundamentals.rocePct.toFixed(1)}%`,
        }),
      },
      {
        id: 'ev-ebitda-22',
        label: 'EV / EBITDA Multiple',
        thresholdText: '<= 22.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.evToEbitda <= 22,
          actualFormatted: `${s.fundamentals.evToEbitda.toFixed(1)}x`,
        }),
      },
      {
        id: 'fcf-yield-3',
        label: 'Free Cash Flow Yield',
        thresholdText: '>= 3.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.fcfYieldPct >= 3.0,
          actualFormatted: `${s.fundamentals.fcfYieldPct.toFixed(2)}%`,
        }),
      },
      {
        id: 'de-1',
        label: 'Debt to Equity',
        thresholdText: '<= 1.00',
        evaluate: (s) => ({
          passed: s.fundamentals.debtToEquity <= 1.0,
          actualFormatted: `${s.fundamentals.debtToEquity.toFixed(2)}`,
        }),
      },
      {
        id: 'op-margin-18',
        label: 'Operating Margin',
        thresholdText: '>= 18.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.operatingMarginPct >= 18,
          actualFormatted: `${s.fundamentals.operatingMarginPct.toFixed(1)}%`,
        }),
      },
    ],
  },
  {
    id: 'buffett-economic-moat',
    rank: 2,
    name: 'Economic Moat & Owner Earnings',
    guru: 'Warren Buffett',
    guruTitle: 'Chairman, Berkshire Hathaway',
    philosophy:
      'Focuses on durable competitive advantages, consistent high ROE/RoCE, conservative leverage, and purchasing below intrinsic DCF value.',
    holdingHorizon: '5+ Years',
    riskProfile: 'Conservative',
    benchmark10MReturn: 24.8,
    sp500Alpha10M: 13.4,
    annualized5Y: 19.6,
    winRate: 83,
    maxDrawdown10M: -6.2,
    avgPe: 23.5,
    avgRoce: 31.2,
    keyMetricFocus: 'ROE >= 18%, Low Debt & Intrinsic Upside',
    signatureQuote: 'Time is the friend of the wonderful company, the enemy of the mediocre.',
    criteria: [
      {
        id: 'roe-18',
        label: 'Return on Equity (ROE)',
        thresholdText: '>= 18.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.roePct >= 18,
          actualFormatted: `${s.fundamentals.roePct.toFixed(1)}%`,
        }),
      },
      {
        id: 'roce-20',
        label: 'Return on Capital Employed (RoCE)',
        thresholdText: '>= 20.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.rocePct >= 20,
          actualFormatted: `${s.fundamentals.rocePct.toFixed(1)}%`,
        }),
      },
      {
        id: 'de-075',
        label: 'Debt to Equity',
        thresholdText: '<= 0.75',
        evaluate: (s) => ({
          passed: s.fundamentals.debtToEquity <= 0.75,
          actualFormatted: `${s.fundamentals.debtToEquity.toFixed(2)}`,
        }),
      },
      {
        id: 'op-margin-20',
        label: 'Operating Margin Durability',
        thresholdText: '>= 20.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.operatingMarginPct >= 20,
          actualFormatted: `${s.fundamentals.operatingMarginPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'mos-5',
        label: 'Margin of Safety to Intrinsic Value',
        thresholdText: '>= 5.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.marginOfSafetyPct >= 5,
          actualFormatted: `${s.fundamentals.marginOfSafetyPct.toFixed(1)}%`,
        }),
      },
    ],
  },
  {
    id: 'oneil-canslim',
    rank: 3,
    name: 'CAN SLIM Earnings & Momentum',
    guru: "William O'Neil",
    guruTitle: "Founder, Investor's Business Daily",
    philosophy:
      'Captures institutional market leaders accelerating quarterly EPS and revenue growth while breaking out with superior 10-month relative strength.',
    holdingHorizon: '3–12 Months',
    riskProfile: 'Growth',
    benchmark10MReturn: 34.2,
    sp500Alpha10M: 22.8,
    annualized5Y: 25.4,
    winRate: 71,
    maxDrawdown10M: -12.4,
    avgPe: 36.2,
    avgRoce: 34.8,
    keyMetricFocus: 'EPS Growth >= 20% & 10M Momentum >= 20%',
    signatureQuote: 'What seems too high and risky to the majority generally goes higher.',
    criteria: [
      {
        id: 'eps-growth-20',
        label: 'Annual EPS Growth (YoY)',
        thresholdText: '>= 20.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.epsGrowthYoYPct >= 20,
          actualFormatted: `${s.fundamentals.epsGrowthYoYPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'rev-growth-15',
        label: 'Revenue Growth (YoY)',
        thresholdText: '>= 15.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.revenueGrowthYoYPct >= 15,
          actualFormatted: `${s.fundamentals.revenueGrowthYoYPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'roe-17',
        label: 'Return on Equity (ROE)',
        thresholdText: '>= 17.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.roePct >= 17,
          actualFormatted: `${s.fundamentals.roePct.toFixed(1)}%`,
        }),
      },
      {
        id: 'ret-10m-20',
        label: '10-Month Price Strength',
        thresholdText: '>= +20.0%',
        evaluate: (s) => ({
          passed: s.return10MPct >= 20,
          actualFormatted: `${s.return10MPct >= 0 ? '+' : ''}${s.return10MPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'rr-2',
        label: 'Risk-Reward Setup (RR)',
        thresholdText: '>= 2.0 : 1',
        evaluate: (s) => ({
          passed: s.entryExit.riskRewardRatio >= 2.0,
          actualFormatted: `${s.entryExit.riskRewardRatio.toFixed(2)} : 1`,
        }),
      },
    ],
  },
  {
    id: 'lynch-garp',
    rank: 4,
    name: 'GARP & PEG Tenbagger Screen',
    guru: 'Peter Lynch',
    guruTitle: 'Former Manager, Fidelity Magellan',
    philosophy:
      'Seeks Growth At a Reasonable Price by comparing P/E multiples directly against earnings growth (PEG <= 1.5) alongside clean balance sheets.',
    holdingHorizon: '2–5 Years',
    riskProfile: 'Growth',
    benchmark10MReturn: 27.6,
    sp500Alpha10M: 16.2,
    annualized5Y: 21.3,
    winRate: 76,
    maxDrawdown10M: -9.8,
    avgPe: 24.1,
    avgRoce: 28.6,
    keyMetricFocus: 'PEG Ratio <= 1.50 & EPS Growth >= 14%',
    signatureQuote: 'Know what you own, and know why you own it.',
    criteria: [
      {
        id: 'peg-15',
        label: 'PEG Ratio (Price/Earnings to Growth)',
        thresholdText: '<= 1.50',
        evaluate: (s) => ({
          passed: s.fundamentals.pegRatio <= 1.5,
          actualFormatted: `${s.fundamentals.pegRatio.toFixed(2)}`,
        }),
      },
      {
        id: 'eps-growth-14',
        label: 'EPS Growth (YoY)',
        thresholdText: '>= 14.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.epsGrowthYoYPct >= 14,
          actualFormatted: `${s.fundamentals.epsGrowthYoYPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'pe-34',
        label: 'Trailing P/E Ratio',
        thresholdText: '<= 34.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.peRatio <= 34,
          actualFormatted: `${s.fundamentals.peRatio.toFixed(1)}x`,
        }),
      },
      {
        id: 'de-085',
        label: 'Debt to Equity',
        thresholdText: '<= 0.85',
        evaluate: (s) => ({
          passed: s.fundamentals.debtToEquity <= 0.85,
          actualFormatted: `${s.fundamentals.debtToEquity.toFixed(2)}`,
        }),
      },
      {
        id: 'roce-18',
        label: 'Return on Capital Employed (RoCE)',
        thresholdText: '>= 18.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.rocePct >= 18,
          actualFormatted: `${s.fundamentals.rocePct.toFixed(1)}%`,
        }),
      },
    ],
  },
  {
    id: 'munger-quality-compounder',
    rank: 5,
    name: 'Quality Compounders at Fair Price',
    guru: 'Charlie Munger',
    guruTitle: 'Vice Chairman, Berkshire Hathaway',
    philosophy:
      'Prioritizes extraordinary capital returns (RoCE >= 25%), wide gross margins, and capital-light reinvestment over deep statistical cheapness.',
    holdingHorizon: '5–10 Years',
    riskProfile: 'Moderate',
    benchmark10MReturn: 25.9,
    sp500Alpha10M: 14.5,
    annualized5Y: 20.9,
    winRate: 81,
    maxDrawdown10M: -7.5,
    avgPe: 28.4,
    avgRoce: 36.1,
    keyMetricFocus: 'RoCE >= 25% & Gross Margin >= 50%',
    signatureQuote: 'A great business at a fair price is superior to a fair business at a great price.',
    criteria: [
      {
        id: 'roce-25-munger',
        label: 'Return on Capital Employed (RoCE)',
        thresholdText: '>= 25.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.rocePct >= 25,
          actualFormatted: `${s.fundamentals.rocePct.toFixed(1)}%`,
        }),
      },
      {
        id: 'gross-margin-50',
        label: 'Gross Margin Pricing Power',
        thresholdText: '>= 50.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.grossMarginPct >= 50,
          actualFormatted: `${s.fundamentals.grossMarginPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'fwd-pe-32',
        label: 'Forward P/E Ratio',
        thresholdText: '<= 32.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.forwardPe <= 32,
          actualFormatted: `${s.fundamentals.forwardPe.toFixed(1)}x`,
        }),
      },
      {
        id: 'fcf-yield-25',
        label: 'Free Cash Flow Yield',
        thresholdText: '>= 2.5%',
        evaluate: (s) => ({
          passed: s.fundamentals.fcfYieldPct >= 2.5,
          actualFormatted: `${s.fundamentals.fcfYieldPct.toFixed(2)}%`,
        }),
      },
      {
        id: 'de-06',
        label: 'Conservative Leverage (D/E)',
        thresholdText: '<= 0.60',
        evaluate: (s) => ({
          passed: s.fundamentals.debtToEquity <= 0.6,
          actualFormatted: `${s.fundamentals.debtToEquity.toFixed(2)}`,
        }),
      },
    ],
  },
  {
    id: 'fisher-scuttlebutt-growth',
    rank: 6,
    name: 'Scuttlebutt Innovation & Margin Expansion',
    guru: 'Philip Fisher',
    guruTitle: 'Founder, Fisher & Co.',
    philosophy:
      'Identifies R&D-driven industry dominators with widening operating margins, high top-line compounding, and disciplined balance sheet liquidity.',
    holdingHorizon: '3–7 Years',
    riskProfile: 'Growth',
    benchmark10MReturn: 31.1,
    sp500Alpha10M: 19.7,
    annualized5Y: 23.7,
    winRate: 74,
    maxDrawdown10M: -11.2,
    avgPe: 32.8,
    avgRoce: 33.4,
    keyMetricFocus: 'Rev Growth >= 12% & Gross Margin >= 55%',
    signatureQuote: 'The stock market is filled with individuals who know the price of everything, but the value of nothing.',
    criteria: [
      {
        id: 'rev-growth-12',
        label: 'Revenue Growth (YoY)',
        thresholdText: '>= 12.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.revenueGrowthYoYPct >= 12,
          actualFormatted: `${s.fundamentals.revenueGrowthYoYPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'gross-margin-55',
        label: 'Gross Margin (Product Moat)',
        thresholdText: '>= 55.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.grossMarginPct >= 55,
          actualFormatted: `${s.fundamentals.grossMarginPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'op-margin-25',
        label: 'Operating Margin',
        thresholdText: '>= 25.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.operatingMarginPct >= 25,
          actualFormatted: `${s.fundamentals.operatingMarginPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'curr-ratio-14',
        label: 'Current Ratio Liquidity',
        thresholdText: '>= 1.40x',
        evaluate: (s) => ({
          passed: s.fundamentals.currentRatio >= 1.4,
          actualFormatted: `${s.fundamentals.currentRatio.toFixed(2)}x`,
        }),
      },
      {
        id: 'roce-22',
        label: 'Return on Capital Employed (RoCE)',
        thresholdText: '>= 22.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.rocePct >= 22,
          actualFormatted: `${s.fundamentals.rocePct.toFixed(1)}%`,
        }),
      },
    ],
  },
  {
    id: 'graham-defensive-value',
    rank: 7,
    name: 'Defensive Value & Margin of Safety',
    guru: 'Benjamin Graham',
    guruTitle: 'Author, The Intelligent Investor',
    philosophy:
      'Insists on low P/E multiples, strong current liquidity, low debt, and an explicit discount to calculated intrinsic value.',
    holdingHorizon: '2–4 Years',
    riskProfile: 'Conservative',
    benchmark10MReturn: 18.2,
    sp500Alpha10M: 6.8,
    annualized5Y: 14.9,
    winRate: 80,
    maxDrawdown10M: -5.1,
    avgPe: 15.6,
    avgRoce: 19.8,
    keyMetricFocus: 'P/E <= 22x, Current Ratio >= 1.5x & MoS >= 10%',
    signatureQuote: 'Margin of safety is always dependent on the price paid.',
    criteria: [
      {
        id: 'pe-22',
        label: 'Trailing P/E Ratio',
        thresholdText: '<= 22.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.peRatio <= 22,
          actualFormatted: `${s.fundamentals.peRatio.toFixed(1)}x`,
        }),
      },
      {
        id: 'curr-ratio-15',
        label: 'Current Ratio',
        thresholdText: '>= 1.50x',
        evaluate: (s) => ({
          passed: s.fundamentals.currentRatio >= 1.5,
          actualFormatted: `${s.fundamentals.currentRatio.toFixed(2)}x`,
        }),
      },
      {
        id: 'mos-10',
        label: 'Margin of Safety',
        thresholdText: '>= 10.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.marginOfSafetyPct >= 10,
          actualFormatted: `${s.fundamentals.marginOfSafetyPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'fcf-yield-4',
        label: 'Free Cash Flow Yield',
        thresholdText: '>= 4.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.fcfYieldPct >= 4.0,
          actualFormatted: `${s.fundamentals.fcfYieldPct.toFixed(2)}%`,
        }),
      },
      {
        id: 'de-09',
        label: 'Debt to Equity',
        thresholdText: '<= 0.90',
        evaluate: (s) => ({
          passed: s.fundamentals.debtToEquity <= 0.9,
          actualFormatted: `${s.fundamentals.debtToEquity.toFixed(2)}`,
        }),
      },
    ],
  },
  {
    id: 'klarman-asymmetric-catalyst',
    rank: 8,
    name: 'Asymmetric Risk-Reward & FCF Cushion',
    guru: 'Seth Klarman',
    guruTitle: 'CEO, The Baupost Group',
    philosophy:
      'Minimizes downside first by demanding >= 2.2:1 Risk-Reward asymmetry, strong FCF generation, and tangible valuation support.',
    holdingHorizon: '1–3 Years',
    riskProfile: 'Opportunistic',
    benchmark10MReturn: 21.7,
    sp500Alpha10M: 10.3,
    annualized5Y: 17.4,
    winRate: 79,
    maxDrawdown10M: -4.9,
    avgPe: 19.2,
    avgRoce: 24.5,
    keyMetricFocus: 'RR >= 2.2 : 1, MoS >= 12% & FCF Yield >= 3.5%',
    signatureQuote: 'Risk is not volatility; risk is the permanent impairment of capital.',
    criteria: [
      {
        id: 'rr-22',
        label: 'Risk-Reward Ratio (RR)',
        thresholdText: '>= 2.20 : 1',
        evaluate: (s) => ({
          passed: s.entryExit.riskRewardRatio >= 2.2,
          actualFormatted: `${s.entryExit.riskRewardRatio.toFixed(2)} : 1`,
        }),
      },
      {
        id: 'mos-12',
        label: 'Intrinsic Value Discount (MoS)',
        thresholdText: '>= 12.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.marginOfSafetyPct >= 12,
          actualFormatted: `${s.fundamentals.marginOfSafetyPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'fcf-yield-35',
        label: 'Free Cash Flow Yield',
        thresholdText: '>= 3.5%',
        evaluate: (s) => ({
          passed: s.fundamentals.fcfYieldPct >= 3.5,
          actualFormatted: `${s.fundamentals.fcfYieldPct.toFixed(2)}%`,
        }),
      },
      {
        id: 'ev-ebitda-18',
        label: 'EV / EBITDA Multiple',
        thresholdText: '<= 18.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.evToEbitda <= 18,
          actualFormatted: `${s.fundamentals.evToEbitda.toFixed(1)}x`,
        }),
      },
      {
        id: 'beta-125',
        label: 'Controlled Volatility (Beta)',
        thresholdText: '<= 1.25',
        evaluate: (s) => ({
          passed: s.fundamentals.beta <= 1.25,
          actualFormatted: `${s.fundamentals.beta.toFixed(2)}`,
        }),
      },
    ],
  },
  {
    id: 'marks-second-level-cycle',
    rank: 9,
    name: 'Second-Level Contrarian Cycle',
    guru: 'Howard Marks',
    guruTitle: 'Co-Chairman, Oaktree Capital',
    philosophy:
      'Exploits market cycle dislocations where high-quality businesses trade below historical multiples despite resilient cash flows and low beta.',
    holdingHorizon: '1–4 Years',
    riskProfile: 'Opportunistic',
    benchmark10MReturn: 19.5,
    sp500Alpha10M: 8.1,
    annualized5Y: 16.2,
    winRate: 77,
    maxDrawdown10M: -5.8,
    avgPe: 17.8,
    avgRoce: 22.1,
    keyMetricFocus: 'Forward P/E <= 20x, Beta <= 1.15 & FCF >= 4%',
    signatureQuote: 'You cannot do the same things others do and expect to outperform.',
    criteria: [
      {
        id: 'fwd-pe-20',
        label: 'Forward P/E Multiple',
        thresholdText: '<= 20.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.forwardPe <= 20,
          actualFormatted: `${s.fundamentals.forwardPe.toFixed(1)}x`,
        }),
      },
      {
        id: 'beta-115',
        label: 'Beta Stability',
        thresholdText: '<= 1.15',
        evaluate: (s) => ({
          passed: s.fundamentals.beta <= 1.15,
          actualFormatted: `${s.fundamentals.beta.toFixed(2)}`,
        }),
      },
      {
        id: 'fcf-yield-4-marks',
        label: 'Free Cash Flow Yield',
        thresholdText: '>= 4.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.fcfYieldPct >= 4.0,
          actualFormatted: `${s.fundamentals.fcfYieldPct.toFixed(2)}%`,
        }),
      },
      {
        id: 'div-or-buyback',
        label: 'Operating Margin Buffer',
        thresholdText: '>= 18.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.operatingMarginPct >= 18,
          actualFormatted: `${s.fundamentals.operatingMarginPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'mos-8',
        label: 'Margin of Safety',
        thresholdText: '>= 8.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.marginOfSafetyPct >= 8,
          actualFormatted: `${s.fundamentals.marginOfSafetyPct.toFixed(1)}%`,
        }),
      },
    ],
  },
  {
    id: 'templeton-global-bargain',
    rank: 10,
    name: 'Global Secular Bargain & Yield',
    guru: 'John Templeton',
    guruTitle: 'Founder, Templeton Growth Fund',
    philosophy:
      'Seeks secular international leaders and overlooked franchises trading at low forward P/E-to-growth ratios with durable dividend or cash returns.',
    holdingHorizon: '3–5 Years',
    riskProfile: 'Moderate',
    benchmark10MReturn: 23.1,
    sp500Alpha10M: 11.7,
    annualized5Y: 18.1,
    winRate: 75,
    maxDrawdown10M: -7.1,
    avgPe: 20.4,
    avgRoce: 26.8,
    keyMetricFocus: 'Fwd P/E <= 24x, PEG <= 1.4 & RoCE >= 20%',
    signatureQuote: 'Bull markets are born on pessimism, grow on skepticism, mature on optimism.',
    criteria: [
      {
        id: 'fwd-pe-24',
        label: 'Forward P/E Multiple',
        thresholdText: '<= 24.0x',
        evaluate: (s) => ({
          passed: s.fundamentals.forwardPe <= 24,
          actualFormatted: `${s.fundamentals.forwardPe.toFixed(1)}x`,
        }),
      },
      {
        id: 'peg-14',
        label: 'PEG Ratio',
        thresholdText: '<= 1.40',
        evaluate: (s) => ({
          passed: s.fundamentals.pegRatio <= 1.4,
          actualFormatted: `${s.fundamentals.pegRatio.toFixed(2)}`,
        }),
      },
      {
        id: 'roce-20-temp',
        label: 'Return on Capital Employed (RoCE)',
        thresholdText: '>= 20.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.rocePct >= 20,
          actualFormatted: `${s.fundamentals.rocePct.toFixed(1)}%`,
        }),
      },
      {
        id: 'rev-growth-8',
        label: 'Revenue Growth (YoY)',
        thresholdText: '>= 8.0%',
        evaluate: (s) => ({
          passed: s.fundamentals.revenueGrowthYoYPct >= 8,
          actualFormatted: `${s.fundamentals.revenueGrowthYoYPct.toFixed(1)}%`,
        }),
      },
      {
        id: 'rr-18',
        label: 'Risk-Reward Setup (RR)',
        thresholdText: '>= 1.80 : 1',
        evaluate: (s) => ({
          passed: s.entryExit.riskRewardRatio >= 1.8,
          actualFormatted: `${s.entryExit.riskRewardRatio.toFixed(2)} : 1`,
        }),
      },
    ],
  },
];
