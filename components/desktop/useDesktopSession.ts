"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  initialGameProgression,
  progressionReducer,
} from "@/game/progression";
import {
  loadSavedGame,
  SAVE_VERSION,
  saveGame,
  type SavedGame,
} from "@/game/persistence";
import { story, type LevelAnswer } from "@/game/story";
import { formatComputerDate, formatComputerTime, formatComputerTimestamp } from "./formatters";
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
      setNotifications((current) => [...current, { ...notification, id }]);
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

  useEffect(() => {
    const visibleAppIds = new Set(
      visibleWindows.map((appWindow) => appWindow.id),
    );
    setNotifications((current) => {
      const remaining = current.filter(
        (notification) => !visibleAppIds.has(notification.target),
      );
      return remaining.length === current.length ? current : remaining;
    });
  }, [notifications, visibleWindows]);

  const launch = useCallback((id: AppId) => {
    setNotifications((current) =>
      current.filter((notification) => notification.target !== id),
    );
    if (id === "bank") {
      dispatchProgression({ type: "OPEN_INHERITANCE" });
    }
    setWindows((current) => {
      const topOrder = current.reduce((top, item) => Math.max(top, item.order), 0);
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
    setWindows((current) => {
      const topOrder = current.reduce((top, item) => Math.max(top, item.order), 0);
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
    const currentBeat = story.inheritance[progression.inheritanceLine];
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
    // #region agent log
    fetch("http://127.0.0.1:7280/ingest/3a9e3165-3a30-4890-bd5c-a0e00a1c6d57", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "ed8558",
      },
      body: JSON.stringify({
        sessionId: "ed8558",
        runId: "post-fix",
        hypothesisId: "A",
        location: "useDesktopSession.ts:advanceInheritance",
        message: "Inheritance advanced",
        data: {
          inheritanceLine: progression.inheritanceLine,
          currentKind: currentBeat?.kind ?? null,
          lineText: currentBeat?.text ?? null,
          nextKind: nextBeat?.kind ?? null,
          recordsTheft,
          completesInheritance,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
  }, [addNotification, progression.inheritanceLine]);

  const startSystem = useCallback(() => {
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
    // #region agent log
    fetch("http://127.0.0.1:7280/ingest/3a9e3165-3a30-4890-bd5c-a0e00a1c6d57", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "ed8558",
      },
      body: JSON.stringify({
        sessionId: "ed8558",
        runId: "post-fix",
        hypothesisId: "D",
        location: "useDesktopSession.ts:advanceEnding",
        message: "Ending advanced",
        data: {
          endingLine: progression.endingLine,
          lastLine: endingBeats.length - 1,
          nextKind: nextBeat?.kind ?? null,
          nextText:
            nextBeat && "text" in nextBeat
              ? nextBeat.text.slice(0, 80)
              : null,
          hackerOfflineBefore: nextBeat?.hackerOfflineBefore === true,
          installVipBefore: nextBeat?.installBankyBankVipBefore === true,
          recordRewardBefore: nextBeat?.recordRewardBefore === true,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
  }, [
    bankTransactionTimes.reward,
    progression.endingLine,
    progression.isReplaying,
    progression.levelAnswer,
  ]);

  const dismissFinalMessage = useCallback(() => {
    dispatchProgression({ type: "DISMISS_FINAL_MESSAGE" });
    if (!progression.isReplaying && progression.levelCompleted) {
      addNotification(notificationEvents.firstLevelCompleted);
    }
    // #region agent log
    fetch("http://127.0.0.1:7280/ingest/3a9e3165-3a30-4890-bd5c-a0e00a1c6d57", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "ed8558",
      },
      body: JSON.stringify({
        sessionId: "ed8558",
        runId: "post-fix",
        hypothesisId: "B",
        location: "useDesktopSession.ts:dismissFinalMessage",
        message: "Final message dismissed",
        data: {
          isReplaying: progression.isReplaying,
          taskManagerNotificationQueued:
            !progression.isReplaying && progression.levelCompleted,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
  }, [
    addNotification,
    progression.isReplaying,
    progression.levelCompleted,
  ]);

  const answerLevel = useCallback(
    (answer: LevelAnswer) => {
      const isFirstCompletion = !progression.levelCompleted;
      dispatchProgression({ type: "ANSWER_LEVEL", answer });
      // #region agent log
      fetch("http://127.0.0.1:7280/ingest/3a9e3165-3a30-4890-bd5c-a0e00a1c6d57", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "ed8558",
        },
        body: JSON.stringify({
          sessionId: "ed8558",
          runId: "post-fix",
          hypothesisId: "B",
          location: "useDesktopSession.ts:answerLevel",
          message: "Level answered",
          data: {
            answer,
            isFirstCompletion,
            taskManagerNotificationQueued: false,
            rewardPostedNow: false,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion
    },
    [progression.levelCompleted],
  );

  const replayLevel = useCallback(() => {
    dispatchProgression({ type: "REPLAY_LEVEL" });
    launch("corddis");
  }, [launch]);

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
    replayLevel,
    toggleNotificationCenter,
    restartSystem,
  };
}
