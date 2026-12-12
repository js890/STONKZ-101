import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateBankBalance,
  calculateContractEv,
  calculateKellyFraction,
  calculateQuantBountyDollars,
  evaluateVipPortfolio,
  INITIAL_VIP_ALLOCATIONS,
  QUANT_BOTS,
  QUANT_CONTRACTS,
  simulateAlgoCompounding,
  simulateKellyTrajectory,
  simulateMontyHallBatch,
  VIP_BUDGET_DOLLARS,
} from "./finance.ts";

test("calculateBankBalance tracks inheritance, theft, level 1 reward, VIP investment, and quant bounty", () => {
  assert.equal(
    calculateBankBalance({
      inheritanceDollars: 1_000_000,
      stolenDollars: 100,
      theftRecorded: false,
      rewardRecorded: false,
    }),
    1_000_000,
  );
  assert.equal(
    calculateBankBalance({
      inheritanceDollars: 1_000_000,
      stolenDollars: 100,
      theftRecorded: true,
      rewardRecorded: true,
      vipInvestedDollars: 100_000,
      quantRewardDollars: 1_000,
    }),
    901_100,
  );
  assert.equal(
    calculateBankBalance({
      inheritanceDollars: 1_000_000,
      stolenDollars: 100,
      theftRecorded: true,
      rewardRecorded: false,
      vipInvestedDollars: 100_000,
      quantRewardDollars: -400,
    }),
    899_500,
  );
});

test("simulateMontyHallBatch demonstrates ~2/3 switch advantage deterministically", () => {
  const result = simulateMontyHallBatch(1_000, 101);
  assert.equal(result.stayWins + result.switchWins, 1_000);
  assert.ok(result.switchWinPct > 60 && result.switchWinPct < 72);
  assert.deepEqual(result, simulateMontyHallBatch(1_000, 101));
});

test("evaluateVipPortfolio rewards balanced diversification over all-crypto YOLO", () => {
  const balanced = evaluateVipPortfolio({
    apex_tech: 20_000,
    staple_co: 20_000,
    mkt_index: 30_000,
    gov_bond: 30_000,
    moontoast: 0,
  });
  const yolo = evaluateVipPortfolio({
    ...INITIAL_VIP_ALLOCATIONS,
    moontoast: VIP_BUDGET_DOLLARS,
  });

  assert.equal(balanced.isComplete, true);
  assert.equal(balanced.tier, "well-diversified");
  assert.equal(yolo.tier, "yolo");
  assert.ok(balanced.diversificationScore > yolo.diversificationScore);
  assert.ok(
    balanced.scenarioResults.downturn.endingDollars >
      yolo.scenarioResults.downturn.endingDollars,
  );
});

test("calculateContractEv identifies net positive EV only after fees", () => {
  const [rain, uptime, printer] = QUANT_CONTRACTS;
  assert.equal(calculateContractEv(rain).grossEvCents, 5);
  assert.equal(calculateContractEv(rain).netEvCents, -3);
  assert.equal(calculateContractEv(uptime).netEvCents, 9);
  assert.equal(calculateContractEv(printer).netEvCents, -5);
});

test("simulateAlgoCompounding reveals volatility drag on YOLO-9000 vs Steady-Quant", () => {
  const [alpha, beta] = QUANT_BOTS;
  const alphaResult = simulateAlgoCompounding(alpha, 1_000);
  const betaResult = simulateAlgoCompounding(beta, 1_000);

  assert.ok(alphaResult.arithmeticMeanPct > betaResult.arithmeticMeanPct);
  assert.ok(alphaResult.geometricMeanPct < 0);
  assert.ok(betaResult.geometricMeanPct > 0);
  assert.ok(betaResult.endingDollars > alphaResult.endingDollars);
});

test("Kelly Criterion computes 20% optimum and penalizes overbetting or all-in ruin", () => {
  assert.equal(calculateKellyFraction(0.6, 1), 0.2);

  const fullKelly = simulateKellyTrajectory(0.2, 1_000);
  const halfKelly = simulateKellyTrajectory(0.1, 1_000);
  const overBet = simulateKellyTrajectory(0.5, 1_000);
  const allIn = simulateKellyTrajectory(1.0, 1_000);

  assert.equal(allIn.ruined, true);
  assert.equal(allIn.endingDollars, 0);
  assert.ok(fullKelly.endingDollars > halfKelly.endingDollars);
  assert.ok(fullKelly.endingDollars > overBet.endingDollars);
});

test("calculateQuantBountyDollars scores optimal and suboptimal QuantyQuant picks", () => {
  assert.deepEqual(
    calculateQuantBountyDollars({
      contractId: "server_uptime",
      botId: "bot_beta",
      kellyId: "kelly_20",
    }),
    {
      module1Dollars: 250,
      module2Dollars: 350,
      module3Dollars: 400,
      totalDollars: 1_000,
    },
  );
  assert.equal(
    calculateQuantBountyDollars({
      contractId: "rain_hackerville",
      botId: "bot_alpha",
      kellyId: "kelly_100",
    }).totalDollars,
    -400,
  );
});
