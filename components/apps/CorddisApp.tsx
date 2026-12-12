"use client";

import { ChevronRight, MoreHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import type { LevelStatus } from "@/game/progression";
import { story, type LevelAnswer } from "@/game/story";

export function CorddisApp({
  levelStatus,
  dialogueLine,
  levelAnswer,
  isReplaying,
  onStartLevel,
  onAdvanceDialogue,
  onAnswerLevel,
}: {
  levelStatus: LevelStatus;
  dialogueLine: number;
  levelAnswer: LevelAnswer | null;
  isReplaying: boolean;
  onStartLevel: () => void;
  onAdvanceDialogue: () => void;
  onAnswerLevel: (answer: LevelAnswer) => void;
}) {
  const level = story.firstLevel;
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const challengeRef = useRef<HTMLElement>(null);
  const feedbackRef = useRef<HTMLElement>(null);
  const isLocked = levelStatus === "locked";
  const isAvailable = levelStatus === "available";
  const ending = levelAnswer ? level.endings[levelAnswer] : null;
  const hackerName =
    dialogueLine >= level.hackerNameRevealLine ? "Hacker" : level.contact;

  useEffect(() => {
    if (levelStatus === "conversation") {
      continueButtonRef.current?.scrollIntoView({ block: "center" });
    } else if (levelStatus === "active") {
      challengeRef.current?.scrollIntoView({ block: "center" });
    } else if (levelStatus === "complete") {
      feedbackRef.current?.scrollIntoView({ block: "center" });
    }
  }, [dialogueLine, levelStatus]);

  return (
    <div className="chat-app">
      <div className="chat-header">
        <span className="chat-avatar">?</span>
        <span>
          <strong>{hackerName}</strong>
          <small>{levelStatus === "complete" ? "offline" : "new contact"}</small>
        </span>
        <MoreHorizontal size={18} />
      </div>
      {isLocked ? (
        <div className="level-empty">
          <strong>No new message.</strong>
          <span>Check BankyBank first. The computer is trying to establish a timeline.</span>
        </div>
      ) : isAvailable ? (
        <div className="level-empty">
          <strong>A new message from an unknown contact.</strong>
          <span>There is an unrecognized $100 transfer. The sender claims it is educational.</span>
          <button className="level-action" onClick={onStartLevel}>
            OPEN MESSAGE <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <div className="level-conversation">
          <div className="chat-date">LEVEL {String(level.number).padStart(2, "0")} · {level.concept}</div>
          {isReplaying && (
            <p className="level-replay-note">
              REPLAY · Practice run only; BankyBank keeps your first outcome.
            </p>
          )}
          {level.dialogue.slice(0, dialogueLine + 1).map((beat, index) =>
            beat.kind === "thought" ? null : (
              <div
                className={`message ${beat.speaker === "hacker" ? "received" : "sent"}`}
                key={index}
              >
                <span className="message-author">
                  {beat.speaker === "hacker"
                    ? index >= level.hackerNameRevealLine
                      ? "HACKER"
                      : level.contact.toUpperCase()
                    : "YOU"}
                </span>
                {beat.text}
              </div>
            ),
          )}
          {levelStatus === "conversation" && (
            <button
              ref={continueButtonRef}
              className="level-action"
              onClick={onAdvanceDialogue}
            >
              {dialogueLine === level.dialogue.length - 1
                ? "MAKE YOUR CHOICE"
                : "NEXT MESSAGE"}
              <ChevronRight size={16} />
            </button>
          )}
          {levelStatus === "active" && (
            <section
              ref={challengeRef}
              className="level-challenge"
              aria-live="polite"
            >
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
                  </button>
                ))}
              </div>
            </section>
          )}
          {levelStatus === "complete" && ending && (
            <>
              <div className="message received level-ending-message">
                <span className="message-author">HACKER</span>
                {ending.hackerReply}
              </div>
              {ending.studentReply && (
                <div className="message sent level-ending-message">
                  <span className="message-author">YOU</span>
                  {ending.studentReply}
                </div>
              )}
              <section ref={feedbackRef} className="level-feedback">
                <strong>
                  {levelAnswer === level.correctAnswer
                    ? "You picked the strategy that wins more often."
                    : "That choice was less likely to win."}
                </strong>
                {level.explanation.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <p>{level.outcome}</p>
              </section>
              <div className="message received level-ending-message">
                <span className="message-author">HACKER</span>
                {ending.hackerClosing}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
