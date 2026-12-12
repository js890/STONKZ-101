"use client";

import { ChevronRight, MoreHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import type { LevelStatus } from "@/game/progression";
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

export function CorddisApp({
  levelStatus,
  dialogueLine,
  endingLine,
  levelAnswer,
  isReplaying,
  hackerOffline,
  finalMessageDismissed,
  onStartLevel,
  onAdvanceDialogue,
  onAdvanceEnding,
  onDismissFinalMessage,
  onAnswerLevel,
}: {
  levelStatus: LevelStatus;
  dialogueLine: number;
  endingLine: number;
  levelAnswer: LevelAnswer | null;
  isReplaying: boolean;
  hackerOffline: boolean;
  finalMessageDismissed: boolean;
  onStartLevel: () => void;
  onAdvanceDialogue: () => void;
  onAdvanceEnding: () => void;
  onDismissFinalMessage: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
}) {
  const level = story.firstLevel;
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const challengeRef = useRef<HTMLElement>(null);
  const ending = levelAnswer ? level.endings[levelAnswer] : null;
  const currentDialogueBeat = level.dialogue[dialogueLine];
  const currentEndingBeat = ending?.dialogue[endingLine];
  const isLastEndingBeat =
    ending !== null && endingLine >= ending.dialogue.length - 1;
  const currentThoughtIsVisible =
    (levelStatus === "conversation" &&
      currentDialogueBeat?.kind === "thought") ||
    (levelStatus === "complete" &&
      currentEndingBeat?.kind === "thought" &&
      !finalMessageDismissed);
  const showEndingNext =
    levelStatus === "complete" &&
    ending !== null &&
    !(isLastEndingBeat && finalMessageDismissed);
  const currentBeatNeedsCorddisNext =
    levelStatus === "conversation" || showEndingNext;
  const continueEnding = () => {
    if (isLastEndingBeat && currentEndingBeat?.kind === "thought") {
      onDismissFinalMessage();
      return;
    }
    onAdvanceEnding();
  };
  const hasHackerBeenNamed = level.dialogue
    .slice(0, dialogueLine + 1)
    .some(
      (beat) =>
        beat.kind === "message" &&
        (beat.speaker === "hacker" || beat.revealsHackerName === true),
    );
  const contactName = hasHackerBeenNamed ? "Hacker" : level.contact;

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
    levelStatus,
  ]);

  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7280/ingest/3a9e3165-3a30-4890-bd5c-a0e00a1c6d57", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "ed8558",
      },
      body: JSON.stringify({
        sessionId: "ed8558",
        hypothesisId: "F",
        location: "CorddisApp.tsx:beatControls",
        message: "Corddis continue state",
        data: {
          levelStatus,
          dialogueLine,
          endingLine,
          dialogueKind: currentDialogueBeat?.kind ?? null,
          endingKind: currentEndingBeat?.kind ?? null,
          currentBeatNeedsCorddisNext,
          currentThoughtIsVisible,
          isLastEndingBeat,
          finalMessageDismissed,
          contactName,
          hackerOffline,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
  }, [
    contactName,
    currentBeatNeedsCorddisNext,
    currentDialogueBeat,
    currentEndingBeat,
    currentThoughtIsVisible,
    finalMessageDismissed,
    isLastEndingBeat,
    dialogueLine,
    endingLine,
    hackerOffline,
    levelStatus,
  ]);

  return (
    <div className="chat-app">
      <div className="chat-header">
        <span className="chat-avatar">?</span>
        <span>
          <strong>{contactName}</strong>
          <small>{hackerOffline ? "offline" : "online"}</small>
        </span>
        <MoreHorizontal size={18} />
      </div>
      {levelStatus === "locked" ? (
        <div className="level-empty">
          <strong>No new message.</strong>
          <span>Check BankyBank first. The computer is trying to establish a timeline.</span>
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
          {level.dialogue
            .slice(0, dialogueLine + 1)
            .map((beat, index) => (
              <ConversationBeat
                key={`conversation-${index}`}
                beat={beat}
                index={index}
                contact={level.contact}
              />
            ))}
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
              {ending.dialogue
                .slice(0, endingLine + 1)
                .map((beat, index) => (
                  <ConversationBeat
                    key={`ending-${index}`}
                    beat={beat}
                    index={index}
                    contact={level.contact}
                  />
                ))}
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
