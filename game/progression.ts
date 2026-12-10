import type { LevelAnswer } from "@/game/story";

export type GameStage = "boot" | "desktop";
export type InheritanceStatus = "pending" | "active" | "complete";
export type LevelStatus =
  | "locked"
  | "available"
  | "conversation"
  | "active"
  | "complete";

export type GameProgression = {
  stage: GameStage;
  inheritanceStatus: InheritanceStatus;
  inheritanceLine: number;
  levelStatus: LevelStatus;
  dialogueLine: number;
  levelAnswer: LevelAnswer | null;
  firstLevelAnswer: LevelAnswer | null;
  levelCompleted: boolean;
  isReplaying: boolean;
};

export type ProgressionAction =
  | { type: "START" }
  | { type: "OPEN_INHERITANCE" }
  | { type: "ADVANCE_INHERITANCE"; lineCount: number }
  | { type: "START_LEVEL" }
  | { type: "ADVANCE_LEVEL_DIALOGUE"; dialogueCount: number }
  | { type: "ANSWER_LEVEL"; answer: LevelAnswer }
  | { type: "REPLAY_LEVEL" }
  | { type: "RESTART" };

export const initialGameProgression: GameProgression = {
  stage: "boot",
  inheritanceStatus: "pending",
  inheritanceLine: 0,
  levelStatus: "locked",
  dialogueLine: 0,
  levelAnswer: null,
  firstLevelAnswer: null,
  levelCompleted: false,
  isReplaying: false,
};

export function progressionReducer(
  state: GameProgression,
  action: ProgressionAction,
): GameProgression {
  switch (action.type) {
    case "START":
      if (state.stage !== "boot") return state;
      return { ...state, stage: "desktop" };

    case "OPEN_INHERITANCE":
      if (state.stage !== "desktop" || state.inheritanceStatus !== "pending") return state;
      return { ...state, inheritanceStatus: "active", inheritanceLine: 0 };

    case "ADVANCE_INHERITANCE": {
      if (state.stage !== "desktop" || state.inheritanceStatus !== "active") return state;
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
      if (state.stage !== "desktop" || state.levelStatus !== "available") return state;
      return {
        ...state,
        levelStatus: "conversation",
        dialogueLine: 0,
        levelAnswer: null,
        isReplaying: false,
      };

    case "ADVANCE_LEVEL_DIALOGUE": {
      if (state.stage !== "desktop" || state.levelStatus !== "conversation") return state;
      const lastLine = Math.max(0, action.dialogueCount - 1);
      if (state.dialogueLine >= lastLine) {
        return { ...state, levelStatus: "active" };
      }
      return { ...state, dialogueLine: state.dialogueLine + 1 };
    }

    case "ANSWER_LEVEL":
      if (state.stage !== "desktop" || state.levelStatus !== "active") return state;
      return {
        ...state,
        levelStatus: "complete",
        levelAnswer: action.answer,
        firstLevelAnswer: state.isReplaying
          ? state.firstLevelAnswer
          : action.answer,
        levelCompleted: true,
      };

    case "REPLAY_LEVEL":
      if (state.stage !== "desktop" || !state.levelCompleted) return state;
      return {
        ...state,
        levelStatus: "conversation",
        dialogueLine: 0,
        levelAnswer: null,
        isReplaying: true,
      };

    case "RESTART":
      return initialGameProgression;
  }

  const exhaustive: never = action;
  return exhaustive;
}
