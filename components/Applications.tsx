"use client";

import {
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  CircleHelp,
  Cpu,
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
import type { LevelStatus } from "@/game/progression";
import { story, type LevelAnswer } from "@/game/story";

export type AppId = "bank" | "corddis" | "task-manager";

export const windowTitles: Record<AppId, string> = {
  bank: "BankyBank — Everyday account",
  corddis: "Corddis",
  "task-manager": "Task Manager",
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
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
  levelStatus,
  levelAnswer,
  firstLevelAnswer,
  levelCompleted,
  onStartLevel,
  onAnswerLevel,
  onReplayLevel,
}: {
  id: AppId;
  title: string;
  order: number;
  onFocus: () => void;
  onMinimize: () => void;
  onClose: () => void;
  levelStatus: LevelStatus;
  levelAnswer: LevelAnswer | null;
  firstLevelAnswer: LevelAnswer | null;
  levelCompleted: boolean;
  onStartLevel: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
  onReplayLevel: () => void;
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
      <div className="window-body">
        <AppContent
          id={id}
          levelStatus={levelStatus}
          levelAnswer={levelAnswer}
          firstLevelAnswer={firstLevelAnswer}
          levelCompleted={levelCompleted}
          onStartLevel={onStartLevel}
          onAnswerLevel={onAnswerLevel}
          onReplayLevel={onReplayLevel}
        />
      </div>
      <footer className="window-status"><span>OSN&apos;T APPLICATION</span><MoreHorizontal size={15} /></footer>
    </section>
  );
}

function AppGlyph({ id }: { id: AppId }) {
  const Icon = id === "bank" ? Landmark : id === "corddis" ? Mail : Cpu;
  return <Icon size={14} />;
}

function AppContent({
  id,
  levelStatus,
  levelAnswer,
  firstLevelAnswer,
  levelCompleted,
  onStartLevel,
  onAnswerLevel,
  onReplayLevel,
}: {
  id: AppId;
  levelStatus: LevelStatus;
  levelAnswer: LevelAnswer | null;
  firstLevelAnswer: LevelAnswer | null;
  levelCompleted: boolean;
  onStartLevel: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
  onReplayLevel: () => void;
}) {
  if (id === "bank") {
    return (
      <BankApp
        levelStatus={levelStatus}
        firstLevelAnswer={firstLevelAnswer}
      />
    );
  }

  if (id === "corddis") {
    return (
      <CorddisApp
        levelStatus={levelStatus}
        levelAnswer={levelAnswer}
        onStartLevel={onStartLevel}
        onAnswerLevel={onAnswerLevel}
      />
    );
  }

  if (id === "task-manager") {
    return (
      <TaskManagerApp
        levelCompleted={levelCompleted}
        onReplayLevel={onReplayLevel}
      />
    );
  }

  const exhaustive: never = id;
  return exhaustive;
}

function BankApp({
  levelStatus,
  firstLevelAnswer,
}: {
  levelStatus: LevelStatus;
  firstLevelAnswer: LevelAnswer | null;
}) {
  const theftIsRecorded = levelStatus !== "locked";
  const theftWasRecovered = firstLevelAnswer === "switch";
  const balance =
    story.transaction.amount -
    (theftIsRecorded && !theftWasRecovered ? story.firstLevel.stolenAmount : 0);

  return (
    <div className="bank-app">
      <div className="bank-heading">
        <div><span className="app-eyebrow">EVERYDAY ACCOUNT</span><h2>Good morning.</h2></div>
        <span className="account-tag">•• 0412</span>
      </div>
      <div className="balance-card">
        <span>AVAILABLE BALANCE</span>
        <strong>{money.format(balance)}</strong>
        <span>USD · Spend responsibly - or at least convincingly.</span>
      </div>
      <div className="transactions-heading"><strong>Recent activity</strong><span>JUST NOW</span></div>
      <div className="transaction-row">
        <span className="transaction-icon"><ArrowDownLeft size={17} /></span>
        <span className="transaction-info"><strong>{story.transaction.description}</strong><span>{story.transaction.date} · REF {story.transaction.reference}</span></span>
        <strong className="transaction-amount">+{money.format(story.transaction.amount)}</strong>
      </div>
      {theftIsRecorded && (
        <div className="transaction-row">
          <span className="transaction-icon">
            {theftWasRecovered ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
          </span>
          <span className="transaction-info">
            <strong>{theftWasRecovered ? "Corddis challenge — recovered" : "Unrecognized transfer"}</strong>
            <span>TODAY · 09:44 AM · UNDER REVIEW</span>
          </span>
          <strong className="transaction-amount">
            {theftWasRecovered ? "+" : "−"}{money.format(story.firstLevel.stolenAmount)}
          </strong>
        </div>
      )}
      <div className="bank-footnote"><CircleHelp size={14} /> Unexpected? You may want to sit down.</div>
    </div>
  );
}

function CorddisApp({
  levelStatus,
  levelAnswer,
  onStartLevel,
  onAnswerLevel,
}: {
  levelStatus: LevelStatus;
  levelAnswer: LevelAnswer | null;
  onStartLevel: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
}) {
  const level = story.firstLevel;
  const isLocked = levelStatus === "locked";
  const isAvailable = levelStatus === "available";

  return (
    <div className="chat-app">
      <div className="chat-header">
        <span className="chat-avatar">?</span>
        <span><strong>{level.contact}</strong><small>new contact</small></span>
        <MoreHorizontal size={18} />
      </div>
      {isLocked ? (
        <div className="level-empty">
          <strong>No new message.</strong>
          <span>Check BankyBank first. The computer is trying to establish a timeline.</span>
        </div>
      ) : (
        <>
          <div className="chat-date">LEVEL {String(level.number).padStart(2, "0")} · {level.concept}</div>
          {level.messages.map((message) => (
            <div className="message received" key={message}>{message}</div>
          ))}
          {isAvailable && (
            <button className="level-action" onClick={onStartLevel}>
              START LEVEL {level.number} <ChevronRight size={16} />
            </button>
          )}
          {levelStatus === "active" && (
            <section className="level-challenge" aria-live="polite">
              <p className="level-monologue">{level.innerMonologue}</p>
              <div className="level-prompt">
                <span>LEVEL {String(level.number).padStart(2, "0")} · {level.concept}</span>
                <strong>{level.prompt}</strong>
              </div>
              <div className="level-choices">
                {level.answers.map((answer) => (
                  <button
                    className="level-choice"
                    key={answer.id}
                    onClick={() => onAnswerLevel(answer.id)}
                  >
                    <strong>{answer.label}</strong>
                    <span>{answer.odds} chance of winning</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {levelStatus === "complete" && levelAnswer && (
            <section className="level-feedback">
              <strong>
                {levelAnswer === level.correctAnswer
                  ? "You chose the higher-probability move."
                  : "That move had the lower probability."}
              </strong>
              <p>{level.explanation}</p>
              <p>
                {levelAnswer === "switch"
                  ? "The $100 was behind Door 2. Switching gets it back in this round."
                  : "The $100 was behind Door 2. Staying misses it in this round."}
              </p>
              <p>{level.outcome}</p>
              <p className="level-monologue">{level.fourthWall}</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function TaskManagerApp({
  levelCompleted,
  onReplayLevel,
}: {
  levelCompleted: boolean;
  onReplayLevel: () => void;
}) {
  const isComplete = levelCompleted;

  return (
    <div className="task-manager-app">
      <div className="exchange-top">
        <span className="app-eyebrow">LEVEL HISTORY</span>
        <span className="market-closed">{isComplete ? "1 COMPLETE" : "NO COMPLETED LEVELS"}</span>
      </div>
      <h2>Task Manager</h2>
      {isComplete ? (
        <>
          <div className="completed-level">
            <div>
              <span>LEVEL 01 · PROBABILITY + EXPECTED VALUE</span>
              <strong>{story.firstLevel.title}</strong>
            </div>
            <button className="level-action" onClick={onReplayLevel}>
              REPLAY <ChevronRight size={16} />
            </button>
          </div>
          <p className="task-manager-note">Replays review your choice without changing the original outcome.</p>
        </>
      ) : (
        <div className="exchange-empty">
          <Cpu size={20} />
          <span>NO COMPLETED LEVELS</span>
          <small>Finish a level and it will be available to replay here.</small>
        </div>
      )}
    </div>
  );
}
