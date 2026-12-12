import assert from "node:assert/strict";
import test from "node:test";
import { evaluateVipPortfolio, VIP_BUDGET_DOLLARS } from "./finance.ts";
import {
  initialGameProgression,
  progressionReducer,
  type GameProgression,
} from "./progression.ts";
import { story } from "./story.ts";

function runAllBeats(
  state: GameProgression,
  count: number,
  buildAction: (current: GameProgression) => Parameters<typeof progressionReducer>[1],
): GameProgression {
  let next = state;
  for (let i = 0; i < count; i += 1) {
    next = progressionReducer(next, buildAction(next));
  }
  return next;
}

test("full linear progression unlocks Level 01, Level 02, and Level 03 in sequence", () => {
  let state = progressionReducer(initialGameProgression, { type: "START" });
  state = progressionReducer(state, { type: "OPEN_INHERITANCE" });
  state = runAllBeats(state, story.inheritance.length, () => ({
    type: "ADVANCE_INHERITANCE",
    lineCount: story.inheritance.length,
  }));
  assert.equal(state.inheritanceStatus, "complete");
  assert.equal(state.levelStatus, "available");

  // Level 01
  state = progressionReducer(state, { type: "START_LEVEL" });
  state = runAllBeats(state, story.firstLevel.dialogue.length, () => ({
    type: "ADVANCE_LEVEL_DIALOGUE",
    dialogueCount: story.firstLevel.dialogue.length,
  }));
  assert.equal(state.levelStatus, "active");

  state = progressionReducer(state, { type: "ANSWER_LEVEL", answer: "switch" });
  assert.equal(state.levelStatus, "complete");
  assert.equal(state.firstLevelAnswer, "switch");

  const endingBeats = story.firstLevel.endings.switch.dialogue;
  state = runAllBeats(state, endingBeats.length - 1, (curr) => {
    const nextBeat = endingBeats[curr.endingLine + 1];
    return {
      type: "ADVANCE_ENDING",
      endingBeatCount: endingBeats.length,
      hackerOfflineBeforeNextBeat: nextBeat?.hackerOfflineBefore === true,
      installBankyBankVipBeforeNextBeat:
        nextBeat?.installBankyBankVipBefore === true,
    };
  });
  state = progressionReducer(state, { type: "DISMISS_FINAL_MESSAGE" });
  assert.equal(state.bankyBankVipInstalled, true);
  assert.equal(state.level2Status, "available");

  // Level 02
  state = progressionReducer(state, { type: "START_LEVEL2" });
  state = runAllBeats(state, story.secondLevel.dialogue.length, () => ({
    type: "ADVANCE_LEVEL2_DIALOGUE",
    dialogueCount: story.secondLevel.dialogue.length,
  }));
  assert.equal(state.level2Status, "shopping");

  const balanced = {
    apex_tech: 20_000,
    staple_co: 10_000,
    mkt_index: 40_000,
    gov_bond: 30_000,
    moontoast: 0,
  };
  state = progressionReducer(state, {
    type: "SET_VIP_ALLOCATION",
    allocations: balanced,
  });
  const evaluation = evaluateVipPortfolio(balanced, VIP_BUDGET_DOLLARS);
  state = progressionReducer(state, {
    type: "SUBMIT_VIP_PORTFOLIO",
    tier: evaluation.tier,
    investedDollars: evaluation.totalAllocatedDollars,
  });
  assert.equal(state.level2Status, "debrief");
  assert.equal(state.level2FirstInvestedDollars, 100_000);
  assert.deepEqual(state.level2FirstAllocations, balanced);

  const debriefLen =
    story.secondLevel.debriefByTier[evaluation.tier].length +
    story.secondLevel.debriefOutro.length;
  state = runAllBeats(state, debriefLen, () => ({
    type: "ADVANCE_LEVEL2_DEBRIEF",
    beatCount: debriefLen,
  }));
  assert.equal(state.level2Status, "corddis_outro");

  const corddisLen = story.secondLevel.corddisOutro.length;
  state = runAllBeats(state, corddisLen - 1, (curr) => {
    const nextBeat = story.secondLevel.corddisOutro[curr.level2CorddisLine + 1];
    return {
      type: "ADVANCE_LEVEL2_CORDDIS",
      beatCount: corddisLen,
      hackerOnlineBeforeNextBeat:
        nextBeat?.kind === "event" && nextBeat.hackerOnlineBefore === true,
      installQuantyQuantBeforeNextBeat:
        nextBeat?.kind === "event" &&
        nextBeat.installQuantyQuantBefore === true,
    };
  });
  state = progressionReducer(state, { type: "DISMISS_LEVEL2_FINAL" });
  assert.equal(state.level2Completed, true);
  assert.equal(state.quantyQuantInstalled, true);
  assert.equal(state.level3Status, "available");

  // Level 03
  state = progressionReducer(state, { type: "START_LEVEL3" });
  state = runAllBeats(state, story.thirdLevel.intro.length, () => ({
    type: "ADVANCE_LEVEL3_INTRO",
    beatCount: story.thirdLevel.intro.length,
  }));
  assert.equal(state.level3Status, "module1");

  state = progressionReducer(state, {
    type: "ANSWER_LEVEL3_MODULE1",
    contractId: "server_uptime",
  });
  state = progressionReducer(state, { type: "NEXT_LEVEL3_MODULE1" });
  assert.equal(state.level3Status, "module2");

  state = progressionReducer(state, {
    type: "ANSWER_LEVEL3_MODULE2",
    botId: "bot_beta",
  });
  state = progressionReducer(state, { type: "NEXT_LEVEL3_MODULE2" });
  assert.equal(state.level3Status, "module3");

  state = progressionReducer(state, {
    type: "ANSWER_LEVEL3_MODULE3",
    kellyId: "kelly_20",
  });
  state = progressionReducer(state, {
    type: "NEXT_LEVEL3_MODULE3",
    totalBountyDollars: 1_000,
  });
  assert.equal(state.level3Status, "outro");
  assert.equal(state.level3Completed, true);
  assert.equal(state.level3FirstBountyDollars, 1_000);

  // Replay Level 1 should NOT wipe Level 2/3 completion or firstLevelAnswer
  const replayed = progressionReducer(state, {
    type: "REPLAY_LEVEL",
    level: 1,
  });
  assert.equal(replayed.isReplaying, true);
  assert.equal(replayed.level2Completed, true);
  assert.equal(replayed.level3Completed, true);
  assert.equal(replayed.firstLevelAnswer, "switch");
  assert.equal(replayed.level3FirstBountyDollars, 1_000);
});
