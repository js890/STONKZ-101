"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  initialGameProgression,
  progressionReducer,
} from "@/game/progression";
import {
  loadSavedGame,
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

  const launch = useCallback((id: AppId) => {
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
    if (progression.stage === "desktop" && progression.inheritanceStatus === "active") {
      launch("bank");
    }
  }, [launch, progression.inheritanceStatus, progression.stage]);

  useEffect(() => {
    if (!saveReady || progression.stage !== "desktop") return;

    const snapshot: SavedGame = {
      version: 1,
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

  const openInheritance = useCallback(() => {
    dispatchProgression({ type: "OPEN_INHERITANCE" });
  }, []);

  const openNotification = useCallback(
    (notification: DesktopNotification) => {
      setNotifications((current) =>
        current.filter((item) => item.id !== notification.id),
      );
      if (
        notification.target === "bank" &&
        progression.inheritanceStatus === "pending"
      ) {
        openInheritance();
      }
      launch(notification.target);
    },
    [launch, openInheritance, progression.inheritanceStatus],
  );

  const advanceInheritance = useCallback(() => {
    const recordsTheft =
      progression.inheritanceLine === story.theftAfterInheritanceLine;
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
    dispatchProgression({
      type: "ADVANCE_ENDING",
      endingLineCount:
        story.firstLevel.endings.switch.innerMonologue.length,
      installBeforeLine: story.firstLevel.bankyBankVipInstallLine,
    });
  }, []);

  const answerLevel = useCallback(
    (answer: LevelAnswer) => {
      const isFirstCompletion = !progression.levelCompleted;
      dispatchProgression({ type: "ANSWER_LEVEL", answer });
      if (isFirstCompletion && answer === "switch") {
        setBankTransactionTimes((times) => ({
          ...times,
          reward: formatComputerTimestamp(new Date()),
        }));
      }
      if (isFirstCompletion) {
        addNotification(notificationEvents.firstLevelCompleted);
      }
    },
    [addNotification, progression.levelCompleted],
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
    answerLevel,
    replayLevel,
    toggleNotificationCenter,
    restartSystem,
  };
}
