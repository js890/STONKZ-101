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
import { QuantyQuantApp } from "@/components/apps/QuantyQuantApp";
import { TaskManagerApp } from "@/components/apps/TaskManagerApp";
import { appRegistry } from "@/components/desktop/appRegistry";
import type {
  AppId,
  BankTransactionTimes,
} from "@/components/desktop/types";
import type {
  KellyChoiceId,
  QuantBotId,
  QuantContractId,
  VipPortfolioAllocations,
} from "@/game/finance";
import type { GameProgression, LevelId } from "@/game/progression";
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

export type AppWindowHandlers = {
  onLaunchApp: (id: AppId) => void;
  onStartLevel: () => void;
  onAdvanceDialogue: () => void;
  onAdvanceEnding: () => void;
  onDismissFinalMessage: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
  onReplayLevel: (level: LevelId) => void;
  onStartLevel2: () => void;
  onAdvanceLevel2Dialogue: () => void;
  onSetVipAllocation: (allocations: VipPortfolioAllocations) => void;
  onSubmitVipPortfolio: () => void;
  onAdvanceLevel2Debrief: () => void;
  onAdvanceLevel2Corddis: () => void;
  onDismissLevel2Final: () => void;
  onStartLevel3: () => void;
  onAdvanceLevel3Intro: () => void;
  onAnswerLevel3Module1: (contractId: QuantContractId) => void;
  onNextLevel3Module1: () => void;
  onAnswerLevel3Module2: (botId: QuantBotId) => void;
  onNextLevel3Module2: () => void;
  onAnswerLevel3Module3: (kellyId: KellyChoiceId) => void;
  onNextLevel3Module3: () => void;
  onAdvanceLevel3Outro: () => void;
};

export function AppWindow({
  id,
  title,
  order,
  onFocus,
  onMinimize,
  onClose,
  bankTransactionTimes,
  progression,
  handlers,
}: {
  id: AppId;
  title: string;
  order: number;
  onFocus: () => void;
  onMinimize: () => void;
  onClose: () => void;
  bankTransactionTimes: BankTransactionTimes;
  progression: GameProgression;
  handlers: AppWindowHandlers;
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
        <span>
          <AppGlyph id={id} /> {title}
        </span>
        <div className="window-controls">
          <button onClick={onMinimize} aria-label={`Minimize ${title}`}>
            <Minus size={13} />
          </button>
          <button onClick={onClose} aria-label={`Close ${title}`}>
            <X size={13} />
          </button>
        </div>
      </header>
      <div className="window-body">
        <AppContent
          id={id}
          bankTransactionTimes={bankTransactionTimes}
          progression={progression}
          handlers={handlers}
        />
      </div>
      <footer className="window-status">
        <span>OSN&apos;T APPLICATION</span>
        <MoreHorizontal size={15} />
      </footer>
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
  progression,
  handlers,
}: {
  id: AppId;
  bankTransactionTimes: BankTransactionTimes;
  progression: GameProgression;
  handlers: AppWindowHandlers;
}) {
  switch (id) {
    case "bank":
      return (
        <BankyBankApp
          bankTransactionTimes={bankTransactionTimes}
          vipInvestedDollars={progression.level2FirstInvestedDollars ?? 0}
          vipAllocations={progression.level2FirstAllocations}
          quantRewardDollars={progression.level3FirstBountyDollars}
        />
      );
    case "corddis":
      return (
        <CorddisApp
          levelStatus={progression.levelStatus}
          dialogueLine={progression.dialogueLine}
          endingLine={progression.endingLine}
          levelAnswer={progression.levelAnswer}
          isReplaying={progression.isReplaying}
          hackerOffline={progression.hackerOffline}
          finalMessageDismissed={progression.finalMessageDismissed}
          level2Status={progression.level2Status}
          level2CorddisLine={progression.level2CorddisLine}
          level2Replaying={progression.level2Replaying}
          level2FinalDismissed={progression.level2FinalDismissed}
          quantyQuantInstalled={progression.quantyQuantInstalled}
          onStartLevel={handlers.onStartLevel}
          onAdvanceDialogue={handlers.onAdvanceDialogue}
          onAdvanceEnding={handlers.onAdvanceEnding}
          onDismissFinalMessage={handlers.onDismissFinalMessage}
          onAnswerLevel={handlers.onAnswerLevel}
          onAdvanceLevel2Corddis={handlers.onAdvanceLevel2Corddis}
          onDismissLevel2Final={handlers.onDismissLevel2Final}
          onOpenBankVip={() => handlers.onLaunchApp("bank-vip")}
          onOpenQuantyQuant={() => handlers.onLaunchApp("quanty-quant")}
        />
      );
    case "bank-vip":
      return (
        <BankyBankVipApp
          level2Status={progression.level2Status}
          dialogueLine={progression.level2DialogueLine}
          debriefLine={progression.level2DebriefLine}
          tier={progression.level2Tier}
          allocations={progression.level2Allocations}
          isReplaying={progression.level2Replaying}
          onStartLevel2={handlers.onStartLevel2}
          onAdvanceDialogue={handlers.onAdvanceLevel2Dialogue}
          onSetAllocation={handlers.onSetVipAllocation}
          onSubmitPortfolio={handlers.onSubmitVipPortfolio}
          onAdvanceDebrief={handlers.onAdvanceLevel2Debrief}
          onOpenCorddis={() => handlers.onLaunchApp("corddis")}
        />
      );
    case "quanty-quant":
      return (
        <QuantyQuantApp
          level3Status={progression.level3Status}
          introLine={progression.level3IntroLine}
          outroLine={progression.level3OutroLine}
          answers={progression.level3Answers}
          feedbackSeen={progression.level3ModuleFeedbackSeen}
          isReplaying={progression.level3Replaying}
          firstBountyDollars={progression.level3FirstBountyDollars}
          finalDismissed={progression.level3FinalDismissed}
          onStartLevel3={handlers.onStartLevel3}
          onAdvanceIntro={handlers.onAdvanceLevel3Intro}
          onAnswerModule1={handlers.onAnswerLevel3Module1}
          onNextModule1={handlers.onNextLevel3Module1}
          onAnswerModule2={handlers.onAnswerLevel3Module2}
          onNextModule2={handlers.onNextLevel3Module2}
          onAnswerModule3={handlers.onAnswerLevel3Module3}
          onNextModule3={handlers.onNextLevel3Module3}
          onAdvanceOutro={handlers.onAdvanceLevel3Outro}
          onOpenBank={() => handlers.onLaunchApp("bank")}
          onOpenTaskManager={() => handlers.onLaunchApp("task-manager")}
        />
      );
    case "task-manager":
      return (
        <TaskManagerApp
          levelCompleted={progression.levelCompleted}
          level2Completed={progression.level2Completed}
          level3Completed={progression.level3Completed}
          level2Unlocked={progression.level2Status !== "locked"}
          level3Unlocked={progression.level3Status !== "locked"}
          onReplayLevel={handlers.onReplayLevel}
        />
      );
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}
