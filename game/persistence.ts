import { INITIAL_VIP_ALLOCATIONS, VIP_BUDGET_DOLLARS } from "@/game/finance";
import {
  initialGameProgression,
  type GameProgression,
} from "@/game/progression";
import { story, type LevelAnswer } from "@/game/story";
import type {
  BankTransactionTimes,
  DesktopNotification,
  WindowState,
} from "@/components/desktop/types";

const SAVE_KEY = "stonkz-101-progress";
export const SAVE_VERSION = 4;

type V1Progression = Pick<
  GameProgression,
  | "stage"
  | "inheritanceStatus"
  | "inheritanceLine"
  | "levelStatus"
  | "dialogueLine"
  | "endingLine"
  | "levelAnswer"
  | "firstLevelAnswer"
  | "levelCompleted"
  | "isReplaying"
  | "bankyBankVipInstalled"
>;

type V2Progression = V1Progression &
  Pick<GameProgression, "hackerOffline" | "finalMessageDismissed">;

type V1SavedGame = {
  version: 1;
  progression: V1Progression;
  windows: WindowState[];
  notifications: DesktopNotification[];
  notificationOpen: boolean;
  bankTransactionTimes: Omit<BankTransactionTimes, "quantReward" | "vipInvestment">;
};

type V2SavedGame = {
  version: 2;
  progression: V2Progression;
  windows: WindowState[];
  notifications: DesktopNotification[];
  notificationOpen: boolean;
  bankTransactionTimes: Omit<BankTransactionTimes, "quantReward" | "vipInvestment">;
};

type V3Progression = Omit<
  GameProgression,
  "level2FirstAllocations" | "level2FirstInvestedDollars"
>;

type V3SavedGame = {
  version: 3;
  progression: V3Progression;
  windows: WindowState[];
  notifications: DesktopNotification[];
  notificationOpen: boolean;
  bankTransactionTimes: Omit<BankTransactionTimes, "vipInvestment">;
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

function isV1Progression(value: unknown): value is V1Progression {
  if (!isRecord(value)) return false;

  const validLevelStatus = [
    "locked",
    "available",
    "conversation",
    "active",
    "complete",
  ].includes(String(value.levelStatus));
  const validInheritanceStatus = ["pending", "active", "complete"].includes(
    String(value.inheritanceStatus),
  );

  return (
    value.stage === "desktop" &&
    validInheritanceStatus &&
    isNonNegativeInteger(value.inheritanceLine) &&
    value.inheritanceLine < story.inheritance.length &&
    validLevelStatus &&
    isNonNegativeInteger(value.dialogueLine) &&
    value.dialogueLine < story.firstLevel.dialogue.length &&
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

function isV2Progression(value: unknown): value is V2Progression {
  return (
    isV1Progression(value) &&
    typeof (value as Record<string, unknown>).hackerOffline === "boolean" &&
    typeof (value as Record<string, unknown>).finalMessageDismissed ===
      "boolean"
  );
}

function isV3Progression(value: unknown): value is V3Progression {
  if (!isV2Progression(value)) return false;
  const v = value as Record<string, unknown>;
  const validLevel2 = [
    "locked",
    "available",
    "conversation",
    "shopping",
    "debrief",
    "corddis_outro",
    "complete",
  ].includes(String(v.level2Status));
  const validLevel3 = [
    "locked",
    "available",
    "intro",
    "module1",
    "module2",
    "module3",
    "outro",
    "complete",
  ].includes(String(v.level3Status));

  return (
    typeof v.quantyQuantInstalled === "boolean" &&
    validLevel2 &&
    isNonNegativeInteger(v.level2DialogueLine) &&
    isNonNegativeInteger(v.level2DebriefLine) &&
    isNonNegativeInteger(v.level2CorddisLine) &&
    isRecord(v.level2Allocations) &&
    typeof v.level2Completed === "boolean" &&
    typeof v.level2Replaying === "boolean" &&
    typeof v.level2FinalDismissed === "boolean" &&
    validLevel3 &&
    isNonNegativeInteger(v.level3IntroLine) &&
    isNonNegativeInteger(v.level3OutroLine) &&
    isRecord(v.level3Answers) &&
    typeof v.level3ModuleFeedbackSeen === "boolean" &&
    typeof v.level3Completed === "boolean" &&
    typeof v.level3Replaying === "boolean" &&
    (v.level3FirstBountyDollars === null ||
      typeof v.level3FirstBountyDollars === "number") &&
    typeof v.level3FinalDismissed === "boolean"
  );
}

function isGameProgression(value: unknown): value is GameProgression {
  if (!isV3Progression(value)) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.level2FirstAllocations === null || isRecord(v.level2FirstAllocations)) &&
    (v.level2FirstInvestedDollars === null ||
      typeof v.level2FirstInvestedDollars === "number")
  );
}

function isAppId(value: unknown): value is WindowState["id"] {
  return (
    value === "bank" ||
    value === "corddis" ||
    value === "task-manager" ||
    value === "bank-vip" ||
    value === "quanty-quant"
  );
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

function isLegacyBankTransactionTimes(
  value: unknown,
): value is Omit<BankTransactionTimes, "quantReward" | "vipInvestment"> {
  return (
    isRecord(value) &&
    typeof value.inheritance === "string" &&
    typeof value.theft === "string" &&
    typeof value.reward === "string"
  );
}

function isV3BankTransactionTimes(
  value: unknown,
): value is Omit<BankTransactionTimes, "vipInvestment"> {
  return (
    isLegacyBankTransactionTimes(value) &&
    typeof (value as Record<string, unknown>).quantReward === "string"
  );
}

function isBankTransactionTimes(value: unknown): value is BankTransactionTimes {
  return (
    isV3BankTransactionTimes(value) &&
    typeof (value as Record<string, unknown>).vipInvestment === "string"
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

function isV3SavedGame(value: unknown): value is V3SavedGame {
  return (
    isRecord(value) &&
    value.version === 3 &&
    isV3Progression(value.progression) &&
    Array.isArray(value.windows) &&
    value.windows.every(isWindowState) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotification) &&
    typeof value.notificationOpen === "boolean" &&
    isV3BankTransactionTimes(value.bankTransactionTimes)
  );
}

function isV2SavedGame(value: unknown): value is V2SavedGame {
  return (
    isRecord(value) &&
    value.version === 2 &&
    isV2Progression(value.progression) &&
    Array.isArray(value.windows) &&
    value.windows.every(isWindowState) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotification) &&
    typeof value.notificationOpen === "boolean" &&
    isLegacyBankTransactionTimes(value.bankTransactionTimes)
  );
}

function isV1SavedGame(value: unknown): value is V1SavedGame {
  return (
    isRecord(value) &&
    value.version === 1 &&
    isV1Progression(value.progression) &&
    Array.isArray(value.windows) &&
    value.windows.every(isWindowState) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotification) &&
    typeof value.notificationOpen === "boolean" &&
    isLegacyBankTransactionTimes(value.bankTransactionTimes)
  );
}

function migrateV3Save(v3: V3SavedGame): SavedGame {
  const alreadyInvested =
    v3.progression.level2Completed ||
    v3.progression.level2Status === "debrief" ||
    v3.progression.level2Status === "corddis_outro" ||
    v3.progression.level2Status === "complete";
  return {
    ...v3,
    version: SAVE_VERSION,
    bankTransactionTimes: {
      ...v3.bankTransactionTimes,
      vipInvestment: alreadyInvested
        ? v3.bankTransactionTimes.reward || v3.bankTransactionTimes.inheritance
        : "",
    },
    progression: {
      ...v3.progression,
      level2FirstInvestedDollars: alreadyInvested ? VIP_BUDGET_DOLLARS : null,
      level2FirstAllocations: alreadyInvested
        ? { ...v3.progression.level2Allocations }
        : null,
    },
  };
}

function migrateV2Save(v2: V2SavedGame): SavedGame {
  const vipUnlocked =
    v2.progression.bankyBankVipInstalled || v2.progression.levelCompleted;
  return {
    ...v2,
    version: SAVE_VERSION,
    bankTransactionTimes: {
      ...v2.bankTransactionTimes,
      vipInvestment: "",
      quantReward: "",
    },
    progression: {
      ...initialGameProgression,
      ...v2.progression,
      level2Status: vipUnlocked ? "available" : "locked",
      level2Allocations: { ...INITIAL_VIP_ALLOCATIONS },
    },
  };
}

function migrateV1Save(v1: V1SavedGame): SavedGame {
  const wasInLevelConversation =
    v1.progression.levelStatus === "conversation" ||
    v1.progression.levelStatus === "active";
  const v2: V2SavedGame = {
    ...v1,
    version: 2,
    progression: {
      ...v1.progression,
      levelStatus:
        v1.progression.levelStatus === "active"
          ? "conversation"
          : v1.progression.levelStatus,
      dialogueLine: wasInLevelConversation
        ? 0
        : v1.progression.levelStatus === "complete"
          ? story.firstLevel.dialogue.length - 1
          : v1.progression.dialogueLine,
      endingLine: 0,
      hackerOffline: false,
      finalMessageDismissed: false,
    },
  };
  return migrateV2Save(v2);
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

  if (isV1SavedGame(parsed)) {
    return migrateV1Save(parsed);
  }

  if (isV2SavedGame(parsed)) {
    return migrateV2Save(parsed);
  }

  if (isV3SavedGame(parsed)) {
    return migrateV3Save(parsed);
  }

  if (!isSavedGame(parsed)) {
    throw new Error("Saved progress is invalid or uses an unsupported version.");
  }
  return parsed;
}

export function saveGame(savedGame: SavedGame): void {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(savedGame));
}
