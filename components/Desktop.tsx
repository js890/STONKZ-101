"use client";

import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  BatteryFull,
  Bell,
  BookOpen,
  Calculator,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
  Folder,
  Landmark,
  Mail,
  Minus,
  Monitor,
  MoreHorizontal,
  Power,
  Signal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cheatSheet, story } from "@/game/story";

type AppId = "bank" | "calculator" | "sheet" | "corddis" | "exchange" | "letter";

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

const windowTitles: Record<AppId, string> = {
  bank: "BankyBank — Everyday account",
  calculator: "Calculator.exe",
  sheet: "Formula_Cheat_Sheet.txt",
  corddis: "Corddis",
  exchange: "StonkExchange",
  letter: "A file called READ_ME_FIRST.txt",
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function Desktop() {
  const [stage, setStage] = useState<"boot" | "intro" | "desktop">("boot");
  const [introLine, setIntroLine] = useState(0);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(true);
  const [storyLine, setStoryLine] = useState<number | null>(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const updateClock = () =>
      setClock(
        new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date()),
      );
    updateClock();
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
          <div className="taskbar-time">{clock || "9:41 AM"}<span>MON, OCT 14</span></div>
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

function AppWindow({
  id,
  title,
  order,
  onFocus,
  onMinimize,
  onClose,
}: {
  id: AppId;
  title: string;
  order: number;
  onFocus: () => void;
  onMinimize: () => void;
  onClose: () => void;
}) {
  return (
    <section
      className={`app-window window-${id}`}
      style={{ zIndex: order }}
      role="dialog"
      aria-label={title}
      onMouseDown={onFocus}
    >
      <header className="window-titlebar">
        <span><AppGlyph id={id} /> {title}</span>
        <div className="window-controls">
          <button onClick={onMinimize} aria-label={`Minimize ${title}`}><Minus size={13} /></button>
          <button onClick={onClose} aria-label={`Close ${title}`}><X size={13} /></button>
        </div>
      </header>
      <div className="window-body"><AppContent id={id} /></div>
      <footer className="window-status"><span>VALE OS APPLICATION</span><MoreHorizontal size={15} /></footer>
    </section>
  );
}

function AppGlyph({ id }: { id: AppId }) {
  const Icon = id === "bank" ? Landmark : id === "calculator" ? Calculator : id === "sheet" || id === "letter" ? FileText : id === "corddis" ? Mail : Activity;
  return <Icon size={14} />;
}

function AppContent({ id }: { id: AppId }) {
  if (id === "bank") {
    return (
      <div className="bank-app">
        <div className="bank-heading">
          <div><span className="app-eyebrow">EVERYDAY ACCOUNT</span><h2>Good morning.</h2></div>
          <span className="account-tag">•• 0412</span>
        </div>
        <div className="balance-card">
          <span>AVAILABLE BALANCE</span>
          <strong>{money.format(story.transaction.amount)}</strong>
          <span>USD · Spend responsibly, or at least convincingly.</span>
        </div>
        <div className="transactions-heading"><strong>Recent activity</strong><span>JUST NOW</span></div>
        <div className="transaction-row">
          <span className="transaction-icon"><ArrowDownLeft size={17} /></span>
          <span className="transaction-info"><strong>{story.transaction.description}</strong><span>{story.transaction.date} · REF {story.transaction.reference}</span></span>
          <strong className="transaction-amount">+{money.format(story.transaction.amount)}</strong>
        </div>
        <div className="bank-footnote"><CircleHelp size={14} /> If you weren&apos;t expecting this, you may want to sit down.</div>
      </div>
    );
  }

  if (id === "calculator") return <CalculatorApp />;

  if (id === "sheet") {
    return (
      <div className="sheet-app">
        <div className="document-heading"><BookOpen size={18} /><div><span>FINANCE 101 · QUICK REFERENCE</span><strong>Formulas worth remembering</strong></div></div>
        {cheatSheet.map((item) => (
          <div className="formula-row" key={item.formula}>
            <strong>{item.formula}</strong><code>{item.expression}</code><p>{item.explanation}</p>
          </div>
        ))}
        <p className="sheet-warning">These formulas are tools, not financial advice. Your professor would like this sentence included.</p>
      </div>
    );
  }

  if (id === "corddis") {
    return (
      <div className="chat-app">
        <div className="chat-header"><span className="chat-avatar">M</span><span><strong>Mark H.</strong><small>probably online</small></span><MoreHorizontal size={18} /></div>
        <div className="chat-date">TODAY · 9:38 AM</div>
        <div className="message received">You will not believe what I just found. A guaranteed investment opportunity.</div>
        <div className="message received">Only need to get in before Friday. My cousin knows a guy.</div>
        <div className="message sent">Those are several phrases I was specifically taught to question.</div>
        <div className="chat-compose"><span>Message Mark...</span><ChevronRight size={17} /></div>
      </div>
    );
  }

  if (id === "exchange") {
    return (
      <div className="exchange-app">
        <div className="exchange-top"><span className="app-eyebrow">MARKET SIMULATOR</span><span className="market-closed">● SIMULATION PAUSED</span></div>
        <h2>The market can wait.</h2>
        <p>No real-money trading here. When the market opens, all prices and outcomes are fictional. Your actual money is safer on this side of the screen.</p>
        <div className="exchange-empty"><Activity size={20} /><span>MARKET DATA NOT AVAILABLE</span><small>Try again after the opening story.</small></div>
      </div>
    );
  }

  return (
    <div className="letter-app">
      <div className="letter-toolbar"><span>TEXT DOCUMENT</span><span>1 KB</span></div>
      <p className="letter-to">To whoever is still using my computer,</p>
      <p>If you are reading this, I am presumably dead, or you have finally learned how to open a text file. Either way, congratulations.</p>
      <p>There is something important I meant to tell you about the money. I have left a note with the solicitor. Start with the bank statement, not with anyone who says the word “guaranteed.”</p>
      <p className="letter-signoff">— Uncle R.</p>
    </div>
  );
}

function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [replaceDisplay, setReplaceDisplay] = useState(false);

  function inputDigit(value: string) {
    setDisplay((current) => {
      if (replaceDisplay) {
        setReplaceDisplay(false);
        return value === "." ? "0." : value;
      }
      if (value === "." && current.includes(".")) return current;
      return current === "0" && value !== "." ? value : current + value;
    });
  }

  function calculate(left: number, right: number, op: string) {
    if (op === "+") return left + right;
    if (op === "−") return left - right;
    if (op === "×") return left * right;
    return right === 0 ? NaN : left / right;
  }

  function chooseOperation(op: string) {
    const current = Number(display);
    if (stored !== null && operation && !replaceDisplay) {
      const result = calculate(stored, current, operation);
      setDisplay(Number.isFinite(result) ? String(Number(result.toFixed(8))) : "ERROR");
      setStored(Number.isFinite(result) ? result : null);
    } else {
      setStored(current);
    }
    setOperation(op);
    setReplaceDisplay(true);
  }

  function equals() {
    if (stored === null || !operation) return;
    const result = calculate(stored, Number(display), operation);
    setDisplay(Number.isFinite(result) ? String(Number(result.toFixed(8))) : "ERROR");
    setStored(null);
    setOperation(null);
    setReplaceDisplay(true);
  }

  const buttons = ["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "="];
  return (
    <div className="calculator-app">
      <div className="calculator-display"><span>CALCULATOR.EXE</span><strong aria-live="polite">{display}</strong></div>
      <div className="calculator-grid">
        {buttons.map((button) => (
          <button
            key={button}
            className={`${["÷", "×", "−", "+", "="].includes(button) ? "operator" : ""} ${button === "0" ? "zero" : ""}`}
            onClick={() => {
              if (button === "C") {
                setDisplay("0");
                setStored(null);
                setOperation(null);
                setReplaceDisplay(false);
              } else if (button === "±") {
                setDisplay((current) => String(Number(current) * -1));
              } else if (button === "%") {
                setDisplay((current) => String(Number(current) / 100));
              } else if (["÷", "×", "−", "+"].includes(button)) {
                chooseOperation(button);
              } else if (button === "=") {
                equals();
              } else {
                inputDigit(button);
              }
            }}
            aria-label={button === "=" ? "Equals" : button}
          >
            {button}
          </button>
        ))}
      </div>
    </div>
  );
}
