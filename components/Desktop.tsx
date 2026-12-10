"use client";

import {
  BatteryFull,
  Bell,
  ChevronRight,
  Cpu,
  Landmark,
  Mail,
  Power,
  Signal,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import {
  AppWindow,
  type AppId,
  type BankTransactionTimes,
  windowTitles,
} from "@/components/Applications";
import {
  initialGameProgression,
  progressionReducer,
  type GameProgression,
} from "@/game/progression";
import { story, type LevelAnswer } from "@/game/story";
import favicon from "@/app/Favicon.jpeg";

type WindowState = {
  id: AppId;
  minimized: boolean;
  order: number;
};

type SystemUpdate = {
  title: string;
  detail: string;
  target: AppId;
};

function formatComputerTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatComputerTimestamp(date: Date): string {
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const dateLabel = isToday
    ? "TODAY"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
        .format(date)
        .toUpperCase();

  return `${dateLabel} · ${formatComputerTime(date)}`;
}

const emptyBankTransactionTimes: BankTransactionTimes = {
  inheritance: "",
  theft: "",
  reward: "",
};

function getIdleSystemUpdate(progression: GameProgression): SystemUpdate {
  if (progression.inheritanceStatus === "pending") {
    return {
      title: "BankyBank has a new deposit.",
      detail: "Open BankyBank to review the inheritance.",
      target: "bank",
    };
  }

  if (progression.inheritanceStatus === "active") {
    return {
      title: "Your inheritance thoughts are waiting.",
      detail: "Return to BankyBank to continue.",
      target: "bank",
    };
  }

  if (progression.levelStatus === "available") {
    return {
      title: "Your first Corddis message is waiting.",
      detail: "Open Corddis to begin Level 01.",
      target: "corddis",
    };
  }

  if (progression.levelStatus === "conversation" || progression.levelStatus === "active") {
    return {
      title: "The Level 01 conversation is still open.",
      detail: "Return to Corddis to continue.",
      target: "corddis",
    };
  }

  return {
    title: "Level 01 is on record.",
    detail: "Open Task Manager to replay it.",
    target: "task-manager",
  };
}

const apps: { id: AppId; label: string; icon: typeof Landmark; color: string }[] = [
  { id: "bank", label: "BankyBank", icon: Landmark, color: "mint" },
  { id: "corddis", label: "Corddis", icon: Mail, color: "blue" },
  { id: "task-manager", label: "Task Manager", icon: Cpu, color: "blue" },
];

export function Desktop() {
  const [progression, dispatchProgression] = useReducer(
    progressionReducer,
    initialGameProgression,
  );
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(true);
  const [activityVersion, setActivityVersion] = useState(0);
  const [systemUpdate, setSystemUpdate] = useState<SystemUpdate | null>(null);
  const [clock, setClock] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [bankTransactionTimes, setBankTransactionTimes] =
    useState<BankTransactionTimes>(emptyBankTransactionTimes);

  function recordProgressionEvent() {
    setActivityVersion((version) => version + 1);
    setSystemUpdate(null);
  }

  useEffect(() => {
    const updateClock = () => setClock(formatComputerTime(new Date()));
    const updateDate = () =>
      setDateLabel(
        new Intl.DateTimeFormat("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
          .format(new Date())
          .toUpperCase(),
      );
    updateClock();
    updateDate();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progression.stage !== "desktop") return;
    const timer = window.setTimeout(
      () => setSystemUpdate(getIdleSystemUpdate(progression)),
      120_000,
    );
    return () => window.clearTimeout(timer);
  }, [activityVersion, progression]);

  useEffect(() => {
    if (!systemUpdate) return;
    const timer = window.setTimeout(() => setSystemUpdate(null), 30_000);
    return () => window.clearTimeout(timer);
  }, [systemUpdate]);

  const visibleWindows = useMemo(
    () => windows.filter((appWindow) => !appWindow.minimized).sort((a, b) => a.order - b.order),
    [windows],
  );

  const launch = useCallback((id: AppId) => {
    setWindows((current) => {
      const topOrder = current.reduce((top, item) => Math.max(top, item.order), 0);
      const existing = current.find((item) => item.id === id);
      if (existing) {
        return current.map((item) =>
          item.id === id ? { ...item, minimized: false, order: topOrder + 1 } : item,
        );
      }
      return [...current, { id, minimized: false, order: topOrder + 1 }];
    });
    setNotificationOpen(false);
  }, []);

  useEffect(() => {
    if (progression.stage === "desktop" && progression.inheritanceStatus === "active") {
      launch("bank");
    }
  }, [launch, progression.inheritanceStatus, progression.stage]);

  function focus(id: AppId) {
    setWindows((current) => {
      const topOrder = current.reduce((top, item) => Math.max(top, item.order), 0);
      return current.map((item) => (item.id === id ? { ...item, order: topOrder + 1 } : item));
    });
  }

  function minimize(id: AppId) {
    setWindows((current) =>
      current.map((item) => (item.id === id ? { ...item, minimized: true } : item)),
    );
  }

  function close(id: AppId) {
    setWindows((current) => current.filter((item) => item.id !== id));
  }

  function openInheritance() {
    recordProgressionEvent();
    dispatchProgression({ type: "OPEN_INHERITANCE" });
  }

  function openCorddisNotification() {
    recordProgressionEvent();
    launch("corddis");
  }

  function openSystemUpdate() {
    if (!systemUpdate) return;
    const target = systemUpdate.target;
    recordProgressionEvent();
    if (progression.inheritanceStatus === "pending" && target === "bank") {
      dispatchProgression({ type: "OPEN_INHERITANCE" });
      launch("bank");
      return;
    }
    launch(target);
  }

  function advanceInheritance() {
    const completesInheritance =
      progression.inheritanceLine === story.inheritance.length - 1;
    recordProgressionEvent();
    dispatchProgression({
      type: "ADVANCE_INHERITANCE",
      lineCount: story.inheritance.length,
    });
    if (completesInheritance) {
      const theftTime = formatComputerTimestamp(new Date());
      setBankTransactionTimes((times) => ({
        ...times,
        theft: theftTime,
      }));
      setNotificationOpen(true);
    }
  }

  function startSystem() {
    setBankTransactionTimes({
      ...emptyBankTransactionTimes,
      inheritance: formatComputerTimestamp(new Date()),
    });
    dispatchProgression({ type: "START" });
  }

  function startLevel() {
    recordProgressionEvent();
    dispatchProgression({ type: "START_LEVEL" });
  }

  function advanceLevelDialogue() {
    recordProgressionEvent();
    dispatchProgression({
      type: "ADVANCE_LEVEL_DIALOGUE",
      dialogueCount: story.firstLevel.dialogue.length,
    });
  }

  function answerLevel(answer: LevelAnswer) {
    const isFirstCompletion = !progression.levelCompleted;
    recordProgressionEvent();
    dispatchProgression({ type: "ANSWER_LEVEL", answer });
    if (isFirstCompletion && answer === "switch") {
      const rewardTime = formatComputerTimestamp(new Date());
      setBankTransactionTimes((times) => ({
        ...times,
        reward: rewardTime,
      }));
    }
    if (isFirstCompletion) {
      setSystemUpdate({
        title: "Level 01 complete.",
        detail: "Task Manager can replay completed levels.",
        target: "task-manager",
      });
    }
  }

  function replayLevel() {
    recordProgressionEvent();
    dispatchProgression({ type: "REPLAY_LEVEL" });
    launch("corddis");
  }

  if (progression.stage === "boot") {
    return (
      <main className="boot-screen">
        <div className="boot-terminal" aria-label="Stonkz 101 startup screen">
          <div className="boot-topline">
            <span>OSN&apos;T SYSTEMS</span>
            <span>PERSONAL COMPUTING · BUILD 01</span>
          </div>
          <div className="boot-logo">
            <Image className="boot-brand-image" src={favicon} alt="" priority />
            <p className="eyebrow">A MATH-MINDED FINANCIAL ADVENTURE</p>
            <h1>STONKZ <span>101</span></h1>
            <p className="boot-subtitle">A Million-Dollar Education</p>
          </div>
          <button className="start-button" onClick={startSystem}>
            START SYSTEM <ChevronRight size={17} strokeWidth={2.5} />
          </button>
          <div className="boot-bottomline">
            <span>VERSION 1.0.0 · BUILD: QUESTIONABLE</span>
            <span>NO TERMS. NO REFUNDS.</span>
          </div>
        </div>
        <p className="boot-caption">A suspiciously normal day begins...</p>
      </main>
    );
  }

  return (
    <main className="desktop-screen">
      <div className="desktop-wallpaper">
        <div className="desktop-topbar">
          <div className="system-brand">
            <Image className="mini-logo" src={favicon} alt="" />
            <strong>OSn&apos;t</strong>
            <span className="brand-divider">/</span>
            <span>PERSONAL SYSTEM</span>
          </div>
          <div className="system-status">
            <span><Signal size={13} /> NETWORK CONNECTED</span>
            <BatteryFull size={15} aria-label="Battery full" />
            <span>{clock || "--:--"}</span>
          </div>
        </div>

        <div className="desktop-icons" aria-label="Desktop applications">
          {apps.map(({ id, label, icon: Icon, color }) => (
            <button className="desktop-icon" key={id} onClick={() => launch(id)}>
              <span className={`app-icon ${color}`}><Icon size={22} strokeWidth={1.8} /></span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {systemUpdate && (
          <button
            className="desktop-note"
            onClick={openSystemUpdate}
            aria-live="polite"
            aria-label={`${systemUpdate.title} ${systemUpdate.detail}`}
          >
            <span className="note-kicker">SYSTEM UPDATE · {clock || "NOW"}</span>
            <strong>{systemUpdate.title}</strong>
            <span>{systemUpdate.detail}</span>
          </button>
        )}

        {visibleWindows.map((appWindow) => (
          <AppWindow
            key={appWindow.id}
            id={appWindow.id}
            title={windowTitles[appWindow.id]}
            order={appWindow.order}
            onFocus={() => focus(appWindow.id)}
            onMinimize={() => minimize(appWindow.id)}
            onClose={() => close(appWindow.id)}
            bankTransactionTimes={bankTransactionTimes}
            levelStatus={progression.levelStatus}
            dialogueLine={progression.dialogueLine}
            levelAnswer={progression.levelAnswer}
            firstLevelAnswer={progression.firstLevelAnswer}
            levelCompleted={progression.levelCompleted}
            isReplaying={progression.isReplaying}
            onStartLevel={startLevel}
            onAdvanceDialogue={advanceLevelDialogue}
            onAnswerLevel={answerLevel}
            onReplayLevel={replayLevel}
          />
        ))}

        {progression.inheritanceStatus === "active" && (
          <div className="story-bar" role="status" aria-live="polite">
            <div className="story-label">Thinking: <span>INHERITANCE</span></div>
            <p>{story.inheritance[progression.inheritanceLine]}</p>
            {progression.inheritanceLine < story.inheritance.length - 1 ? (
              <button
                className="story-next"
                onClick={advanceInheritance}
                aria-label="Continue thinking"
              >
                NEXT <ChevronRight size={15} />
              </button>
            ) : (
              <button
                className="story-next"
                onClick={advanceInheritance}
              >
                GOT IT <ChevronRight size={14} />
              </button>
            )}
          </div>
        )}

        {notificationOpen &&
          !systemUpdate &&
          (progression.inheritanceStatus === "pending" ||
            progression.levelStatus === "available") && (
          <button
            className="notification-card"
            onClick={
              progression.inheritanceStatus === "pending"
                ? openInheritance
                : openCorddisNotification
            }
          >
            <span className="notification-app">
              {progression.inheritanceStatus === "pending" ? (
                <Landmark size={17} />
              ) : (
                <Mail size={17} />
              )}
            </span>
            <span className="notification-copy">
              <span className="notification-source">
                {progression.inheritanceStatus === "pending" ? "BANKYBANK" : "CORDDIS"}
                <span>NOW</span>
              </span>
              <strong>
                {progression.inheritanceStatus === "pending"
                  ? "Deposit received: $1,000,000.00"
                  : "Level 1 is ready: The Door Problem"}
              </strong>
              <span>
                {progression.inheritanceStatus === "pending"
                  ? "From R. Vale · Tap to review transaction"
                  : "A new message · Tap to open Corddis"}
              </span>
            </span>
            <ChevronRight size={17} className="notification-chevron" />
          </button>
        )}

        <div className="taskbar">
          <button className="taskbar-start" onClick={() => setNotificationOpen((open) => !open)} aria-label="Toggle notification center">
            <Image className="taskbar-logo" src={favicon} alt="" />
          </button>
          <div className="taskbar-divider" />
          <div className="taskbar-apps">
            {apps.map(({ id, label, icon: Icon, color }) => {
              const isOpen = windows.some((item) => item.id === id);
              return (
                <button className={`taskbar-app ${isOpen ? "is-open" : ""}`} key={id} onClick={() => launch(id)} aria-label={`Open ${label}`}>
                  <span className={`task-icon ${color}`}><Icon size={17} /></span>
                  {isOpen && <span className="taskbar-app-name">{label}</span>}
                </button>
              );
            })}
          </div>
          <div className="taskbar-spacer" />
          <button className="taskbar-notifications" onClick={() => setNotificationOpen((open) => !open)} aria-label="Notifications">
            <Bell size={17} />
            <span className="notification-dot" />
          </button>
          <div className="taskbar-time">{clock || "--:--"}<span>{dateLabel || "TODAY"}</span></div>
          <button
            className="taskbar-power"
            onClick={() => {
              setWindows([]);
              setNotificationOpen(true);
              setBankTransactionTimes(emptyBankTransactionTimes);
              recordProgressionEvent();
              dispatchProgression({ type: "RESTART" });
            }}
            aria-label="Restart system"
          >
            <Power size={16} />
          </button>
        </div>
      </div>
    </main>
  );
}
