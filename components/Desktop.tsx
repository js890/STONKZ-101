"use client";

import { Bell, ChevronRight, Diamond, Power } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";
import { AppWindow } from "@/components/Applications";
import {
  apps,
  appRegistry,
  bankyBankVipApp,
} from "@/components/desktop/appRegistry";
import { NotificationCenter } from "@/components/desktop/NotificationCenter";
import { useDesktopSession } from "@/components/desktop/useDesktopSession";
import { story } from "@/game/story";
import favicon from "@/app/Favicon.jpeg";

export function Desktop() {
  const session = useDesktopSession();
  const {
    progression,
    windows,
    visibleWindows,
    notifications,
    notificationOpen,
    clock,
    dateLabel,
    bankTransactionTimes,
  } = session;
  const endingBeats = progression.levelAnswer
    ? story.firstLevel.endings[progression.levelAnswer].dialogue
    : null;
  const endingBeat = endingBeats?.[progression.endingLine];
  const dialogueBeat = story.firstLevel.dialogue[progression.dialogueLine];
  const inheritanceBeat = story.inheritance[progression.inheritanceLine];
  const monologueSource =
    progression.inheritanceStatus === "active"
      ? "bank"
      : progression.levelStatus === "conversation" ||
          progression.levelStatus === "active" ||
          progression.levelStatus === "complete"
        ? "corddis"
        : null;
  const monologueSourceIsVisible =
    monologueSource !== null &&
    visibleWindows.some((appWindow) => appWindow.id === monologueSource);
  const currentMonologue =
    progression.inheritanceStatus === "active" && inheritanceBeat
      ? {
          speaker:
            inheritanceBeat.kind === "event"
              ? ("system" as const)
              : ("student" as const),
          text: inheritanceBeat.text,
          kind: inheritanceBeat.kind,
        }
      : progression.levelStatus === "conversation" &&
          dialogueBeat?.kind === "thought"
        ? { ...dialogueBeat, kind: "thought" as const }
        : progression.levelStatus === "complete" &&
            endingBeat?.kind === "thought" &&
            !progression.finalMessageDismissed
          ? { ...endingBeat, kind: "thought" as const }
          : null;
  const isLastEndingBeat =
    endingBeats !== null &&
    progression.endingLine >= endingBeats.length - 1;
  const showMonologueNext = currentMonologue !== null;
  const continueMonologue = () => {
    if (progression.inheritanceStatus === "active") {
      session.advanceInheritance();
      return;
    }
    if (progression.levelStatus === "complete") {
      if (isLastEndingBeat) {
        session.dismissFinalMessage();
        return;
      }
      session.advanceEnding();
      return;
    }
    session.advanceLevelDialogue();
  };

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
        runId: "post-fix",
        hypothesisId: "C",
        location: "Desktop.tsx:monologueState",
        message: "Monologue controls",
        data: {
          inheritanceStatus: progression.inheritanceStatus,
          levelStatus: progression.levelStatus,
          dialogueLine: progression.dialogueLine,
          endingLine: progression.endingLine,
          monologueSource,
          monologueSourceIsVisible,
          monologueText: currentMonologue?.text.slice(0, 80) ?? null,
          speaker: currentMonologue?.speaker ?? null,
          kind: currentMonologue?.kind ?? null,
          hasNextMonologueBeat: showMonologueNext,
          isLastEndingBeat,
          hackerOffline: progression.hackerOffline,
          bankyBankVipInstalled: progression.bankyBankVipInstalled,
          notificationCount: notifications.length,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
  }, [
    currentMonologue,
    isLastEndingBeat,
    monologueSource,
    monologueSourceIsVisible,
    notifications.length,
    progression.bankyBankVipInstalled,
    progression.dialogueLine,
    progression.endingLine,
    progression.hackerOffline,
    progression.inheritanceStatus,
    progression.levelStatus,
    showMonologueNext,
  ]);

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
            <p className="eyebrow">A MATH-MINDED FINANCIAL ADVENTURE</p>
            <h1>STONKZ <span>101</span></h1>
            <p className="boot-subtitle">A Million-Dollar Education</p>
          </div>
          <div className="boot-actions">
            <button
              className="start-button"
              onClick={
                session.hasSavedGame
                  ? session.continueGame
                  : session.startSystem
              }
            >
              {session.hasSavedGame ? "CONTINUE" : "START SYSTEM"}
              <ChevronRight size={17} strokeWidth={2.5} />
            </button>
            {session.hasSavedGame && (
              <button
                className="start-button start-button-secondary"
                onClick={session.startSystem}
              >
                START NEW
              </button>
            )}
          </div>
          <div className="boot-bottomline">
            <span>VERSION 1.0.0 · BUILD: QUESTIONABLE</span>
            <span>NO TERMS. NO REFUNDS.</span>
          </div>
        </div>
        <p className="boot-caption">A suspiciously normal day begins...</p>
        {session.saveError && (
          <p className="save-error save-error-boot" role="alert">
            {session.saveError}
          </p>
        )}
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
          {session.saveError && (
            <span className="save-error" role="alert">
              {session.saveError}
            </span>
          )}
        </div>

        <div className="desktop-icons" aria-label="Desktop applications">
          {apps.map(({ id, label, icon: Icon, color }) => (
            <button className="desktop-icon" key={id} onClick={() => session.launch(id)}>
              <span className={`app-icon ${color}`}><Icon size={22} strokeWidth={1.8} /></span>
              <span>{label}</span>
            </button>
          ))}
          {progression.bankyBankVipInstalled && (
            <button
              className="desktop-icon"
              onClick={() => session.launch(bankyBankVipApp.id)}
            >
              <span className={`app-icon ${bankyBankVipApp.color}`}>
                <Diamond size={22} strokeWidth={1.8} />
              </span>
              <span>{bankyBankVipApp.label}</span>
            </button>
          )}
        </div>

        {visibleWindows.map((appWindow) => (
          <AppWindow
            key={appWindow.id}
            id={appWindow.id}
            title={appRegistry[appWindow.id].title}
            order={appWindow.order}
            onFocus={() => session.focus(appWindow.id)}
            onMinimize={() => session.minimize(appWindow.id)}
            onClose={() => session.close(appWindow.id)}
            bankTransactionTimes={bankTransactionTimes}
            levelStatus={progression.levelStatus}
            dialogueLine={progression.dialogueLine}
            endingLine={progression.endingLine}
            levelAnswer={progression.levelAnswer}
            levelCompleted={progression.levelCompleted}
            isReplaying={progression.isReplaying}
            hackerOffline={progression.hackerOffline}
            finalMessageDismissed={progression.finalMessageDismissed}
            onStartLevel={session.startLevel}
            onAdvanceDialogue={session.advanceLevelDialogue}
            onAdvanceEnding={session.advanceEnding}
            onDismissFinalMessage={session.dismissFinalMessage}
            onAnswerLevel={session.answerLevel}
            onReplayLevel={session.replayLevel}
          />
        ))}

        {monologueSourceIsVisible && currentMonologue && (
          <div
            className={`story-bar${
              currentMonologue.speaker === "hacker"
                ? " hacker-thought"
                : currentMonologue.kind === "event"
                  ? " system-event"
                  : ""
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="story-label">
              {currentMonologue.speaker === "hacker"
                ? "Hacker's Inner Monologue"
                : currentMonologue.kind === "event"
                  ? "BankyBank"
                  : "Thinking..."}
              <span>
                {progression.inheritanceStatus === "active"
                  ? "Inheritance"
                  : "Level 01"}
              </span>
            </div>
            <p>{currentMonologue.text}</p>
            {showMonologueNext && (
              <button
                className="story-next"
                onClick={continueMonologue}
                aria-label="Next"
              >
                Next <ChevronRight size={15} />
              </button>
            )}
          </div>
        )}

        {notificationOpen && (
          <NotificationCenter
            notifications={notifications}
            onOpen={session.openNotification}
          />
        )}

        <div className="taskbar">
          <button className="taskbar-start" onClick={session.toggleNotificationCenter} aria-label="Toggle notification center">
            <Image className="taskbar-logo" src={favicon} alt="" />
          </button>
          <div className="taskbar-divider" />
          <div className="taskbar-apps">
            {apps.map(({ id, label, icon: Icon, color }) => {
              const isOpen = windows.some((item) => item.id === id);
              return (
                <button className={`taskbar-app ${isOpen ? "is-open" : ""}`} key={id} onClick={() => session.launch(id)} aria-label={`Open ${label}`}>
                  <span className={`task-icon ${color}`}><Icon size={17} /></span>
                  {isOpen && <span className="taskbar-app-name">{label}</span>}
                </button>
              );
            })}
            {progression.bankyBankVipInstalled && (() => {
              const isOpen = windows.some((item) => item.id === bankyBankVipApp.id);
              const Icon = bankyBankVipApp.icon;
              return (
                <button
                  className={`taskbar-app ${isOpen ? "is-open" : ""}`}
                  onClick={() => session.launch(bankyBankVipApp.id)}
                  aria-label={`Open ${bankyBankVipApp.label}`}
                >
                  <span className={`task-icon ${bankyBankVipApp.color}`}>
                    <Icon size={17} />
                  </span>
                  {isOpen && (
                    <span className="taskbar-app-name">{bankyBankVipApp.label}</span>
                  )}
                </button>
              );
            })()}
          </div>
          <div className="taskbar-spacer" />
          <button
            className="taskbar-notifications"
            onClick={session.toggleNotificationCenter}
            aria-label={`Notifications${notifications.length > 0 ? `, ${notifications.length} unread` : ""}`}
          >
            <Bell size={17} />
            {notifications.length > 0 && <span className="notification-dot" />}
          </button>
          <div className="taskbar-time">{clock || "--:--"}<span>{dateLabel || "TODAY"}</span></div>
          <button
            className="taskbar-power"
            onClick={session.restartSystem}
            aria-label="Restart system"
          >
            <Power size={16} />
          </button>
        </div>
      </div>
    </main>
  );
}
