"use client";

import { Minus, MoreHorizontal, X } from "lucide-react";
import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { BankyBankApp } from "@/components/apps/BankyBankApp";
import { BankyBankVipApp } from "@/components/apps/BankyBankVipApp";
import { CorddisApp } from "@/components/apps/CorddisApp";
import { TaskManagerApp } from "@/components/apps/TaskManagerApp";
import { appRegistry } from "@/components/desktop/appRegistry";
import type {
  AppId,
  BankTransactionTimes,
} from "@/components/desktop/types";
import type { LevelStatus } from "@/game/progression";
import type { LevelAnswer } from "@/game/story";

export type { AppId, BankTransactionTimes } from "@/components/desktop/types";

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
  bankTransactionTimes,
  levelStatus,
  dialogueLine,
  endingLine,
  levelAnswer,
  levelCompleted,
  isReplaying,
  hackerOffline,
  finalMessageDismissed,
  onStartLevel,
  onAdvanceDialogue,
  onAdvanceEnding,
  onDismissFinalMessage,
  onAnswerLevel,
  onReplayLevel,
}: {
  id: AppId;
  title: string;
  order: number;
  onFocus: () => void;
  onMinimize: () => void;
  onClose: () => void;
  bankTransactionTimes: BankTransactionTimes;
  levelStatus: LevelStatus;
  dialogueLine: number;
  endingLine: number;
  levelAnswer: LevelAnswer | null;
  levelCompleted: boolean;
  isReplaying: boolean;
  hackerOffline: boolean;
  finalMessageDismissed: boolean;
  onStartLevel: () => void;
  onAdvanceDialogue: () => void;
  onAdvanceEnding: () => void;
  onDismissFinalMessage: () => void;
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
          bankTransactionTimes={bankTransactionTimes}
          levelStatus={levelStatus}
          dialogueLine={dialogueLine}
          endingLine={endingLine}
          levelAnswer={levelAnswer}
          levelCompleted={levelCompleted}
          isReplaying={isReplaying}
          hackerOffline={hackerOffline}
          finalMessageDismissed={finalMessageDismissed}
          onStartLevel={onStartLevel}
          onAdvanceDialogue={onAdvanceDialogue}
          onAdvanceEnding={onAdvanceEnding}
          onDismissFinalMessage={onDismissFinalMessage}
          onAnswerLevel={onAnswerLevel}
          onReplayLevel={onReplayLevel}
        />
      </div>
      <footer className="window-status"><span>OSN&apos;T APPLICATION</span><MoreHorizontal size={15} /></footer>
    </section>
  );
}

function AppGlyph({ id }: { id: AppId }) {
  const Icon = appRegistry[id].icon;
  return <Icon size={14} />;
}

function AppContent({
  id,
  bankTransactionTimes,
  levelStatus,
  dialogueLine,
  endingLine,
  levelAnswer,
  levelCompleted,
  isReplaying,
  hackerOffline,
  finalMessageDismissed,
  onStartLevel,
  onAdvanceDialogue,
  onAdvanceEnding,
  onDismissFinalMessage,
  onAnswerLevel,
  onReplayLevel,
}: {
  id: AppId;
  bankTransactionTimes: BankTransactionTimes;
  levelStatus: LevelStatus;
  dialogueLine: number;
  endingLine: number;
  levelAnswer: LevelAnswer | null;
  levelCompleted: boolean;
  isReplaying: boolean;
  hackerOffline: boolean;
  finalMessageDismissed: boolean;
  onStartLevel: () => void;
  onAdvanceDialogue: () => void;
  onAdvanceEnding: () => void;
  onDismissFinalMessage: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
  onReplayLevel: () => void;
}) {
  switch (id) {
    case "bank":
      return <BankyBankApp bankTransactionTimes={bankTransactionTimes} />;
    case "corddis":
      return (
        <CorddisApp
          levelStatus={levelStatus}
          dialogueLine={dialogueLine}
          endingLine={endingLine}
          levelAnswer={levelAnswer}
          isReplaying={isReplaying}
          hackerOffline={hackerOffline}
          finalMessageDismissed={finalMessageDismissed}
          onStartLevel={onStartLevel}
          onAdvanceDialogue={onAdvanceDialogue}
          onAdvanceEnding={onAdvanceEnding}
          onDismissFinalMessage={onDismissFinalMessage}
          onAnswerLevel={onAnswerLevel}
        />
      );
    case "task-manager":
      return (
        <TaskManagerApp
          levelCompleted={levelCompleted}
          onReplayLevel={onReplayLevel}
        />
      );
    case "bank-vip":
      return <BankyBankVipApp />;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}
