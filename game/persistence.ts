import type { GameProgression } from "@/game/progression";
import { story, type LevelAnswer } from "@/game/story";
import type {
  BankTransactionTimes,
  DesktopNotification,
  WindowState,
} from "@/components/desktop/types";

const SAVE_KEY = "stonkz-101-progress";
export const SAVE_VERSION = 2;

type LegacyProgression = Omit<
  GameProgression,
  "hackerOffline" | "finalMessageDismissed"
>;

type LegacySavedGame = {
  version: 1;
  progression: LegacyProgression;
  windows: WindowState[];
  notifications: DesktopNotification[];
  notificationOpen: boolean;
  bankTransactionTimes: BankTransactionTimes;
};

export type SavedGame = {
  version: typeof SAVE_VERSION;
  progression: GameProgression;
  windows: WindowState[];
  notifications: DesktopNotification[];
  notificationOpen: boolean;
  bankTransactionTimes: BankTransactionTimes;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isLevelAnswer(value: unknown): value is LevelAnswer {
  return value === "stay" || value === "switch";
}

function isGameProgression(value: unknown): value is GameProgression {
  if (!isRecord(value)) return false;

  const validLevelStatus = [
    "locked",
    "available",
    "conversation",
    "active",
    "complete",
  ].includes(String(value.levelStatus));
  const validInheritanceStatus = [
    "pending",
    "active",
    "complete",
  ].includes(String(value.inheritanceStatus));

  return (
    value.stage === "desktop" &&
    validInheritanceStatus &&
    isNonNegativeInteger(value.inheritanceLine) &&
    value.inheritanceLine < story.inheritance.length &&
    validLevelStatus &&
    isNonNegativeInteger(value.dialogueLine) &&
    value.dialogueLine < story.firstLevel.dialogue.length &&
    isNonNegativeInteger(value.endingLine) &&
    value.endingLine <
      Math.max(
        story.firstLevel.endings.stay.dialogue.length,
        story.firstLevel.endings.switch.dialogue.length,
      ) &&
    (value.levelAnswer === null || isLevelAnswer(value.levelAnswer)) &&
    (value.firstLevelAnswer === null ||
      isLevelAnswer(value.firstLevelAnswer)) &&
    typeof value.levelCompleted === "boolean" &&
    typeof value.isReplaying === "boolean" &&
    typeof value.bankyBankVipInstalled === "boolean" &&
    typeof value.hackerOffline === "boolean" &&
    typeof value.finalMessageDismissed === "boolean" &&
    (value.levelStatus !== "complete" ||
      (value.levelAnswer !== null && value.levelCompleted)) &&
    (value.levelStatus === "complete" || value.levelAnswer === null)
  );
}

function isLegacyProgression(value: unknown): value is LegacyProgression {
  if (!isRecord(value)) return false;

  const validLevelStatus = [
    "locked",
    "available",
    "conversation",
    "active",
    "complete",
  ].includes(String(value.levelStatus));
  const validInheritanceStatus = [
    "pending",
    "active",
    "complete",
  ].includes(String(value.inheritanceStatus));

  return (
    value.stage === "desktop" &&
    validInheritanceStatus &&
    isNonNegativeInteger(value.inheritanceLine) &&
    value.inheritanceLine < story.inheritance.length &&
    validLevelStatus &&
    isNonNegativeInteger(value.dialogueLine) &&
    isNonNegativeInteger(value.endingLine) &&
    (value.levelAnswer === null || isLevelAnswer(value.levelAnswer)) &&
    (value.firstLevelAnswer === null ||
      isLevelAnswer(value.firstLevelAnswer)) &&
    typeof value.levelCompleted === "boolean" &&
    typeof value.isReplaying === "boolean" &&
    typeof value.bankyBankVipInstalled === "boolean" &&
    (value.levelStatus !== "complete" ||
      (value.levelAnswer !== null && value.levelCompleted)) &&
    (value.levelStatus === "complete" || value.levelAnswer === null)
  );
}

function isAppId(value: unknown): value is WindowState["id"] {
  return value === "bank" || value === "corddis" || value === "task-manager";
}

function isWindowState(value: unknown): value is WindowState {
  return (
    isRecord(value) &&
    isAppId(value.id) &&
    typeof value.minimized === "boolean" &&
    typeof value.order === "number" &&
    Number.isFinite(value.order)
  );
}

function isNotification(value: unknown): value is DesktopNotification {
  return (
    isRecord(value) &&
    isNonNegativeInteger(value.id) &&
    typeof value.source === "string" &&
    typeof value.title === "string" &&
    typeof value.detail === "string" &&
    isAppId(value.target)
  );
}

function isBankTransactionTimes(value: unknown): value is BankTransactionTimes {
  return (
    isRecord(value) &&
    typeof value.inheritance === "string" &&
    typeof value.theft === "string" &&
    typeof value.reward === "string"
  );
}

function isSavedGame(value: unknown): value is SavedGame {
  return (
    isRecord(value) &&
    value.version === SAVE_VERSION &&
    isGameProgression(value.progression) &&
    Array.isArray(value.windows) &&
    value.windows.every(isWindowState) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotification) &&
    typeof value.notificationOpen === "boolean" &&
    isBankTransactionTimes(value.bankTransactionTimes)
  );
}

function isLegacySavedGame(value: unknown): value is LegacySavedGame {
  return (
    isRecord(value) &&
    value.version === 1 &&
    isLegacyProgression(value.progression) &&
    Array.isArray(value.windows) &&
    value.windows.every(isWindowState) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotification) &&
    typeof value.notificationOpen === "boolean" &&
    isBankTransactionTimes(value.bankTransactionTimes)
  );
}

function migrateLegacySave(legacy: LegacySavedGame): SavedGame {
  const wasInLevelConversation =
    legacy.progression.levelStatus === "conversation" ||
    legacy.progression.levelStatus === "active";
  const progression: GameProgression = {
    ...legacy.progression,
    levelStatus:
      legacy.progression.levelStatus === "active"
        ? "conversation"
        : legacy.progression.levelStatus,
    dialogueLine: wasInLevelConversation
      ? 0
      : legacy.progression.levelStatus === "complete"
        ? story.firstLevel.dialogue.length - 1
        : legacy.progression.dialogueLine,
    endingLine: 0,
    hackerOffline: false,
    finalMessageDismissed: false,
  };

  return {
    ...legacy,
    version: SAVE_VERSION,
    progression,
  };
}

export function loadSavedGame(): SavedGame | null {
  const serialized = window.localStorage.getItem(SAVE_KEY);
  if (serialized === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    const detail = error instanceof Error ? ` ${error.message}` : "";
    throw new Error(`Saved progress is not valid JSON.${detail}`);
  }

  if (isLegacySavedGame(parsed)) {
    return migrateLegacySave(parsed);
  }

  if (!isSavedGame(parsed)) {
    throw new Error("Saved progress is invalid or uses an unsupported version.");
  }
  return parsed;
}

export function saveGame(savedGame: SavedGame): void {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(savedGame));
}
