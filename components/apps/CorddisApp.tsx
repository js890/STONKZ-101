"use client";

import { ChevronRight, DoorOpen, MoreHorizontal, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  simulateMontyHallBatch,
  type MontyHallSimulationResult,
} from "@/game/finance";
import type { Level2Status, LevelStatus } from "@/game/progression";
import { story, type LevelAnswer, type LevelDialogueBeat } from "@/game/story";

function ConversationBeat({
  beat,
  index,
  contact,
}: {
  beat: LevelDialogueBeat;
  index: number;
  contact: string;
}) {
  if (beat.kind === "thought") return null;

  if (beat.kind === "event") {
    return (
      <div className="chat-event" key={index} role="status">
        {beat.text}
      </div>
    );
  }

  return (
    <div
      className={`message ${beat.speaker === "student" ? "sent" : "received"}`}
      key={index}
    >
      <span className="message-author">
        {beat.speaker === "student"
          ? "YOU"
          : beat.speaker === "hacker"
            ? "HACKER"
            : contact.toUpperCase()}
      </span>
      {beat.text}
    </div>
  );
}

function DoorIllustration({
  doorNum,
  state,
}: {
  doorNum: number;
  state: "closed" | "picked" | "open-empty" | "open-prize";
}) {
  const isOpen = state === "open-empty" || state === "open-prize";
  return (
    <svg
      className="monty-door-svg"
      viewBox="0 0 48 56"
      width="44"
      height="52"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="3"
        width="40"
        height="50"
        rx="2"
        fill={isOpen ? "#0c111a" : "#182334"}
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {isOpen ? (
        <>
          <polygon
            points="6,5 18,9 18,47 6,51"
            fill="#1f2c3f"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {state === "open-prize" ? (
            <text
              x="31"
              y="33"
              textAnchor="middle"
              fill="currentColor"
              fontSize="13"
              fontWeight="700"
            >
              $
            </text>
          ) : (
            <text
              x="31"
              y="32"
              textAnchor="middle"
              fill="#718096"
              fontSize="11"
            >
              ∅
            </text>
          )}
        </>
      ) : (
        <>
          <rect
            x="10"
            y="9"
            width="28"
            height="17"
            rx="1"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.1"
          />
          <rect
            x="10"
            y="30"
            width="28"
            height="17"
            rx="1"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.1"
          />
          <circle cx="34" cy="28" r="2.2" fill="currentColor" />
          <text
            x="24"
            y="21"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            fontWeight="700"
          >
            {doorNum}
          </text>
        </>
      )}
    </svg>
  );
}

function MontyHallDoorBoard({
  stage,
  levelStatus,
  levelAnswer,
  onPickAnswer,
}: {
  stage: "none" | "three_doors" | "pick_one" | "open_three";
  levelStatus: LevelStatus;
  levelAnswer: LevelAnswer | null;
  onPickAnswer: (answer: LevelAnswer) => void;
}) {
  if (stage === "none" && levelStatus === "conversation") return null;

  const door1Picked = stage === "pick_one" || stage === "open_three" || levelStatus !== "conversation";
  const door3Opened = stage === "open_three" || levelStatus !== "conversation";
  const isComplete = levelStatus === "complete";
  const isChoosing = levelStatus === "active";

  return (
    <div className="monty-board" aria-label="Monty Hall Doors">
      <div className="monty-board-head">
        <span>THREE-DOOR STAGE</span>
        <small>
          {isChoosing
            ? "CLICK DOOR 1 TO STAY OR DOOR 2 TO SWITCH"
            : isComplete
              ? levelAnswer === "switch"
                ? "SWITCH WON · $100 + $100 BONUS"
                : "STAY LOST · DOOR 2 HELD THE $100"
              : "IN YOUR HEAD"}
        </small>
      </div>
      <div className="monty-doors">
        {[1, 2, 3].map((doorNum) => {
          const isOpen3 = doorNum === 3 && door3Opened;
          const isFinalReveal1 = isComplete && doorNum === 1;
          const isFinalReveal2 = isComplete && doorNum === 2;
          const isInteractive = isChoosing && (doorNum === 1 || doorNum === 2);

          let statusText = "UNOPENED";
          let toneClass = "";
          let doorVisualState: "closed" | "picked" | "open-empty" | "open-prize" =
            "closed";

          if (isOpen3) {
            statusText = "OPEN · $0";
            toneClass = "is-empty";
            doorVisualState = "open-empty";
          } else if (isFinalReveal2) {
            statusText =
              levelAnswer === "switch" ? "YOUR SWITCH · $100!" : "PRIZE · $100";
            toneClass = "is-prize";
            doorVisualState = "open-prize";
          } else if (isFinalReveal1) {
            statusText = levelAnswer === "stay" ? "YOUR STAY · $0" : "EMPTY · $0";
            toneClass = "is-empty";
            doorVisualState = "open-empty";
          } else if (doorNum === 1 && door1Picked) {
            statusText = isChoosing ? "YOUR PICK · STAY" : "YOUR PICK";
            toneClass = "is-selected";
            doorVisualState = "picked";
          } else if (doorNum === 2 && isChoosing) {
            statusText = "UNOPENED · SWITCH";
            toneClass = "is-neutral-choice";
          }

          if (isInteractive) {
            return (
              <button
                key={doorNum}
                type="button"
                className={`monty-door is-clickable ${toneClass}`}
                onClick={() => onPickAnswer(doorNum === 1 ? "stay" : "switch")}
              >
                <DoorIllustration doorNum={doorNum} state={doorVisualState} />
                <strong>DOOR {doorNum}</strong>
                <span>{statusText}</span>
              </button>
            );
          }

          return (
            <div key={doorNum} className={`monty-door ${toneClass}`}>
              <DoorIllustration doorNum={doorNum} state={doorVisualState} />
              <strong>DOOR {doorNum}</strong>
              <span>{statusText}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MontyHallBreakdownCard() {
  return (
    <div className="monty-breakdown-card">
      <div className="monty-breakdown-head">
        <strong>WHY SWITCHING DOUBLES YOUR ODDS (1/3 vs 2/3)</strong>
        <span>All 3 starting locations are equally likely (1/3 each)</span>
      </div>
      <div className="monty-case-list">
        <div className="monty-case-row">
          <span>Case A (1/3)</span>
          <small>Prize behind Door 1 · Hacker opens 2 or 3</small>
          <strong className="tone-warning">STAY WINS</strong>
        </div>
        <div className="monty-case-row">
          <span>Case B (1/3)</span>
          <small>Prize behind Door 2 · Hacker must open 3</small>
          <strong className="tone-positive">SWITCH WINS</strong>
        </div>
        <div className="monty-case-row">
          <span>Case C (1/3)</span>
          <small>Prize behind Door 3 · Hacker must open 2</small>
          <strong className="tone-positive">SWITCH WINS</strong>
        </div>
      </div>
    </div>
  );
}

function MontyHallSimulatorCard() {
  const [simSeed, setSimSeed] = useState(1);
  const [result, setResult] = useState<MontyHallSimulationResult | null>(null);

  const runSimulation = () => {
    const nextSeed = simSeed * 97 + 13;
    setSimSeed((count) => count + 1);
    setResult(simulateMontyHallBatch(1_000, nextSeed));
  };

  return (
    <div className="monty-sim-card">
      <div className="monty-sim-top">
        <div>
          <strong>TRY 1,000 DOORS YOURSELF</strong>
          <span>Verify the 1/3 vs 2/3 conditional probability odds</span>
        </div>
        <button
          type="button"
          className="sim-button"
          onClick={runSimulation}
        >
          <RefreshCw size={13} /> {result ? "RE-RUN 1,000" : "SIMULATE 1,000"}
        </button>
      </div>
      {result && (
        <div className="monty-sim-bars">
          <div className="sim-bar-row">
            <span>STAY</span>
            <div className="sim-track">
              <div
                className="sim-fill is-stay"
                style={{ width: `${result.stayWinPct}%` }}
              />
            </div>
            <strong>
              {result.stayWins} ({result.stayWinPct}%)
            </strong>
          </div>
          <div className="sim-bar-row">
            <span>SWITCH</span>
            <div className="sim-track">
              <div
                className="sim-fill is-switch"
                style={{ width: `${result.switchWinPct}%` }}
              />
            </div>
            <strong>
              {result.switchWins} ({result.switchWinPct}%)
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}

export function CorddisApp({
  levelStatus,
  dialogueLine,
  endingLine,
  levelAnswer,
  isReplaying,
  hackerOffline,
  finalMessageDismissed,
  level2Status,
  level2CorddisLine,
  level2Replaying,
  level2FinalDismissed,
  quantyQuantInstalled,
  onStartLevel,
  onAdvanceDialogue,
  onAdvanceEnding,
  onDismissFinalMessage,
  onAnswerLevel,
  onAdvanceLevel2Corddis,
  onDismissLevel2Final,
  onOpenBankVip,
  onOpenQuantyQuant,
}: {
  levelStatus: LevelStatus;
  dialogueLine: number;
  endingLine: number;
  levelAnswer: LevelAnswer | null;
  isReplaying: boolean;
  hackerOffline: boolean;
  finalMessageDismissed: boolean;
  level2Status: Level2Status;
  level2CorddisLine: number;
  level2Replaying: boolean;
  level2FinalDismissed: boolean;
  quantyQuantInstalled: boolean;
  onStartLevel: () => void;
  onAdvanceDialogue: () => void;
  onAdvanceEnding: () => void;
  onDismissFinalMessage: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
  onAdvanceLevel2Corddis: () => void;
  onDismissLevel2Final: () => void;
  onOpenBankVip: () => void;
  onOpenQuantyQuant: () => void;
}) {
  const level = story.firstLevel;
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const challengeRef = useRef<HTMLElement>(null);
  const ending = levelAnswer ? level.endings[levelAnswer] : null;
  const currentDialogueBeat = level.dialogue[dialogueLine];
  const currentEndingBeat = ending?.dialogue[endingLine];
  const isLastEndingBeat =
    ending !== null && endingLine >= ending.dialogue.length - 1;

  const isInLevel2Outro =
    !isReplaying &&
    (level2Status === "corddis_outro" ||
      (level2Status === "complete" && !level2Replaying));
  const level2OutroBeats = story.secondLevel.corddisOutro;
  const visibleLevel2Line =
    level2Status === "complete"
      ? level2OutroBeats.length - 1
      : level2CorddisLine;
  const currentLevel2Beat = level2OutroBeats[visibleLevel2Line];
  const isLastLevel2Beat = visibleLevel2Line >= level2OutroBeats.length - 1;
  const showLevel2Next =
    !isReplaying &&
    level2Status === "corddis_outro" &&
    !level2FinalDismissed;

  const currentThoughtIsVisible =
    (levelStatus === "conversation" &&
      currentDialogueBeat?.kind === "thought") ||
    (levelStatus === "complete" &&
      currentEndingBeat?.kind === "thought" &&
      !finalMessageDismissed) ||
    (showLevel2Next && currentLevel2Beat?.kind === "thought");

  const showEndingNext =
    levelStatus === "complete" &&
    ending !== null &&
    !(isLastEndingBeat && finalMessageDismissed);
  const currentBeatNeedsCorddisNext =
    levelStatus === "conversation" || showEndingNext || showLevel2Next;

  const continueEnding = () => {
    if (isLastEndingBeat && currentEndingBeat?.kind === "thought") {
      onDismissFinalMessage();
      return;
    }
    onAdvanceEnding();
  };

  const continueLevel2Outro = () => {
    if (isLastLevel2Beat) {
      onDismissLevel2Final();
      return;
    }
    onAdvanceLevel2Corddis();
  };

  const hasHackerBeenNamed = level.dialogue
    .slice(0, dialogueLine + 1)
    .some(
      (beat) =>
        beat.kind === "message" &&
        (beat.speaker === "hacker" || beat.revealsHackerName === true),
    );
  const contactName = hasHackerBeenNamed ? "Hacker" : level.contact;

  const doorStage = level.dialogue
    .slice(0, dialogueLine + 1)
    .reduce<"none" | "three_doors" | "pick_one" | "open_three">(
      (acc, beat) => ("doorStage" in beat && beat.doorStage ? beat.doorStage : acc),
      "none",
    );

  const showHackerOnline = !hackerOffline || isInLevel2Outro;

  useEffect(() => {
    if (levelStatus === "active") {
      challengeRef.current?.scrollIntoView({ block: "center" });
    } else if (currentBeatNeedsCorddisNext) {
      continueButtonRef.current?.scrollIntoView({ block: "center" });
    }
  }, [
    currentBeatNeedsCorddisNext,
    dialogueLine,
    endingLine,
    level2CorddisLine,
    level2Status,
    levelStatus,
  ]);

  return (
    <div className="chat-app">
      <div className="chat-header">
        <span className="chat-avatar">
          {hasHackerBeenNamed ? "H" : "?"}
        </span>
        <span>
          <strong>{contactName}</strong>
          <small>{showHackerOnline ? "online" : "offline"}</small>
        </span>
        <MoreHorizontal size={18} />
      </div>
      {levelStatus === "locked" ? (
        <div className="level-empty">
          <strong>No new message.</strong>
          <span>
            Check BankyBank first. The computer is trying to establish a
            timeline.
          </span>
        </div>
      ) : levelStatus === "available" ? (
        <div className="level-empty">
          <strong>A new message from an unknown contact.</strong>
          <span>{level.dialogue[0].text}</span>
          <button className="level-action" onClick={onStartLevel}>
            OPEN MESSAGE <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <div className="level-conversation">
          {isReplaying && (
            <p className="level-replay-note">
              REPLAY · Practice run only; BankyBank keeps your first outcome.
            </p>
          )}
          {level.dialogue.slice(0, dialogueLine + 1).map((beat, index) => (
            <ConversationBeat
              key={`conversation-${index}`}
              beat={beat}
              index={index}
              contact={level.contact}
            />
          ))}
          <MontyHallDoorBoard
            stage={doorStage}
            levelStatus={levelStatus}
            levelAnswer={levelAnswer}
            onPickAnswer={onAnswerLevel}
          />
          {levelStatus === "conversation" && currentThoughtIsVisible && (
            <div className="chat-event" role="status">
              Inner monologue
            </div>
          )}
          {levelStatus === "conversation" && (
            <button
              ref={continueButtonRef}
              className="level-action"
              onClick={onAdvanceDialogue}
            >
              Next <ChevronRight size={16} />
            </button>
          )}
          {levelStatus === "active" && (
            <section
              ref={challengeRef}
              className="level-challenge"
              aria-label={level.prompt}
              aria-live="polite"
            >
              <div className="level-choices">
                {level.answers.map((answer) => (
                  <button
                    className="level-choice"
                    key={answer.id}
                    onClick={() => onAnswerLevel(answer.id)}
                  >
                    <strong>{answer.label}</strong>
                  </button>
                ))}
              </div>
            </section>
          )}
          {levelStatus === "complete" && ending && (
            <>
              {ending.dialogue.slice(0, endingLine + 1).map((beat, index) => (
                <ConversationBeat
                  key={`ending-${index}`}
                  beat={beat}
                  index={index}
                  contact={level.contact}
                />
              ))}
              {finalMessageDismissed && !isInLevel2Outro && (
                <>
                  <MontyHallBreakdownCard />
                  <MontyHallSimulatorCard />
                </>
              )}
              {finalMessageDismissed &&
                !isReplaying &&
                level2Status === "available" && (
                  <div className="chat-handoff-card">
                    <span>NEXT APPLICATION UNLOCKED</span>
                    <strong>BankyBankVIP is installed on your desktop.</strong>
                    <button
                      type="button"
                      className="level-action"
                      onClick={onOpenBankVip}
                    >
                      OPEN BANKYBANKVIP <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              {isInLevel2Outro && (
                <>
                  {level2OutroBeats
                    .slice(0, visibleLevel2Line + 1)
                    .map((beat, index) => (
                      <ConversationBeat
                        key={`l2-outro-${index}`}
                        beat={beat}
                        index={index}
                        contact="Hacker"
                      />
                    ))}
                </>
              )}
              {currentThoughtIsVisible && (
                <div className="chat-event" role="status">
                  Inner monologue
                </div>
              )}
              {showEndingNext && (
                <button
                  ref={continueButtonRef}
                  className="level-action"
                  onClick={continueEnding}
                >
                  Next <ChevronRight size={16} />
                </button>
              )}
              {showLevel2Next && (
                <button
                  ref={continueButtonRef}
                  className="level-action"
                  onClick={continueLevel2Outro}
                >
                  Next <ChevronRight size={16} />
                </button>
              )}
              {!isReplaying &&
                quantyQuantInstalled &&
                level2Status === "complete" && (
                  <div className="chat-handoff-card">
                    <span>QUANTYQUANT INVITE ACTIVE</span>
                    <strong>
                      Access granted to QuantyQuant Alpha Terminal.
                    </strong>
                    <button
                      type="button"
                      className="level-action"
                      onClick={onOpenQuantyQuant}
                    >
                      LAUNCH QUANTYQUANT <ChevronRight size={16} />
                    </button>
                  </div>
                )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
