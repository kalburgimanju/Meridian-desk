import {
  BullishBearishAssessment,
  GuruStrategy,
  MarketSentimentStance,
  StockRecord,
  StrategyEvaluationResult,
  StrategySatisfactionStatus,
  TodayTradeAction,
} from '../types/market';

export function evaluateStockForStrategy(stock: StockRecord, strategy: GuruStrategy): StrategyEvaluationResult {
  const ruleBreakdown = strategy.criteria.map((c) => {
    const res = c.evaluate(stock);
    return {
      criterionId: c.id,
      label: c.label,
      thresholdText: c.thresholdText,
      actualFormatted: res.actualFormatted,
      passed: res.passed,
    };
  });

  const passedCount = ruleBreakdown.filter((r) => r.passed).length;
  const totalCount = ruleBreakdown.length;
  const passRatio = totalCount > 0 ? passedCount / totalCount : 0;

  let status: StrategySatisfactionStatus = 'Not Met';
  if (passedCount >= totalCount - 1 && passRatio >= 0.8) {
    status = 'Satisfied';
  } else if (passedCount >= 3) {
    status = 'Partial';
  }

  return {
    strategy,
    passedCount,
    totalCount,
    passRatio,
    status,
    ruleBreakdown,
  };
}

export function evaluateStockAcrossAllStrategies(
  stock: StockRecord,
  strategies: GuruStrategy[]
): StrategyEvaluationResult[] {
  return strategies
    .map((strategy) => evaluateStockForStrategy(stock, strategy))
    .sort((a, b) => {
      if (b.passedCount !== a.passedCount) return b.passedCount - a.passedCount;
      return a.strategy.rank - b.strategy.rank;
    });
}

export function getStocksForStrategy(
  strategy: GuruStrategy,
  stocks: StockRecord[]
): Array<{ stock: StockRecord; evaluation: StrategyEvaluationResult }> {
  return stocks
    .map((stock) => ({
      stock,
      evaluation: evaluateStockForStrategy(stock, strategy),
    }))
    .sort((a, b) => {
      if (b.evaluation.passedCount !== a.evaluation.passedCount) {
        return b.evaluation.passedCount - a.evaluation.passedCount;
      }
      return b.stock.return10MPct - a.stock.return10MPct;
    });
}

export function calculateRiskReward(entry: number, stopLoss: number, targetExit: number): number {
  const risk = entry - stopLoss;
  const reward = targetExit - entry;
  if (risk <= 0 || reward <= 0) return 0;
  return Number((reward / risk).toFixed(2));
}

export function assessBullishBearishAndBuyToday(
  stock: StockRecord,
  strategies: GuruStrategy[]
): BullishBearishAssessment {
  const evals = evaluateStockAcrossAllStrategies(stock, strategies);
  const satisfiedCount = evals.filter((e) => e.status === 'Satisfied').length;
  const latestPoint = stock.monthlyHistory[stock.monthlyHistory.length - 1];
  const aboveMa50 = latestPoint ? stock.price >= latestPoint.ma50 : true;
  const alpha10M = stock.return10MPct - stock.benchmarkReturn10MPct;
  const rr = stock.entryExit.riskRewardRatio;
  const mos = stock.fundamentals.marginOfSafetyPct;

  const entryLow = stock.entryExit.optimalEntryLow;
  const entryHigh = stock.entryExit.optimalEntryHigh;
  const inEntryZone = stock.price >= entryLow && stock.price <= entryHigh;
  const distanceToEntryPct =
    stock.price <= entryHigh
      ? ((stock.price - entryHigh) / entryHigh) * 100
      : ((stock.price - entryHigh) / entryHigh) * 100;

  // Factor 1: Guru Strategy Alignment (0 - 25 pts)
  const guruPts = Math.min(25, Math.round((satisfiedCount / 6) * 25));
  const guruSignal: 'Bullish' | 'Neutral' | 'Bearish' =
    satisfiedCount >= 4 ? 'Bullish' : satisfiedCount >= 2 ? 'Neutral' : 'Bearish';

  // Factor 2: Risk-Reward Setup (0 - 20 pts)
  const rrPts = rr >= 2.2 ? 20 : rr >= 1.9 ? 16 : rr >= 1.5 ? 10 : 4;
  const rrSignal: 'Bullish' | 'Neutral' | 'Bearish' =
    rr >= 2.0 ? 'Bullish' : rr >= 1.5 ? 'Neutral' : 'Bearish';

  // Factor 3: Entry Zone Proximity Today (0 - 20 pts)
  let entryPts = 6;
  let entrySignal: 'Bullish' | 'Neutral' | 'Bearish' = 'Neutral';
  let entryDetail = `${distanceToEntryPct.toFixed(1)}% above optimal entry`;
  if (inEntryZone) {
    entryPts = 20;
    entrySignal = 'Bullish';
    entryDetail = `Trading inside optimal entry zone (${stock.currencySymbol}${entryLow}–${stock.currencySymbol}${entryHigh})`;
  } else if (distanceToEntryPct > 0 && distanceToEntryPct <= 2.5) {
    entryPts = 16;
    entrySignal = 'Bullish';
    entryDetail = `Only +${distanceToEntryPct.toFixed(1)}% above buy zone`;
  } else if (distanceToEntryPct < 0 && distanceToEntryPct >= -4) {
    entryPts = 14;
    entrySignal = 'Neutral';
    entryDetail = `${Math.abs(distanceToEntryPct).toFixed(1)}% below upper buy zone near support`;
  } else if (distanceToEntryPct > 5.0) {
    entryPts = 5;
    entrySignal = 'Bearish';
    entryDetail = `Extended +${distanceToEntryPct.toFixed(1)}% above buy zone`;
  }

  // Factor 4: 10M Momentum & 50D Trend (0 - 20 pts)
  let trendPts = 10;
  if (aboveMa50 && alpha10M >= 5) trendPts = 20;
  else if (aboveMa50 && alpha10M >= 0) trendPts = 15;
  else if (!aboveMa50 && alpha10M < -4) trendPts = 4;
  else if (!aboveMa50) trendPts = 7;

  const trendSignal: 'Bullish' | 'Neutral' | 'Bearish' =
    trendPts >= 15 ? 'Bullish' : trendPts >= 10 ? 'Neutral' : 'Bearish';

  // Factor 5: Intrinsic Value Margin of Safety & RoCE (0 - 15 pts)
  let valPts = 8;
  if (mos >= 10 && stock.fundamentals.rocePct >= 22) valPts = 15;
  else if (mos >= 5 && stock.fundamentals.rocePct >= 18) valPts = 12;
  else if (mos < 0) valPts = 3;

  const valSignal: 'Bullish' | 'Neutral' | 'Bearish' =
    valPts >= 12 ? 'Bullish' : valPts >= 7 ? 'Neutral' : 'Bearish';

  const bullishScore = Math.max(5, Math.min(98, guruPts + rrPts + entryPts + trendPts + valPts));
  const bearishScore = 100 - bullishScore;

  let stance: MarketSentimentStance = 'Neutral';
  if (bullishScore >= 78) stance = 'Strong Bullish';
  else if (bullishScore >= 62) stance = 'Bullish';
  else if (bullishScore < 45) stance = 'Bearish';

  let buyTodayAction: TodayTradeAction = 'Hold / Wait';
  let canBuyToday = false;
  let actionSummary = '';

  if (bullishScore >= 70 && rr >= 2.0 && (inEntryZone || distanceToEntryPct <= 2.5) && distanceToEntryPct >= -3.5) {
    buyTodayAction = 'Buy Today';
    canBuyToday = true;
    actionSummary = `Buyable today near ${stock.currencySymbol}${stock.price.toFixed(2)}: ${satisfiedCount}/10 guru strategies satisfied with ${rr.toFixed(2)}:1 Risk-Reward.`;
  } else if (bullishScore >= 60 && rr >= 1.8) {
    buyTodayAction = 'Accumulate on Dip';
    canBuyToday = false;
    actionSummary = `Bullish structure (${bullishScore}/100), wait for pullback into ${stock.currencySymbol}${entryLow}–${stock.currencySymbol}${entryHigh} for optimal ${rr.toFixed(2)}:1 RR.`;
  } else if (bullishScore < 45 || mos < -3 || rr < 1.35) {
    buyTodayAction = 'Avoid / Trim';
    canBuyToday = false;
    actionSummary = `Bearish risk-reward skew (${bullishScore}/100 Bullish · ${bearishScore}/100 Bearish). Valuation extended or trend weak; trim or wait for base.`;
  } else {
    buyTodayAction = 'Hold / Wait';
    canBuyToday = false;
    actionSummary = `Mixed setup (${bullishScore}/100). Hold existing positions with stop at ${stock.currencySymbol}${stock.entryExit.stopLoss.toFixed(0)} and wait for clearer entry trigger.`;
  }

  return {
    bullishScore,
    bearishScore,
    stance,
    buyTodayAction,
    canBuyToday,
    distanceToEntryPct,
    actionSummary,
    factors: [
      {
        label: 'Guru Strategy Fit',
        points: guruPts,
        maxPoints: 25,
        signal: guruSignal,
        detail: `${satisfiedCount} of 10 guru models satisfied`,
      },
      {
        label: 'Risk-Reward Asymmetry (RR)',
        points: rrPts,
        maxPoints: 20,
        signal: rrSignal,
        detail: `${rr.toFixed(2)} : 1 target-to-stop ratio`,
      },
      {
        label: 'Entry Zone Timing Today',
        points: entryPts,
        maxPoints: 20,
        signal: entrySignal,
        detail: entryDetail,
      },
      {
        label: `10M Trend vs ${stock.benchmarkName}`,
        points: trendPts,
        maxPoints: 20,
        signal: trendSignal,
        detail: `${alpha10M >= 0 ? '+' : ''}${alpha10M.toFixed(1)}% alpha · ${aboveMa50 ? 'Above' : 'Below'} 50D MA`,
      },
      {
        label: 'Valuation & RoCE Cushion',
        points: valPts,
        maxPoints: 15,
        signal: valSignal,
        detail: `MoS ${mos >= 0 ? '+' : ''}${mos.toFixed(1)}% · RoCE ${stock.fundamentals.rocePct.toFixed(1)}%`,
      },
    ],
  };
}

