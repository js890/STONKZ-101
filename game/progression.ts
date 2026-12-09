export type GameStage = "boot" | "intro" | "desktop";
export type InheritanceStatus = "pending" | "active" | "complete";

export type GameProgression = {
  stage: GameStage;
  introLine: number;
  introComplete: boolean;
  inheritanceStatus: InheritanceStatus;
  inheritanceLine: number;
};

export type ProgressionAction =
  | { type: "START" }
  | { type: "ADVANCE_INTRO"; lineCount: number }
  | { type: "OPEN_INHERITANCE" }
  | { type: "ADVANCE_INHERITANCE"; lineCount: number }
  | { type: "RESTART"; inheritanceLineCount: number };

export const initialGameProgression: GameProgression = {
  stage: "boot",
  introLine: 0,
  introComplete: false,
  inheritanceStatus: "pending",
  inheritanceLine: 0,
};

export function progressionReducer(
  state: GameProgression,
  action: ProgressionAction,
): GameProgression {
  switch (action.type) {
    case "START":
      if (state.stage !== "boot") return state;
      return {
        ...state,
        stage: state.introComplete ? "desktop" : "intro",
      };

    case "ADVANCE_INTRO": {
      if (state.stage !== "intro") return state;
      const lastLine = Math.max(0, action.lineCount - 1);
      if (state.introLine >= lastLine) {
        return {
          ...state,
          stage: "desktop",
          introComplete: true,
          introLine: lastLine,
        };
      }
      return { ...state, introLine: state.introLine + 1 };
    }

    case "OPEN_INHERITANCE":
      if (state.stage !== "desktop" || state.inheritanceStatus !== "pending") return state;
      return { ...state, inheritanceStatus: "active", inheritanceLine: 0 };

    case "ADVANCE_INHERITANCE": {
      if (state.stage !== "desktop" || state.inheritanceStatus !== "active") return state;
      const lastLine = Math.max(0, action.lineCount - 1);
      if (state.inheritanceLine >= lastLine) {
        return { ...state, inheritanceStatus: "complete" };
      }
      return { ...state, inheritanceLine: state.inheritanceLine + 1 };
    }

    case "RESTART": {
      if (state.stage !== "desktop") return state;
      if (state.inheritanceStatus !== "active") return { ...state, stage: "boot" };

      const lastLine = Math.max(0, action.inheritanceLineCount - 1);
      if (state.inheritanceLine >= lastLine) {
        return {
          ...state,
          stage: "boot",
          inheritanceStatus: "complete",
        };
      }
      return {
        ...state,
        stage: "boot",
        inheritanceLine: state.inheritanceLine + 1,
      };
    }
  }

  const exhaustive: never = action;
  return exhaustive;
}
