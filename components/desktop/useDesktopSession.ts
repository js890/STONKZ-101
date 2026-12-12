"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  calculateQuantBountyDollars,
  evaluateVipPortfolio,
  type KellyChoiceId,
  type QuantBotId,
  type QuantContractId,
  type VipPortfolioAllocations,
} from "@/game/finance";
import {
  initialGameProgression,
  progressionReducer,
  type LevelId,
} from "@/game/progression";
import {
  loadSavedGame,
  SAVE_VERSION,
  saveGame,
  type SavedGame,
} from "@/game/persistence";
import { story, type LevelAnswer } from "@/game/story";
import {
  formatComputerDate,
  formatComputerTime,
  formatComputerTimestamp,
} from "./formatters";
import { notificationEvents } from "./notificationEvents";
import type {
  AppId,
  BankTransactionTimes,
  DesktopNotification,
  WindowState,
} from "./types";

const emptyBankTransactionTimes: BankTransactionTimes = {
  inheritance: "",
  theft: "",
  reward: "",
  quantReward: "",
};

export function useDesktopSession() {
  const [progression, dispatchProgression] = useReducer(
    progressionReducer,
    initialGameProgression,
  );
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(true);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const nextNotificationId = useRef(0);
  const [savedGame, setSavedGame] = useState<SavedGame | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveReady, setSaveReady] = useState(false);
  const [clock, setClock] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [bankTransactionTimes, setBankTransactionTimes] =
    useState<BankTransactionTimes>(emptyBankTransactionTimes);

  useEffect(() => {
    try {
      setSavedGame(loadSavedGame());
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setSaveError(`Could not load local progress: ${detail}`);
    } finally {
      setSaveReady(true);
    }
  }, []);

  const addNotification = useCallback(
    (notification: Omit<DesktopNotification, "id">) => {
      const id = nextNotificationId.current;
      nextNotificationId.current += 1;
      setNotifications((current) => {
        const deduped = current.filter(
          (item) =>
            !(
              item.target === notification.target &&
              item.title === notification.title
            ),
        );
        return [...deduped, { ...notification, id }];
      });
      setNotificationOpen(true);
    },
    [],
  );

  useEffect(() => {
    const updateTime = () => setClock(formatComputerTime(new Date()));
    const updateDate = () => setDateLabel(formatComputerDate(new Date()));
    updateTime();
    updateDate();
    const timer = window.setInterval(updateTime, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const visibleWindows = useMemo(
    () =>
      windows
        .filter((appWindow) => !appWindow.minimized)
        .sort((a, b) => a.order - b.order),
    [windows],
  );

  const launch = useCallback((id: AppId) => {
    setNotifications((current) =>
      current.filter((notification) => notification.target !== id),
    );
    if (id === "bank") {
      dispatchProgression({ type: "OPEN_INHERITANCE" });
    }
    setWindows((current) => {
      const topOrder = current.reduce(
        (top, item) => Math.max(top, item.order),
        0,
      );
      const existing = current.find((item) => item.id === id);
      if (existing) {
        return current.map((item) =>
          item.id === id
            ? { ...item, minimized: false, order: topOrder + 1 }
            : item,
        );
      }
      return [...current, { id, minimized: false, order: topOrder + 1 }];
    });
  }, []);

  useEffect(() => {
    if (!saveReady || progression.stage !== "desktop") return;

    const snapshot: SavedGame = {
      version: SAVE_VERSION,
      progression,
      windows,
      notifications,
      notificationOpen,
      bankTransactionTimes,
    };

    try {
      saveGame(snapshot);
      setSavedGame(snapshot);
      setSaveError(null);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setSaveError(`Could not save local progress: ${detail}`);
    }
  }, [
    bankTransactionTimes,
    notifications,
    notificationOpen,
    progression,
    saveReady,
    windows,
  ]);

  const focus = useCallback((id: AppId) => {
    setNotifications((current) => {
      const remaining = current.filter(
        (notification) => notification.target !== id,
      );
      return remaining.length === current.length ? current : remaining;
    });
    setWindows((current) => {
      const topOrder = current.reduce(
        (top, item) => Math.max(top, item.order),
        0,
      );
      return current.map((item) =>
        item.id === id ? { ...item, order: topOrder + 1 } : item,
      );
    });
  }, []);

  const minimize = useCallback((id: AppId) => {
    setWindows((current) =>
      current.map((item) =>
        item.id === id ? { ...item, minimized: true } : item,
      ),
    );
  }, []);

  const close = useCallback((id: AppId) => {
    setWindows((current) => current.filter((item) => item.id !== id));
  }, []);

  const openNotification = useCallback(
    (notification: DesktopNotification) => {
      setNotifications((current) =>
        current.filter((item) => item.id !== notification.id),
      );
      launch(notification.target);
    },
    [launch],
  );

  const advanceInheritance = useCallback(() => {
    const nextBeat = story.inheritance[progression.inheritanceLine + 1];
    const recordsTheft =
      nextBeat?.kind === "event" && nextBeat.recordsTheft === true;
    const completesInheritance =
      progression.inheritanceLine === story.inheritance.length - 1;
    dispatchProgression({
      type: "ADVANCE_INHERITANCE",
      lineCount: story.inheritance.length,
    });
    if (recordsTheft) {
      setBankTransactionTimes((times) => ({
        ...times,
        theft: formatComputerTimestamp(new Date()),
      }));
    }
    if (completesInheritance) {
      addNotification(notificationEvents.firstLevelAvailable);
      setNotificationOpen(true);
    }
  }, [addNotification, progression.inheritanceLine]);

  const startSystem = useCallback(() => {
    setWindows([]);
    setNotifications([]);
    nextNotificationId.current = 0;
    setBankTransactionTimes({
      ...emptyBankTransactionTimes,
      inheritance: formatComputerTimestamp(new Date()),
    });
    addNotification(notificationEvents.inheritanceReceived);
    dispatchProgression({ type: "START" });
  }, [addNotification]);

  const continueGame = useCallback(() => {
    if (!savedGame) return;

    setWindows(savedGame.windows);
    setNotifications(savedGame.notifications);
    setNotificationOpen(savedGame.notificationOpen);
    setBankTransactionTimes(savedGame.bankTransactionTimes);
    nextNotificationId.current =
      savedGame.notifications.reduce(
        (highestId, notification) => Math.max(highestId, notification.id),
        -1,
      ) + 1;
    dispatchProgression({
      type: "RESTORE",
      progression: savedGame.progression,
    });
    if (
      savedGame.progression.inheritanceStatus === "pending" &&
      savedGame.windows.some(
        (appWindow) => appWindow.id === "bank" && !appWindow.minimized,
      )
    ) {
      dispatchProgression({ type: "OPEN_INHERITANCE" });
    }
  }, [savedGame]);

  const startLevel = useCallback(() => {
    dispatchProgression({ type: "START_LEVEL" });
  }, []);

  const advanceLevelDialogue = useCallback(() => {
    dispatchProgression({
      type: "ADVANCE_LEVEL_DIALOGUE",
      dialogueCount: story.firstLevel.dialogue.length,
    });
  }, []);

  const advanceEnding = useCallback(() => {
    if (!progression.levelAnswer) return;

    const endingBeats =
      story.firstLevel.endings[progression.levelAnswer].dialogue;
    const nextBeat = endingBeats[progression.endingLine + 1];
    dispatchProgression({
      type: "ADVANCE_ENDING",
      endingBeatCount: endingBeats.length,
      hackerOfflineBeforeNextBeat:
        nextBeat?.hackerOfflineBefore === true,
      installBankyBankVipBeforeNextBeat:
        nextBeat?.installBankyBankVipBefore === true,
    });
    if (
      nextBeat?.recordRewardBefore === true &&
      !progression.isReplaying &&
      bankTransactionTimes.reward === ""
    ) {
      setBankTransactionTimes((times) => ({
        ...times,
        reward: formatComputerTimestamp(new Date()),
      }));
    }
  }, [
    bankTransactionTimes.reward,
    progression.endingLine,
    progression.isReplaying,
    progression.levelAnswer,
  ]);

  const dismissFinalMessage = useCallback(() => {
    const isUnlockingLevel2 = progression.level2Status === "locked";
    dispatchProgression({ type: "DISMISS_FINAL_MESSAGE" });
    if (!progression.isReplaying && progression.levelCompleted && isUnlockingLevel2) {
      addNotification(notificationEvents.firstLevelCompleted);
      addNotification(notificationEvents.secondLevelAvailable);
    }
  }, [
    addNotification,
    progression.isReplaying,
    progression.level2Status,
    progression.levelCompleted,
  ]);

  const answerLevel = useCallback((answer: LevelAnswer) => {
    dispatchProgression({ type: "ANSWER_LEVEL", answer });
  }, []);

  const startLevel2 = useCallback(() => {
    dispatchProgression({ type: "START_LEVEL2" });
  }, []);

  const advanceLevel2Dialogue = useCallback(() => {
    dispatchProgression({
      type: "ADVANCE_LEVEL2_DIALOGUE",
      dialogueCount: story.secondLevel.dialogue.length,
    });
  }, []);

  const setVipAllocation = useCallback(
    (allocations: VipPortfolioAllocations) => {
      dispatchProgression({ type: "SET_VIP_ALLOCATION", allocations });
    },
    [],
  );

  const submitVipPortfolio = useCallback(() => {
    const evaluation = evaluateVipPortfolio(progression.level2Allocations);
    if (!evaluation.isComplete) return;
    dispatchProgression({
      type: "SUBMIT_VIP_PORTFOLIO",
      tier: evaluation.tier,
    });
  }, [progression.level2Allocations]);

  const advanceLevel2Debrief = useCallback(() => {
    if (!progression.level2Tier) return;
    const tierBeats = story.secondLevel.debriefByTier[progression.level2Tier];
    const totalCount = tierBeats.length + story.secondLevel.debriefOutro.length;
    const completesDebrief = progression.level2DebriefLine >= totalCount - 1;
    dispatchProgression({
      type: "ADVANCE_LEVEL2_DEBRIEF",
      beatCount: totalCount,
    });
    if (completesDebrief) {
      addNotification(notificationEvents.secondLevelHackerMessage);
    }
  }, [
    addNotification,
    progression.level2DebriefLine,
    progression.level2Tier,
  ]);

  const advanceLevel2Corddis = useCallback(() => {
    const beats = story.secondLevel.corddisOutro;
    const nextBeat = beats[progression.level2CorddisLine + 1];
    dispatchProgression({
      type: "ADVANCE_LEVEL2_CORDDIS",
      beatCount: beats.length,
      hackerOnlineBeforeNextBeat:
        nextBeat?.kind === "event" && nextBeat.hackerOnlineBefore === true,
      installQuantyQuantBeforeNextBeat:
        nextBeat?.kind === "event" &&
        nextBeat.installQuantyQuantBefore === true,
    });
  }, [progression.level2CorddisLine]);

  const dismissLevel2Final = useCallback(() => {
    const isFirstCompletion =
      !progression.level2Completed && !progression.level2Replaying;
    dispatchProgression({ type: "DISMISS_LEVEL2_FINAL" });
    if (isFirstCompletion) {
      addNotification(notificationEvents.secondLevelCompleted);
      addNotification(notificationEvents.thirdLevelAvailable);
    }
  }, [
    addNotification,
    progression.level2Completed,
    progression.level2Replaying,
  ]);

  const startLevel3 = useCallback(() => {
    dispatchProgression({ type: "START_LEVEL3" });
  }, []);

  const advanceLevel3Intro = useCallback(() => {
    dispatchProgression({
      type: "ADVANCE_LEVEL3_INTRO",
      beatCount: story.thirdLevel.intro.length,
    });
  }, []);

  const answerLevel3Module1 = useCallback((contractId: QuantContractId) => {
    dispatchProgression({ type: "ANSWER_LEVEL3_MODULE1", contractId });
  }, []);

  const nextLevel3Module1 = useCallback(() => {
    dispatchProgression({ type: "NEXT_LEVEL3_MODULE1" });
  }, []);

  const answerLevel3Module2 = useCallback((botId: QuantBotId) => {
    dispatchProgression({ type: "ANSWER_LEVEL3_MODULE2", botId });
  }, []);

  const nextLevel3Module2 = useCallback(() => {
    dispatchProgression({ type: "NEXT_LEVEL3_MODULE2" });
  }, []);

  const answerLevel3Module3 = useCallback((kellyId: KellyChoiceId) => {
    dispatchProgression({ type: "ANSWER_LEVEL3_MODULE3", kellyId });
  }, []);

  const nextLevel3Module3 = useCallback(() => {
    const bounty = calculateQuantBountyDollars(progression.level3Answers);
    if (!progression.level3Replaying && bankTransactionTimes.quantReward === "") {
      setBankTransactionTimes((times) => ({
        ...times,
        quantReward: formatComputerTimestamp(new Date()),
      }));
    }
    dispatchProgression({
      type: "NEXT_LEVEL3_MODULE3",
      totalBountyDollars: bounty.totalDollars,
    });
  }, [
    bankTransactionTimes.quantReward,
    progression.level3Answers,
    progression.level3Replaying,
  ]);

  const getLevel3OutroBeats = useCallback(() => {
    const bounty = progression.level3Replaying
      ? calculateQuantBountyDollars(progression.level3Answers)
      : {
          totalDollars:
            progression.level3FirstBountyDollars ??
            calculateQuantBountyDollars(progression.level3Answers).totalDollars,
        };
    if (bounty.totalDollars >= 750) return story.thirdLevel.outro.highScore;
    if (bounty.totalDollars >= 250) return story.thirdLevel.outro.midScore;
    return story.thirdLevel.outro.lowScore;
  }, [
    progression.level3Answers,
    progression.level3FirstBountyDollars,
    progression.level3Replaying,
  ]);

  const advanceLevel3Outro = useCallback(() => {
    const beats = getLevel3OutroBeats();
    const isLast = progression.level3OutroLine >= beats.length - 1;
    const isFirstFinish =
      isLast && !progression.level3Replaying && !progression.level3FinalDismissed;
    dispatchProgression({
      type: "ADVANCE_LEVEL3_OUTRO",
      beatCount: beats.length,
    });
    if (isFirstFinish) {
      addNotification(notificationEvents.thirdLevelCompleted);
    }
  }, [
    addNotification,
    getLevel3OutroBeats,
    progression.level3FinalDismissed,
    progression.level3OutroLine,
    progression.level3Replaying,
  ]);

  const dismissLevel3Final = useCallback(() => {
    const isFirstFinish =
      !progression.level3Replaying && !progression.level3FinalDismissed;
    dispatchProgression({ type: "DISMISS_LEVEL3_FINAL" });
    if (isFirstFinish) {
      addNotification(notificationEvents.thirdLevelCompleted);
    }
  }, [
    addNotification,
    progression.level3FinalDismissed,
    progression.level3Replaying,
  ]);

  const replayLevel = useCallback(
    (level: LevelId = 1) => {
      dispatchProgression({ type: "REPLAY_LEVEL", level });
      if (level === 1) {
        launch("corddis");
      } else if (level === 2) {
        launch("bank-vip");
      } else {
        launch("quanty-quant");
      }
    },
    [launch],
  );

  const toggleNotificationCenter = useCallback(() => {
    setNotificationOpen((open) => !open);
  }, []);

  const restartSystem = useCallback(() => {
    setWindows([]);
    setNotifications([]);
    setNotificationOpen(true);
    setBankTransactionTimes(emptyBankTransactionTimes);
    nextNotificationId.current = 0;
    dispatchProgression({ type: "RESTART" });
  }, []);

  return {
    progression,
    hasSavedGame: savedGame !== null,
    saveError,
    windows,
    visibleWindows,
    notifications,
    notificationOpen,
    clock,
    dateLabel,
    bankTransactionTimes,
    launch,
    focus,
    minimize,
    close,
    openNotification,
    advanceInheritance,
    startSystem,
    continueGame,
    startLevel,
    advanceLevelDialogue,
    advanceEnding,
    dismissFinalMessage,
    answerLevel,
    startLevel2,
    advanceLevel2Dialogue,
    setVipAllocation,
    submitVipPortfolio,
    advanceLevel2Debrief,
    advanceLevel2Corddis,
    dismissLevel2Final,
    startLevel3,
    advanceLevel3Intro,
    answerLevel3Module1,
    nextLevel3Module1,
    answerLevel3Module2,
    nextLevel3Module2,
    answerLevel3Module3,
    nextLevel3Module3,
    advanceLevel3Outro,
    dismissLevel3Final,
    replayLevel,
    toggleNotificationCenter,
    restartSystem,
  };
}
