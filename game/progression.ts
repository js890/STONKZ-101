import {
  INITIAL_VIP_ALLOCATIONS,
  VIP_BUDGET_DOLLARS,
  type DiversificationTier,
  type KellyChoiceId,
  type Level3Answers,
  type QuantBotId,
  type QuantContractId,
  type VipPortfolioAllocations,
} from "./finance.ts";
import type { LevelAnswer } from "./story.ts";

export type GameStage = "boot" | "desktop";
export type InheritanceStatus = "pending" | "active" | "complete";
export type LevelStatus =
  | "locked"
  | "available"
  | "conversation"
  | "active"
  | "complete";

export type Level2Status =
  | "locked"
  | "available"
  | "conversation"
  | "shopping"
  | "debrief"
  | "corddis_outro"
  | "complete";

export type Level3Status =
  | "locked"
  | "available"
  | "intro"
  | "module1"
  | "module2"
  | "module3"
  | "outro"
  | "complete";

export type LevelId = 1 | 2 | 3;

export type GameProgression = {
  stage: GameStage;
  inheritanceStatus: InheritanceStatus;
  inheritanceLine: number;
  levelStatus: LevelStatus;
  dialogueLine: number;
  endingLine: number;
  levelAnswer: LevelAnswer | null;
  firstLevelAnswer: LevelAnswer | null;
  levelCompleted: boolean;
  isReplaying: boolean;
  bankyBankVipInstalled: boolean;
  quantyQuantInstalled: boolean;
  hackerOffline: boolean;
  finalMessageDismissed: boolean;
  level2Status: Level2Status;
  level2DialogueLine: number;
  level2DebriefLine: number;
  level2CorddisLine: number;
  level2Tier: DiversificationTier | null;
  level2Allocations: VipPortfolioAllocations;
  level2FirstAllocations: VipPortfolioAllocations | null;
  level2FirstInvestedDollars: number | null;
  level2Completed: boolean;
  level2Replaying: boolean;
  level2FinalDismissed: boolean;
  level3Status: Level3Status;
  level3IntroLine: number;
  level3OutroLine: number;
  level3Answers: Partial<Level3Answers>;
  level3ModuleFeedbackSeen: boolean;
  level3Completed: boolean;
  level3Replaying: boolean;
  level3FirstBountyDollars: number | null;
  level3FinalDismissed: boolean;
};

export type ProgressionAction =
  | { type: "START" }
  | { type: "RESTORE"; progression: GameProgression }
  | { type: "OPEN_INHERITANCE" }
  | { type: "ADVANCE_INHERITANCE"; lineCount: number }
  | { type: "START_LEVEL" }
  | { type: "ADVANCE_LEVEL_DIALOGUE"; dialogueCount: number }
  | {
      type: "ADVANCE_ENDING";
      endingBeatCount: number;
      hackerOfflineBeforeNextBeat: boolean;
      installBankyBankVipBeforeNextBeat: boolean;
    }
  | { type: "DISMISS_FINAL_MESSAGE" }
  | { type: "ANSWER_LEVEL"; answer: LevelAnswer }
  | { type: "REPLAY_LEVEL"; level?: LevelId }
  | { type: "START_LEVEL2" }
  | { type: "ADVANCE_LEVEL2_DIALOGUE"; dialogueCount: number }
  | { type: "SET_VIP_ALLOCATION"; allocations: VipPortfolioAllocations }
  | {
      type: "SUBMIT_VIP_PORTFOLIO";
      tier: DiversificationTier;
      investedDollars?: number;
    }
  | { type: "ADVANCE_LEVEL2_DEBRIEF"; beatCount: number }
  | {
      type: "ADVANCE_LEVEL2_CORDDIS";
      beatCount: number;
      hackerOnlineBeforeNextBeat: boolean;
      installQuantyQuantBeforeNextBeat: boolean;
    }
  | { type: "DISMISS_LEVEL2_FINAL" }
  | { type: "START_LEVEL3" }
  | { type: "ADVANCE_LEVEL3_INTRO"; beatCount: number }
  | { type: "ANSWER_LEVEL3_MODULE1"; contractId: QuantContractId }
  | { type: "NEXT_LEVEL3_MODULE1" }
  | { type: "ANSWER_LEVEL3_MODULE2"; botId: QuantBotId }
  | { type: "NEXT_LEVEL3_MODULE2" }
  | {
      type: "ANSWER_LEVEL3_MODULE3";
      kellyId: KellyChoiceId;
    }
  | { type: "NEXT_LEVEL3_MODULE3"; totalBountyDollars: number }
  | { type: "ADVANCE_LEVEL3_OUTRO"; beatCount: number }
  | { type: "RESTART" };

export const initialGameProgression: GameProgression = {
  stage: "boot",
  inheritanceStatus: "pending",
  inheritanceLine: 0,
  levelStatus: "locked",
  dialogueLine: 0,
  endingLine: 0,
  levelAnswer: null,
  firstLevelAnswer: null,
  levelCompleted: false,
  isReplaying: false,
  bankyBankVipInstalled: false,
  quantyQuantInstalled: false,
  hackerOffline: false,
  finalMessageDismissed: false,
  level2Status: "locked",
  level2DialogueLine: 0,
  level2DebriefLine: 0,
  level2CorddisLine: 0,
  level2Tier: null,
  level2Allocations: { ...INITIAL_VIP_ALLOCATIONS },
  level2FirstAllocations: null,
  level2FirstInvestedDollars: null,
  level2Completed: false,
  level2Replaying: false,
  level2FinalDismissed: false,
  level3Status: "locked",
  level3IntroLine: 0,
  level3OutroLine: 0,
  level3Answers: {},
  level3ModuleFeedbackSeen: false,
  level3Completed: false,
  level3Replaying: false,
  level3FirstBountyDollars: null,
  level3FinalDismissed: false,
};

export function progressionReducer(
  state: GameProgression,
  action: ProgressionAction,
): GameProgression {
  switch (action.type) {
    case "START":
      if (state.stage !== "boot") return state;
      return { ...state, stage: "desktop" };

    case "RESTORE":
      if (state.stage !== "boot" || action.progression.stage !== "desktop") {
        return state;
      }
      return action.progression;

    case "OPEN_INHERITANCE":
      if (state.stage !== "desktop" || state.inheritanceStatus !== "pending") {
        return state;
      }
      return { ...state, inheritanceStatus: "active", inheritanceLine: 0 };

    case "ADVANCE_INHERITANCE": {
      if (state.stage !== "desktop" || state.inheritanceStatus !== "active") {
        return state;
      }
      const lastLine = Math.max(0, action.lineCount - 1);
      if (state.inheritanceLine >= lastLine) {
        return {
          ...state,
          inheritanceStatus: "complete",
          levelStatus: "available",
        };
      }
      return { ...state, inheritanceLine: state.inheritanceLine + 1 };
    }

    case "START_LEVEL":
      if (state.stage !== "desktop" || state.levelStatus !== "available") {
        return state;
      }
      return {
        ...state,
        levelStatus: "conversation",
        dialogueLine: 0,
        endingLine: 0,
        levelAnswer: null,
        isReplaying: false,
      };

    case "ADVANCE_LEVEL_DIALOGUE": {
      if (state.stage !== "desktop" || state.levelStatus !== "conversation") {
        return state;
      }
      const lastLine = Math.max(0, action.dialogueCount - 1);
      if (state.dialogueLine >= lastLine) {
        return { ...state, levelStatus: "active" };
      }
      return { ...state, dialogueLine: state.dialogueLine + 1 };
    }

    case "ADVANCE_ENDING": {
      if (state.stage !== "desktop" || state.levelStatus !== "complete") {
        return state;
      }
      const lastLine = Math.max(0, action.endingBeatCount - 1);
      if (state.endingLine >= lastLine) return state;

      const endingLine = state.endingLine + 1;
      const bankyBankVipInstalled =
        state.bankyBankVipInstalled ||
        action.installBankyBankVipBeforeNextBeat;
      return {
        ...state,
        endingLine,
        bankyBankVipInstalled,
        hackerOffline:
          state.hackerOffline || action.hackerOfflineBeforeNextBeat,
        finalMessageDismissed: false,
      };
    }

    case "DISMISS_FINAL_MESSAGE":
      if (state.stage !== "desktop" || state.levelStatus !== "complete") {
        return state;
      }
      return {
        ...state,
        finalMessageDismissed: true,
        bankyBankVipInstalled: true,
        level2Status:
          state.level2Status === "locked" ? "available" : state.level2Status,
        hackerOffline:
          state.level2Status === "corddis_outro" ||
          state.quantyQuantInstalled
            ? false
            : state.hackerOffline,
      };

    case "ANSWER_LEVEL":
      if (state.stage !== "desktop" || state.levelStatus !== "active") {
        return state;
      }
      return {
        ...state,
        levelStatus: "complete",
        endingLine: 0,
        hackerOffline: false,
        finalMessageDismissed: false,
        levelAnswer: action.answer,
        firstLevelAnswer: state.isReplaying
          ? state.firstLevelAnswer
          : action.answer,
        levelCompleted: true,
      };

    case "REPLAY_LEVEL": {
      if (state.stage !== "desktop") return state;
      const target = action.level ?? 1;
      if (target === 1) {
        if (!state.levelCompleted) return state;
        return {
          ...state,
          levelStatus: "conversation",
          dialogueLine: 0,
          endingLine: 0,
          hackerOffline: false,
          finalMessageDismissed: false,
          levelAnswer: null,
          isReplaying: true,
        };
      }
      if (target === 2) {
        if (!state.level2Completed) return state;
        return {
          ...state,
          level2Status: "conversation",
          level2DialogueLine: 0,
          level2DebriefLine: 0,
          level2CorddisLine: 0,
          level2Tier: null,
          level2Allocations: { ...INITIAL_VIP_ALLOCATIONS },
          level2Replaying: true,
          level2FinalDismissed: false,
        };
      }
      if (!state.level3Completed) return state;
      return {
        ...state,
        level3Status: "intro",
        level3IntroLine: 0,
        level3OutroLine: 0,
        level3Answers: {},
        level3ModuleFeedbackSeen: false,
        level3Replaying: true,
        level3FinalDismissed: false,
      };
    }

    case "START_LEVEL2":
      if (state.stage !== "desktop" || state.level2Status !== "available") {
        return state;
      }
      return {
        ...state,
        level2Status: "conversation",
        level2DialogueLine: 0,
        level2DebriefLine: 0,
        level2CorddisLine: 0,
        level2Tier: null,
        level2Allocations: { ...INITIAL_VIP_ALLOCATIONS },
        level2Replaying: false,
        level2FinalDismissed: false,
      };

    case "ADVANCE_LEVEL2_DIALOGUE": {
      if (state.stage !== "desktop" || state.level2Status !== "conversation") {
        return state;
      }
      const lastLine = Math.max(0, action.dialogueCount - 1);
      if (state.level2DialogueLine >= lastLine) {
        return { ...state, level2Status: "shopping" };
      }
      return {
        ...state,
        level2DialogueLine: state.level2DialogueLine + 1,
      };
    }

    case "SET_VIP_ALLOCATION":
      if (state.stage !== "desktop" || state.level2Status !== "shopping") {
        return state;
      }
      return {
        ...state,
        level2Allocations: action.allocations,
      };

    case "SUBMIT_VIP_PORTFOLIO": {
      if (state.stage !== "desktop" || state.level2Status !== "shopping") {
        return state;
      }
      const invested = action.investedDollars ?? VIP_BUDGET_DOLLARS;
      return {
        ...state,
        level2Status: "debrief",
        level2Tier: action.tier,
        level2DebriefLine: 0,
        level2FirstInvestedDollars: state.level2Replaying
          ? state.level2FirstInvestedDollars
          : (state.level2FirstInvestedDollars ?? invested),
        level2FirstAllocations: state.level2Replaying
          ? state.level2FirstAllocations
          : (state.level2FirstAllocations ?? { ...state.level2Allocations }),
      };
    }

    case "ADVANCE_LEVEL2_DEBRIEF": {
      if (state.stage !== "desktop" || state.level2Status !== "debrief") {
        return state;
      }
      const lastLine = Math.max(0, action.beatCount - 1);
      if (state.level2DebriefLine >= lastLine) {
        return {
          ...state,
          level2Status: "corddis_outro",
          level2CorddisLine: 0,
          hackerOffline: false,
        };
      }
      return {
        ...state,
        level2DebriefLine: state.level2DebriefLine + 1,
      };
    }

    case "ADVANCE_LEVEL2_CORDDIS": {
      if (
        state.stage !== "desktop" ||
        state.level2Status !== "corddis_outro"
      ) {
        return state;
      }
      const lastLine = Math.max(0, action.beatCount - 1);
      if (state.level2CorddisLine >= lastLine) return state;

      return {
        ...state,
        level2CorddisLine: state.level2CorddisLine + 1,
        hackerOffline: action.hackerOnlineBeforeNextBeat
          ? false
          : state.hackerOffline,
        quantyQuantInstalled:
          state.quantyQuantInstalled || action.installQuantyQuantBeforeNextBeat,
      };
    }

    case "DISMISS_LEVEL2_FINAL":
      if (
        state.stage !== "desktop" ||
        state.level2Status !== "corddis_outro"
      ) {
        return state;
      }
      return {
        ...state,
        level2Status: "complete",
        level2Completed: true,
        level2FinalDismissed: true,
        quantyQuantInstalled: true,
        hackerOffline: false,
        level3Status:
          state.level3Status === "locked" ? "available" : state.level3Status,
      };

    case "START_LEVEL3":
      if (state.stage !== "desktop" || state.level3Status !== "available") {
        return state;
      }
      return {
        ...state,
        level3Status: "intro",
        level3IntroLine: 0,
        level3OutroLine: 0,
        level3Answers: {},
        level3ModuleFeedbackSeen: false,
        level3Replaying: false,
        level3FinalDismissed: false,
      };

    case "ADVANCE_LEVEL3_INTRO": {
      if (state.stage !== "desktop" || state.level3Status !== "intro") {
        return state;
      }
      const lastLine = Math.max(0, action.beatCount - 1);
      if (state.level3IntroLine >= lastLine) {
        return {
          ...state,
          level3Status: "module1",
          level3ModuleFeedbackSeen: false,
        };
      }
      return { ...state, level3IntroLine: state.level3IntroLine + 1 };
    }

    case "ANSWER_LEVEL3_MODULE1":
      if (
        state.stage !== "desktop" ||
        state.level3Status !== "module1" ||
        state.level3ModuleFeedbackSeen
      ) {
        return state;
      }
      return {
        ...state,
        level3Answers: {
          ...state.level3Answers,
          contractId: action.contractId,
        },
        level3ModuleFeedbackSeen: true,
      };

    case "NEXT_LEVEL3_MODULE1":
      if (
        state.stage !== "desktop" ||
        state.level3Status !== "module1" ||
        !state.level3ModuleFeedbackSeen
      ) {
        return state;
      }
      return {
        ...state,
        level3Status: "module2",
        level3ModuleFeedbackSeen: false,
      };

    case "ANSWER_LEVEL3_MODULE2":
      if (
        state.stage !== "desktop" ||
        state.level3Status !== "module2" ||
        state.level3ModuleFeedbackSeen
      ) {
        return state;
      }
      return {
        ...state,
        level3Answers: {
          ...state.level3Answers,
          botId: action.botId,
        },
        level3ModuleFeedbackSeen: true,
      };

    case "NEXT_LEVEL3_MODULE2":
      if (
        state.stage !== "desktop" ||
        state.level3Status !== "module2" ||
        !state.level3ModuleFeedbackSeen
      ) {
        return state;
      }
      return {
        ...state,
        level3Status: "module3",
        level3ModuleFeedbackSeen: false,
      };

    case "ANSWER_LEVEL3_MODULE3":
      if (
        state.stage !== "desktop" ||
        state.level3Status !== "module3" ||
        state.level3ModuleFeedbackSeen
      ) {
        return state;
      }
      return {
        ...state,
        level3Answers: {
          ...state.level3Answers,
          kellyId: action.kellyId,
        },
        level3ModuleFeedbackSeen: true,
      };

    case "NEXT_LEVEL3_MODULE3":
      if (
        state.stage !== "desktop" ||
        state.level3Status !== "module3" ||
        !state.level3ModuleFeedbackSeen
      ) {
        return state;
      }
      return {
        ...state,
        level3Status: "outro",
        level3OutroLine: 0,
        level3ModuleFeedbackSeen: false,
        level3Completed: true,
        level3FirstBountyDollars: state.level3Replaying
          ? state.level3FirstBountyDollars
          : action.totalBountyDollars,
      };

    case "ADVANCE_LEVEL3_OUTRO": {
      if (state.stage !== "desktop" || state.level3Status !== "outro") {
        return state;
      }
      const lastLine = Math.max(0, action.beatCount - 1);
      if (state.level3OutroLine >= lastLine) {
        return {
          ...state,
          level3Status: "complete",
          level3FinalDismissed: true,
        };
      }
      return { ...state, level3OutroLine: state.level3OutroLine + 1 };
    }

    case "RESTART":
      return initialGameProgression;
  }

  const exhaustive: never = action;
  return exhaustive;
}
