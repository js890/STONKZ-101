"use client";

import {
  Activity,
  BatteryFull,
  Bell,
  Calculator,
  ChevronRight,
  FileText,
  Folder,
  Landmark,
  Mail,
  Monitor,
  Power,
  Signal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppWindow, type AppId, windowTitles } from "@/components/Applications";
import { story } from "@/game/story";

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
];

export function Desktop() {
  const [stage, setStage] = useState<"boot" | "intro" | "desktop">("boot");
  const [introLine, setIntroLine] = useState(0);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(true);
  const [storyLine, setStoryLine] = useState<number | null>(null);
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

  function launch(id: AppId) {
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
  }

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
    launch("bank");
    setStoryLine(0);
  }

  if (stage === "boot") {
    return (
      <main className="boot-screen">
        <div className="boot-terminal" aria-label="Stonkz 101 startup screen">
          <div className="boot-topline">
            <span>VALE SYSTEMS</span>
            <span>PERSONAL COMPUTING · EST. PROBABLY</span>
          </div>
          <div className="boot-logo">
            <span className="logo-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <p className="eyebrow">A FINANCIAL LITERACY ADVENTURE</p>
            <h1>STONKZ <span>101</span></h1>
            <p className="boot-subtitle">A Million-Dollar Education</p>
          </div>
          <button className="start-button" onClick={() => setStage("intro")}>
            START SYSTEM <ChevronRight size={17} strokeWidth={2.5} />
          </button>
          <div className="boot-bottomline">
            <span>VERSION 1.0.0 · BUILD: QUESTIONABLE</span>
            <span>PRESSING START ACCEPTS NO TERMS</span>
          </div>
        </div>
        <p className="boot-caption"><span className="cursor-block" /> A suspiciously normal day begins...</p>
      </main>
    );
  }

  if (stage === "intro") {
    const lastLine = introLine === story.intro.length - 1;
    return (
      <main className="intro-screen">
        <div className="intro-window">
          <div className="window-titlebar intro-titlebar">
            <span><Monitor size={14} /> SYSTEM INTRODUCTION</span>
            <span className="titlebar-status">READ ONLY</span>
          </div>
          <div className="intro-content">
            <div className="chapter-stamp">USER PROFILE <span>01 / UNKNOWN</span></div>
            <div className="intro-copy" aria-live="polite">
              <p className="dialogue-index">DESKTOP NARRATOR · {String(introLine + 1).padStart(2, "0")}</p>
              <p className="intro-line">{story.intro[introLine]}</p>
            </div>
            <div className="intro-footer">
              <span>{String(introLine + 1).padStart(2, "0")} / {String(story.intro.length).padStart(2, "0")}</span>
              <button
                className="button-dark"
                onClick={() => (lastLine ? setStage("desktop") : setIntroLine((line) => line + 1))}
              >
                {lastLine ? "ENTER DESKTOP" : "CONTINUE"} <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
        <p className="intro-footnote">THIS COMPUTER IS NOT YOURS. PLEASE DON'T LOOK AT THE DOWNLOADS FOLDER.</p>
      </main>
    );
  }

  return (
    <main className="desktop-screen">
      <div className="desktop-wallpaper">
        <div className="desktop-topbar">
          <div className="system-brand"><span className="mini-logo">S</span> VALE OS <span className="brand-divider">/</span> PERSONAL</div>
          <div className="system-status">
            <span><Signal size={13} /> Connected to questionable Wi-Fi</span>
            <BatteryFull size={15} />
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
          <button className="desktop-icon" onClick={() => launch("sheet")}>
            <span className="app-icon paper"><FileText size={22} strokeWidth={1.8} /></span>
            <span>Formula_Cheat_Sheet.txt</span>
          </button>
          <button className="desktop-icon" onClick={() => launch("letter")}>
            <span className="app-icon folder"><Folder size={22} strokeWidth={1.8} /></span>
            <span>Uncle&apos;s files</span>
          </button>
        </div>

        <div className="desktop-note">
          <span className="note-kicker">MONDAY, APPARENTLY</span>
          <strong>Nothing to see here.</strong>
          <span>The desktop disagrees.</span>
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

        {storyLine !== null && (
          <div className="story-bar" role="status" aria-live="polite">
            <div className="story-label">INNER MONOLOGUE <span>CHAPTER 01</span></div>
            <p>{story.inheritance[storyLine]}</p>
            {storyLine < story.inheritance.length - 1 ? (
              <button
                className="story-next"
                onClick={() => setStoryLine((line) => (line === null ? 0 : line + 1))}
                aria-label="Continue inner monologue"
              >
                NEXT <ChevronRight size={15} />
              </button>
            ) : (
              <button className="story-next" onClick={() => setStoryLine(null)}>GOT IT <X size={14} /></button>
            )}
          </div>
        )}

        {notificationOpen && (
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
            <span className="taskbar-logo">S</span>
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
              setStoryLine(null);
              setIntroLine(0);
              setNotificationOpen(true);
              setStage("boot");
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
