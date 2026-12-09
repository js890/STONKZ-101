"use client";

import {
  Activity,
  ArrowDownLeft,
  BookOpen,
  Calculator,
  ChevronRight,
  CircleHelp,
  Cpu,
  FileText,
  Landmark,
  Mail,
  Minus,
  MoreHorizontal,
  X,
} from "lucide-react";
import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cheatSheet, story } from "@/game/story";

export type AppId = "bank" | "calculator" | "sheet" | "corddis" | "exchange" | "task-manager";

export const windowTitles: Record<AppId, string> = {
  bank: "BankyBank — Everyday account",
  calculator: "Calculator.exe",
  sheet: "Formula_Cheat_Sheet.txt",
  corddis: "Corddis",
  exchange: "StonkExchange",
  "task-manager": "Task Manager",
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
  useGrouping: false,
});

type WindowPosition = {
  left: number;
  top: number;
};

type ActiveWindowDrag = WindowPosition & {
  pointerId: number;
  startX: number;
  startY: number;
};

function constrainWindowPosition(
  left: number,
  top: number,
  width: number,
  height: number,
): WindowPosition {
  return {
    left: Math.max(0, Math.min(left, window.innerWidth - width)),
    top: Math.max(0, Math.min(top, window.innerHeight - height)),
  };
}

export function AppWindow({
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
  const windowRef = useRef<HTMLElement | null>(null);
  const activeDrag = useRef<ActiveWindowDrag | null>(null);
  const [position, setPosition] = useState<WindowPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function startWindowDrag(event: PointerEvent<HTMLElement>) {
    if (
      event.button !== 0 ||
      window.innerWidth <= 680 ||
      (event.target instanceof Element && event.target.closest("button"))
    ) {
      return;
    }

    const windowElement = windowRef.current;
    if (!windowElement) return;

    const bounds = windowElement.getBoundingClientRect();
    activeDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: bounds.left,
      top: bounds.top,
    };
    setPosition({ left: bounds.left, top: bounds.top });
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function moveWindow(event: PointerEvent<HTMLElement>) {
    const drag = activeDrag.current;
    const windowElement = windowRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !windowElement) return;

    const bounds = windowElement.getBoundingClientRect();
    setPosition(
      constrainWindowPosition(
        drag.left + event.clientX - drag.startX,
        drag.top + event.clientY - drag.startY,
        bounds.width,
        bounds.height,
      ),
    );
  }

  function finishWindowDrag(event: PointerEvent<HTMLElement>) {
    if (activeDrag.current?.pointerId !== event.pointerId) return;
    activeDrag.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function moveWindowWithKeyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget || window.innerWidth <= 680) return;

    const step = event.shiftKey ? 30 : 10;
    const movement = {
      ArrowDown: [0, step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
    }[event.key];
    if (!movement || !windowRef.current) return;

    const bounds = windowRef.current.getBoundingClientRect();
    const currentPosition = position ?? { left: bounds.left, top: bounds.top };
    setPosition(
      constrainWindowPosition(
        currentPosition.left + movement[0],
        currentPosition.top + movement[1],
        bounds.width,
        bounds.height,
      ),
    );
    onFocus();
    event.preventDefault();
  }

  return (
    <section
      ref={windowRef}
      className={`app-window window-${id}${position ? " has-moved" : ""}${isDragging ? " is-dragging" : ""}`}
      style={{
        zIndex: order,
        ...(position
          ? {
              left: `${position.left}px`,
              top: `${position.top}px`,
              right: "auto",
              bottom: "auto",
              transform: "none",
            }
          : {}),
      }}
      role="dialog"
      aria-label={title}
      onPointerDown={onFocus}
    >
      <header
        className="window-titlebar"
        tabIndex={0}
        aria-label={`Move ${title} window with arrow keys`}
        aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
        onKeyDown={moveWindowWithKeyboard}
        onPointerDown={startWindowDrag}
        onPointerMove={moveWindow}
        onPointerUp={finishWindowDrag}
        onPointerCancel={finishWindowDrag}
      >
        <span><AppGlyph id={id} /> {title}</span>
        <div className="window-controls">
          <button onClick={onMinimize} aria-label={`Minimize ${title}`}><Minus size={13} /></button>
          <button onClick={onClose} aria-label={`Close ${title}`}><X size={13} /></button>
        </div>
      </header>
      <div className="window-body"><AppContent id={id} /></div>
      <footer className="window-status"><span>OSN&apos;T APPLICATION</span><MoreHorizontal size={15} /></footer>
    </section>
  );
}

function AppGlyph({ id }: { id: AppId }) {
  const Icon = id === "bank" ? Landmark : id === "calculator" ? Calculator : id === "sheet" ? FileText : id === "corddis" ? Mail : id === "task-manager" ? Cpu : Activity;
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
          <span>USD · Spend responsibly - or at least convincingly.</span>
        </div>
        <div className="transactions-heading"><strong>Recent activity</strong><span>JUST NOW</span></div>
        <div className="transaction-row">
          <span className="transaction-icon"><ArrowDownLeft size={17} /></span>
          <span className="transaction-info"><strong>{story.transaction.description}</strong><span>{story.transaction.date} · REF {story.transaction.reference}</span></span>
          <strong className="transaction-amount">+{money.format(story.transaction.amount)}</strong>
        </div>
        <div className="bank-footnote"><CircleHelp size={14} /> Unexpected? You may want to sit down.</div>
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
        <p className="sheet-warning">These formulas are tools - not financial advice. Your professor requested that sentence.</p>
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
        <p>No real-money trading here. The market runs on fictional prices and outcomes. Your actual money is safer on this side of the screen.</p>
        <div className="exchange-empty"><Activity size={20} /><span>MARKET DATA NOT AVAILABLE</span><small>Try again after the opening story.</small></div>
      </div>
    );
  }

  if (id === "task-manager") {
    return (
      <div className="exchange-app">
        <div className="exchange-top">
          <span className="app-eyebrow">SYSTEM UTILITY</span>
          <span className="market-closed">● PREVIEW</span>
        </div>
        <h2>Task Manager</h2>
        <p>Replay controls are planned for a future update. For now this utility is still getting its processes in order.</p>
        <div className="exchange-empty">
          <Cpu size={20} />
          <span>TASK MANAGER OFFLINE</span>
          <small>No processes to inspect yet.</small>
        </div>
      </div>
    );
  }

  const exhaustive: never = id;
  return exhaustive;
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
