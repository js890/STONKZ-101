export function calculateBankBalance({
  inheritanceDollars,
  stolenDollars,
  theftRecorded,
  rewardRecorded,
  vipInvestedDollars = 0,
  quantRewardDollars = 0,
}: {
  inheritanceDollars: number;
  stolenDollars: number;
  theftRecorded: boolean;
  rewardRecorded: boolean;
  vipInvestedDollars?: number;
  quantRewardDollars?: number;
}): number {
  const toCents = (dollars: number) => Math.round(dollars * 100);
  const theftCents = theftRecorded ? toCents(stolenDollars) : 0;
  const rewardCents =
    theftRecorded && rewardRecorded ? toCents(stolenDollars) * 2 : 0;
  const vipInvestedCents = toCents(vipInvestedDollars);
  const quantCents = toCents(quantRewardDollars);

  return (
    (toCents(inheritanceDollars) -
      theftCents +
      rewardCents -
      vipInvestedCents +
      quantCents) /
    100
  );
}

export type MontyHallSimulationResult = {
  trials: number;
  stayWins: number;
  switchWins: number;
  stayWinPct: number;
  switchWinPct: number;
};

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateMontyHallBatch(
  trials: number,
  seed = 101,
): MontyHallSimulationResult {
  const safeTrials = Math.max(1, Math.floor(trials));
  const random = mulberry32(seed);
  let stayWins = 0;
  let switchWins = 0;

  for (let index = 0; index < safeTrials; index += 1) {
    const prizeDoor = Math.floor(random() * 3);
    const initialPick = Math.floor(random() * 3);
    if (initialPick === prizeDoor) {
      stayWins += 1;
    } else {
      switchWins += 1;
    }
  }

  return {
    trials: safeTrials,
    stayWins,
    switchWins,
    stayWinPct: Math.round((stayWins / safeTrials) * 1000) / 10,
    switchWinPct: Math.round((switchWins / safeTrials) * 1000) / 10,
  };
}

export type VipAssetId =
  | "apex_tech"
  | "staple_co"
  | "mkt_index"
  | "gov_bond"
  | "moontoast";

export type EconomicScenarioId = "boom" | "downturn" | "rate_hike";

export type VipAssetDefinition = {
  id: VipAssetId;
  ticker: string;
  name: string;
  assetClass: "Stock" | "Index ETF" | "Bond" | "Crypto";
  sector: string;
  riskLabel: "Low" | "Moderate" | "High" | "Extreme";
  expectedReturnPct: number;
  volatilityPct: number;
  policyNote: string;
  scenarioReturnsPct: Record<EconomicScenarioId, number>;
};

export const VIP_BUDGET_DOLLARS = 100_000;
export const VIP_ALLOCATION_STEP_DOLLARS = 10_000;

export const VIP_ASSETS: readonly VipAssetDefinition[] = [
  {
    id: "apex_tech",
    ticker: "APEX",
    name: "Apex Micro-Widgets Corp",
    assetClass: "Stock",
    sector: "Cyclical Tech",
    riskLabel: "High",
    expectedReturnPct: 12,
    volatilityPct: 26,
    policyNote: "Booms on cheap credit; stumbles when rates or recessions bite.",
    scenarioReturnsPct: { boom: 28, downturn: -24, rate_hike: -14 },
  },
  {
    id: "staple_co",
    ticker: "SOAP",
    name: "Boring Bread & Soap Co.",
    assetClass: "Stock",
    sector: "Consumer Staples",
    riskLabel: "Moderate",
    expectedReturnPct: 7,
    volatilityPct: 11,
    policyNote: "People still buy toothpaste and toast during recessions.",
    scenarioReturnsPct: { boom: 9, downturn: 2, rate_hike: 1 },
  },
  {
    id: "mkt_index",
    ticker: "MKT500",
    name: "Total Market 500 ETF",
    assetClass: "Index ETF",
    sector: "Broad Equities",
    riskLabel: "Moderate",
    expectedReturnPct: 9,
    volatilityPct: 15,
    policyNote: "Spreads risk across 500 companies; softens single-firm blowups.",
    scenarioReturnsPct: { boom: 18, downturn: -11, rate_hike: -5 },
  },
  {
    id: "gov_bond",
    ticker: "GOV5Y",
    name: "Treasury 5-Year Note",
    assetClass: "Bond",
    sector: "Government Debt",
    riskLabel: "Low",
    expectedReturnPct: 4.5,
    volatilityPct: 5,
    policyNote: "Steady interest payments; prices dip if central banks hike rates.",
    scenarioReturnsPct: { boom: 3, downturn: 6, rate_hike: -4 },
  },
  {
    id: "moontoast",
    ticker: "TOAST",
    name: "MoonToast Coin",
    assetClass: "Crypto",
    sector: "Speculative Token",
    riskLabel: "Extreme",
    expectedReturnPct: 8,
    volatilityPct: 65,
    policyNote: "No cash flows, huge swings, allergic to regulatory crackdowns.",
    scenarioReturnsPct: { boom: 75, downturn: -62, rate_hike: -40 },
  },
] as const;

export type VipPortfolioAllocations = Record<VipAssetId, number>;

export type DiversificationTier =
  | "well-diversified"
  | "moderate"
  | "concentrated"
  | "yolo";

export type VipPortfolioEvaluation = {
  totalAllocatedDollars: number;
  remainingDollars: number;
  isComplete: boolean;
  weights: Record<VipAssetId, number>;
  classBreakdownPct: {
    stocks: number;
    index: number;
    bonds: number;
    crypto: number;
  };
  expectedReturnPct: number;
  estimatedVolatilityPct: number;
  diversificationScore: number;
  tier: DiversificationTier;
  scenarioResults: Record<
    EconomicScenarioId,
    {
      returnPct: number;
      pnlDollars: number;
      endingDollars: number;
    }
  >;
};

export const INITIAL_VIP_ALLOCATIONS: VipPortfolioAllocations = {
  apex_tech: 0,
  staple_co: 0,
  mkt_index: 0,
  gov_bond: 0,
  moontoast: 0,
};

export function evaluateVipPortfolio(
  allocations: VipPortfolioAllocations,
  budgetDollars = VIP_BUDGET_DOLLARS,
): VipPortfolioEvaluation {
  const totalAllocatedDollars = VIP_ASSETS.reduce(
    (sum, asset) => sum + Math.max(0, allocations[asset.id] ?? 0),
    0,
  );
  const remainingDollars = budgetDollars - totalAllocatedDollars;
  const divisor = totalAllocatedDollars > 0 ? totalAllocatedDollars : 1;

  const weights = {
    apex_tech: (allocations.apex_tech ?? 0) / divisor,
    staple_co: (allocations.staple_co ?? 0) / divisor,
    mkt_index: (allocations.mkt_index ?? 0) / divisor,
    gov_bond: (allocations.gov_bond ?? 0) / divisor,
    moontoast: (allocations.moontoast ?? 0) / divisor,
  };

  const classBreakdownPct = {
    stocks: Math.round((weights.apex_tech + weights.staple_co) * 100),
    index: Math.round(weights.mkt_index * 100),
    bonds: Math.round(weights.gov_bond * 100),
    crypto: Math.round(weights.moontoast * 100),
  };

  const expectedReturnPct =
    totalAllocatedDollars === 0
      ? 0
      : Math.round(
          VIP_ASSETS.reduce(
            (sum, asset) =>
              sum + weights[asset.id] * asset.expectedReturnPct,
            0,
          ) * 10,
        ) / 10;

  // Approximate cross-asset covariance benefit: bonds & defensive stocks dampen cyclical/crypto swings.
  const weightedVol = VIP_ASSETS.reduce(
    (sum, asset) => sum + weights[asset.id] * asset.volatilityPct,
    0,
  );
  const activeClasses = [
    weights.apex_tech + weights.staple_co > 0,
    weights.mkt_index > 0,
    weights.gov_bond > 0,
    weights.moontoast > 0,
  ].filter(Boolean).length;
  const diversificationDampener =
    activeClasses >= 3 ? 0.78 : activeClasses === 2 ? 0.88 : 1;
  const estimatedVolatilityPct =
    totalAllocatedDollars === 0
      ? 0
      : Math.round(weightedVol * diversificationDampener * 10) / 10;

  const herfindahl = VIP_ASSETS.reduce(
    (sum, asset) => sum + weights[asset.id] ** 2,
    0,
  );
  const spreadScore = totalAllocatedDollars === 0 ? 0 : (1 - herfindahl) * 85;
  const bondBonus = weights.gov_bond >= 0.15 && weights.gov_bond <= 0.6 ? 15 : weights.gov_bond > 0 ? 8 : 0;
  const indexBonus = weights.mkt_index >= 0.2 ? 12 : weights.mkt_index > 0 ? 6 : 0;
  const cryptoPenalty = weights.moontoast > 0.2 ? (weights.moontoast - 0.2) * 75 : 0;
  const rawScore = Math.round(
    Math.max(0, Math.min(100, spreadScore + bondBonus + indexBonus - cryptoPenalty)),
  );

  const tier: DiversificationTier =
    weights.moontoast >= 0.5
      ? "yolo"
      : rawScore >= 72 && activeClasses >= 3
        ? "well-diversified"
        : rawScore >= 45
          ? "moderate"
          : "concentrated";

  const computeScenario = (scenario: EconomicScenarioId) => {
    if (totalAllocatedDollars === 0) {
      return { returnPct: 0, pnlDollars: 0, endingDollars: 0 };
    }
    const returnPct =
      Math.round(
        VIP_ASSETS.reduce(
          (sum, asset) =>
            sum + weights[asset.id] * asset.scenarioReturnsPct[scenario],
          0,
        ) * 10,
      ) / 10;
    const pnlDollars = Math.round(
      VIP_ASSETS.reduce(
        (sum, asset) =>
          sum +
          (allocations[asset.id] ?? 0) *
            (asset.scenarioReturnsPct[scenario] / 100),
        0,
      ),
    );
    return {
      returnPct,
      pnlDollars,
      endingDollars: totalAllocatedDollars + pnlDollars,
    };
  };

  return {
    totalAllocatedDollars,
    remainingDollars,
    isComplete: totalAllocatedDollars === budgetDollars,
    weights,
    classBreakdownPct,
    expectedReturnPct,
    estimatedVolatilityPct,
    diversificationScore: rawScore,
    tier,
    scenarioResults: {
      boom: computeScenario("boom"),
      downturn: computeScenario("downturn"),
      rate_hike: computeScenario("rate_hike"),
    },
  };
}

export type QuantContractId =
  | "rain_hackerville"
  | "server_uptime"
  | "printer_jam";

export type QuantContract = {
  id: QuantContractId;
  title: string;
  modelProbability: number;
  priceCents: number;
  payoutCents: number;
  feeCents: number;
};

export const QUANT_CONTRACTS: readonly QuantContract[] = [
  {
    id: "rain_hackerville",
    title: "Rain in Hackerville Tomorrow",
    modelProbability: 0.5,
    priceCents: 45,
    payoutCents: 100,
    feeCents: 8,
  },
  {
    id: "server_uptime",
    title: "OSn't Cloud Uptime > 99%",
    modelProbability: 0.7,
    priceCents: 58,
    payoutCents: 100,
    feeCents: 3,
  },
  {
    id: "printer_jam",
    title: "Uncle's Printer Works First Try",
    modelProbability: 0.3,
    priceCents: 33,
    payoutCents: 100,
    feeCents: 2,
  },
] as const;

export function calculateContractEv(contract: {
  modelProbability: number;
  priceCents: number;
  payoutCents: number;
  feeCents: number;
}): {
  fairValueCents: number;
  grossEvCents: number;
  netEvCents: number;
} {
  const fairValueCents = Math.round(
    contract.modelProbability * contract.payoutCents,
  );
  const grossEvCents = fairValueCents - contract.priceCents;
  const netEvCents = grossEvCents - contract.feeCents;
  return { fairValueCents, grossEvCents, netEvCents };
}

export type QuantBotId = "bot_alpha" | "bot_beta" | "bot_gamma";

export type QuantBotSpec = {
  id: QuantBotId;
  name: string;
  tagline: string;
  winReturnPct: number;
  lossReturnPct: number;
};

export const QUANT_BOTS: readonly QuantBotSpec[] = [
  {
    id: "bot_alpha",
    name: "YOLO-9000",
    tagline: "50% chance +60% / 50% chance -50%",
    winReturnPct: 60,
    lossReturnPct: -50,
  },
  {
    id: "bot_beta",
    name: "Steady-Quant",
    tagline: "50% chance +12% / 50% chance -4%",
    winReturnPct: 12,
    lossReturnPct: -4,
  },
  {
    id: "bot_gamma",
    name: "Flat-Line",
    tagline: "50% chance +1% / 50% chance -1%",
    winReturnPct: 1,
    lossReturnPct: -1,
  },
] as const;

const BOT_SIMULATION_PATTERN = [
  true,
  false,
  true,
  true,
  false,
  false,
  true,
  false,
  true,
  false,
] as const;

export function simulateAlgoCompounding(
  bot: QuantBotSpec,
  startDollars = 1_000,
): {
  arithmeticMeanPct: number;
  geometricMeanPct: number;
  curve: number[];
  endingDollars: number;
  totalReturnPct: number;
} {
  const winFactor = 1 + bot.winReturnPct / 100;
  const lossFactor = 1 + bot.lossReturnPct / 100;
  const arithmeticMeanPct =
    Math.round(((bot.winReturnPct + bot.lossReturnPct) / 2) * 100) / 100;
  const geometricMeanPct =
    Math.round((Math.sqrt(winFactor * lossFactor) - 1) * 10000) / 100;

  let currentCents = Math.round(startDollars * 100);
  const curve = [startDollars];
  for (const isWin of BOT_SIMULATION_PATTERN) {
    currentCents = Math.round(
      currentCents * (isWin ? winFactor : lossFactor),
    );
    curve.push(Math.round(currentCents) / 100);
  }
  const endingDollars = curve[curve.length - 1];
  const totalReturnPct =
    Math.round(((endingDollars - startDollars) / startDollars) * 1000) / 10;

  return {
    arithmeticMeanPct,
    geometricMeanPct,
    curve,
    endingDollars,
    totalReturnPct,
  };
}

export type KellyChoiceId =
  | "kelly_10"
  | "kelly_20"
  | "kelly_50"
  | "kelly_100";

export function calculateKellyFraction(
  winProbability: number,
  netOdds = 1,
): number {
  const lossProbability = 1 - winProbability;
  const raw = (netOdds * winProbability - lossProbability) / netOdds;
  return Math.max(0, Math.round(raw * 1000) / 1000);
}

// 12 wins, 8 losses (60% win rate); loss appears at trade 3 so 100% sizing ruins cleanly.
const KELLY_SIMULATION_OUTCOMES = [
  true,
  true,
  false,
  true,
  false,
  true,
  true,
  false,
  true,
  true,
  false,
  true,
  false,
  true,
  true,
  false,
  true,
  false,
  true,
  false,
] as const;

export function simulateKellyTrajectory(
  betFraction: number,
  startDollars = 1_000,
): {
  curve: number[];
  endingDollars: number;
  peakDollars: number;
  maxDrawdownPct: number;
  ruined: boolean;
} {
  const clampedFraction = Math.max(0, Math.min(1, betFraction));
  let currentCents = Math.round(startDollars * 100);
  let peakCents = currentCents;
  let maxDrawdown = 0;
  const curve = [startDollars];

  for (const isWin of KELLY_SIMULATION_OUTCOMES) {
    const multiplier = isWin ? 1 + clampedFraction : 1 - clampedFraction;
    currentCents = Math.round(currentCents * multiplier);
    if (currentCents > peakCents) {
      peakCents = currentCents;
    }
    if (peakCents > 0) {
      const drawdown = (peakCents - currentCents) / peakCents;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }
    curve.push(Math.round(currentCents) / 100);
  }

  return {
    curve,
    endingDollars: curve[curve.length - 1],
    peakDollars: Math.round(peakCents) / 100,
    maxDrawdownPct: Math.round(maxDrawdown * 1000) / 10,
    ruined: currentCents <= 0,
  };
}

export type Level3Answers = {
  contractId: QuantContractId;
  botId: QuantBotId;
  kellyId: KellyChoiceId;
};

export function calculateQuantBountyDollars(answers: Partial<Level3Answers>): {
  module1Dollars: number;
  module2Dollars: number;
  module3Dollars: number;
  totalDollars: number;
} {
  const module1Dollars =
    answers.contractId === undefined
      ? 0
      : answers.contractId === "server_uptime"
        ? 250
        : 0;
  const module2Dollars =
    answers.botId === undefined
      ? 0
      : answers.botId === "bot_beta"
        ? 350
        : answers.botId === "bot_alpha"
          ? -100
          : 0;
  const module3Dollars =
    answers.kellyId === undefined
      ? 0
      : answers.kellyId === "kelly_20"
        ? 400
        : answers.kellyId === "kelly_10"
          ? 300
          : answers.kellyId === "kelly_50"
            ? -150
            : -300;

  return {
    module1Dollars,
    module2Dollars,
    module3Dollars,
    totalDollars: module1Dollars + module2Dollars + module3Dollars,
  };
}
