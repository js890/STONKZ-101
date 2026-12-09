"use client";

import {
  Activity,
  BatteryFull,
  Bell,
  Calculator,
  ChevronRight,
  Cpu,
  FileText,
  Landmark,
  Mail,
  Monitor,
  Power,
  Signal,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { AppWindow, type AppId, windowTitles } from "@/components/Applications";
import {
  initialGameProgression,
  progressionReducer,
} from "@/game/progression";
import { story } from "@/game/story";
import favicon from "@/app/Favicon.jpeg";

type WindowState = {
  id: AppId;
  minimized: boolean;
  order: number;
};

const apps: { id: AppId; label: string; icon: typeof Landmark; color: string }[] = [
  { id: "bank", label: "BankyBank", icon: Landmark, color: "mint" },
  { id: "calculator", label: "Calculator.exe", icon: Calculator, color: "orange" },
  { id: "corddis", label: "Corddis", icon: Mail, color: "blue" },
  { id: "exchange", label: "StonkExchange", icon: Activity, color: "pink" },
  { id: "task-manager", label: "Task Manager", icon: Cpu, color: "blue" },
];

export function Desktop() {
  const [progression, dispatchProgression] = useReducer(
    progressionReducer,
    initialGameProgression,
  );
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(true);
  const [clock, setClock] = useState("");
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    const updateClock = () =>
      setClock(
        new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date()),
      );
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
    dispatchProgression({ type: "OPEN_INHERITANCE" });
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
            <p className="eyebrow">A FINANCIAL LITERACY ADVENTURE</p>
            <h1>STONKZ <span>101</span></h1>
            <p className="boot-subtitle">A Million-Dollar Education</p>
          </div>
          <button className="start-button" onClick={() => dispatchProgression({ type: "START" })}>
            START SYSTEM <ChevronRight size={17} strokeWidth={2.5} />
          </button>
          <div className="boot-bottomline">
            <span>VERSION 1.0.0 · BUILD: QUESTIONABLE</span>
            <span>NO TERMS. NO REFUNDS.</span>
          </div>
        </div>
        <p className="boot-caption"><span className="cursor-block" /> A suspiciously normal day begins...</p>
      </main>
    );
  }

  if (progression.stage === "intro") {
    const lastLine = progression.introLine === story.intro.length - 1;
    const profileProgress =
      `${String(progression.introLine + 1).padStart(2, "0")}/${String(story.intro.length).padStart(2, "0")}`;
    return (
      <main className="intro-screen">
        <div className="intro-window">
          <div className="window-titlebar intro-titlebar">
            <span><Monitor size={14} /> OSN&apos;T SYSTEM INTRODUCTION</span>
            <span className="titlebar-status">READ ONLY</span>
          </div>
          <div className="intro-content">
            <div className="chapter-stamp">USER PROFILE <span>{profileProgress}</span></div>
            <div className="intro-copy" aria-live="polite">
              <p className="dialogue-index">DESKTOP NARRATOR · {String(progression.introLine + 1).padStart(2, "0")}</p>
              <p className="intro-line">{story.intro[progression.introLine]}</p>
            </div>
            <div className="intro-footer">
              <span>{profileProgress}</span>
              <button
                className="button-dark"
                onClick={() =>
                  dispatchProgression({
                    type: "ADVANCE_INTRO",
                    lineCount: story.intro.length,
                  })
                }
              >
                {lastLine ? "ENTER DESKTOP" : "CONTINUE"} <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
        <p className="intro-footnote">OSN&apos;T PERSONAL SYSTEM</p>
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
            <span>{clock || "9:41 AM"}</span>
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

        <button className="desktop-icon desktop-icon-sheet" onClick={() => launch("sheet")}>
          <span className="app-icon paper"><FileText size={22} strokeWidth={1.8} /></span>
          <span>Formula_Cheat_Sheet.txt</span>
        </button>

        <div className="desktop-note">
          <span className="note-kicker">SYSTEM UPDATE · 09:41</span>
          <strong>One new deposit.</strong>
          <span>BankyBank has something to show you.</span>
        </div>

        {visibleWindows.map((appWindow) => (
          <AppWindow
            key={appWindow.id}
            id={appWindow.id}
            title={windowTitles[appWindow.id]}
            order={appWindow.order}
            onFocus={() => focus(appWindow.id)}
            onMinimize={() => minimize(appWindow.id)}
            onClose={() => close(appWindow.id)}
          />
        ))}

        {progression.inheritanceStatus === "active" && (
          <div className="story-bar" role="status" aria-live="polite">
            <div className="story-label">Thinking: <span>CHAPTER 01</span></div>
            <p>{story.inheritance[progression.inheritanceLine]}</p>
            {progression.inheritanceLine < story.inheritance.length - 1 ? (
              <button
                className="story-next"
                onClick={() =>
                  dispatchProgression({
                    type: "ADVANCE_INHERITANCE",
                    lineCount: story.inheritance.length,
                  })
                }
                aria-label="Continue thinking"
              >
                NEXT <ChevronRight size={15} />
              </button>
            ) : (
              <button
                className="story-next"
                onClick={() =>
                  dispatchProgression({
                    type: "ADVANCE_INHERITANCE",
                    lineCount: story.inheritance.length,
                  })
                }
              >
                GOT IT <X size={14} />
              </button>
            )}
          </div>
        )}

        {notificationOpen && progression.inheritanceStatus === "pending" && (
          <button className="notification-card" onClick={openInheritance}>
            <span className="notification-app"><Landmark size={17} /></span>
            <span className="notification-copy">
              <span className="notification-source">BANKYBANK <span>NOW</span></span>
              <strong>Deposit received: $1,000,000.00</strong>
              <span>Estate of R. Vale · Tap to review transaction</span>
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
            {apps.slice(0, 3).map(({ id, label, icon: Icon, color }) => {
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
          <div className="taskbar-time">{clock || "9:41 AM"}<span>{dateLabel || "TODAY"}</span></div>
          <button
            className="taskbar-power"
            onClick={() => {
              setWindows([]);
              setNotificationOpen(true);
              dispatchProgression({
                type: "RESTART",
                inheritanceLineCount: story.inheritance.length,
              });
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
