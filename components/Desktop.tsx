"use client";

import { Bell, ChevronRight, Power } from "lucide-react";
import Image from "next/image";
import { AppWindow, type AppWindowHandlers } from "@/components/Applications";
import { appRegistry, getInstalledApps } from "@/components/desktop/appRegistry";
import { NotificationCenter } from "@/components/desktop/NotificationCenter";
import type { AppId } from "@/components/desktop/types";
import { useDesktopSession } from "@/components/desktop/useDesktopSession";
import { calculateQuantBountyDollars } from "@/game/finance";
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

  const installedApps = getInstalledApps({
    bankyBankVipInstalled: progression.bankyBankVipInstalled,
    quantyQuantInstalled: progression.quantyQuantInstalled,
  });

  const endingBeats = progression.levelAnswer
    ? story.firstLevel.endings[progression.levelAnswer].dialogue
    : null;
  const endingBeat = endingBeats?.[progression.endingLine];
  const dialogueBeat = story.firstLevel.dialogue[progression.dialogueLine];
  const inheritanceBeat = story.inheritance[progression.inheritanceLine];
  const isLastEndingBeat =
    endingBeats !== null &&
    progression.endingLine >= endingBeats.length - 1;

  const level2DebriefBeats = progression.level2Tier
    ? [
        ...story.secondLevel.debriefByTier[progression.level2Tier],
        ...story.secondLevel.debriefOutro,
      ]
    : [];
  const level2DialogueBeat =
    story.secondLevel.dialogue[progression.level2DialogueLine];
  const level2DebriefBeat = level2DebriefBeats[progression.level2DebriefLine];
  const level2CorddisBeat =
    story.secondLevel.corddisOutro[progression.level2CorddisLine];
  const isLastLevel2CorddisBeat =
    progression.level2CorddisLine >= story.secondLevel.corddisOutro.length - 1;

  const level3Score = progression.level3Replaying
    ? calculateQuantBountyDollars(progression.level3Answers).totalDollars
    : (progression.level3FirstBountyDollars ??
      calculateQuantBountyDollars(progression.level3Answers).totalDollars);
  const level3OutroBeats =
    level3Score >= 750
      ? story.thirdLevel.outro.highScore
      : level3Score >= 250
        ? story.thirdLevel.outro.midScore
        : story.thirdLevel.outro.lowScore;
  const level3IntroBeat = story.thirdLevel.intro[progression.level3IntroLine];
  const level3OutroBeat = level3OutroBeats[progression.level3OutroLine];

  type MonologueState = {
    source: AppId;
    chapter: string;
    speaker: "student" | "hacker" | "system";
    kind: "thought" | "event";
    text: string;
    onNext: () => void;
  };

  let activeMonologue: MonologueState | null = null;

  if (progression.inheritanceStatus === "active" && inheritanceBeat) {
    activeMonologue = {
      source: "bank",
      chapter: "Inheritance",
      speaker: inheritanceBeat.kind === "event" ? "system" : "student",
      kind: inheritanceBeat.kind,
      text: inheritanceBeat.text,
      onNext: session.advanceInheritance,
    };
  } else if (
    progression.levelStatus === "conversation" &&
    dialogueBeat?.kind === "thought"
  ) {
    activeMonologue = {
      source: "corddis",
      chapter: "Level 01",
      speaker: dialogueBeat.speaker,
      kind: "thought",
      text: dialogueBeat.text,
      onNext: session.advanceLevelDialogue,
    };
  } else if (
    progression.levelStatus === "complete" &&
    endingBeat?.kind === "thought" &&
    !progression.finalMessageDismissed
  ) {
    activeMonologue = {
      source: "corddis",
      chapter: "Level 01",
      speaker: endingBeat.speaker,
      kind: "thought",
      text: endingBeat.text,
      onNext: isLastEndingBeat
        ? session.dismissFinalMessage
        : session.advanceEnding,
    };
  } else if (
    progression.level2Status === "conversation" &&
    level2DialogueBeat?.kind === "thought"
  ) {
    activeMonologue = {
      source: "bank-vip",
      chapter: "Level 02",
      speaker: level2DialogueBeat.speaker,
      kind: "thought",
      text: level2DialogueBeat.text,
      onNext: session.advanceLevel2Dialogue,
    };
  } else if (
    progression.level2Status === "debrief" &&
    level2DebriefBeat?.kind === "thought"
  ) {
    activeMonologue = {
      source: "bank-vip",
      chapter: "Level 02",
      speaker: level2DebriefBeat.speaker,
      kind: "thought",
      text: level2DebriefBeat.text,
      onNext: session.advanceLevel2Debrief,
    };
  } else if (
    !progression.isReplaying &&
    progression.level2Status === "corddis_outro" &&
    !progression.level2FinalDismissed &&
    level2CorddisBeat?.kind === "thought"
  ) {
    activeMonologue = {
      source: "corddis",
      chapter: "Level 02",
      speaker: level2CorddisBeat.speaker,
      kind: "thought",
      text: level2CorddisBeat.text,
      onNext: isLastLevel2CorddisBeat
        ? session.dismissLevel2Final
        : session.advanceLevel2Corddis,
    };
  } else if (
    progression.level3Status === "intro" &&
    level3IntroBeat?.kind === "thought"
  ) {
    activeMonologue = {
      source: "quanty-quant",
      chapter: "Level 03",
      speaker: level3IntroBeat.speaker,
      kind: "thought",
      text: level3IntroBeat.text,
      onNext: session.advanceLevel3Intro,
    };
  } else if (
    progression.level3Status === "outro" &&
    !progression.level3FinalDismissed &&
    level3OutroBeat?.kind === "thought"
  ) {
    activeMonologue = {
      source: "quanty-quant",
      chapter: "Level 03",
      speaker: level3OutroBeat.speaker,
      kind: "thought",
      text: level3OutroBeat.text,
      onNext: session.advanceLevel3Outro,
    };
  }

  const monologueSourceIsVisible =
    activeMonologue !== null &&
    visibleWindows.some(
      (appWindow) => appWindow.id === activeMonologue?.source,
    );

  const windowHandlers: AppWindowHandlers = {
    onLaunchApp: session.launch,
    onStartLevel: session.startLevel,
    onAdvanceDialogue: session.advanceLevelDialogue,
    onAdvanceEnding: session.advanceEnding,
    onDismissFinalMessage: session.dismissFinalMessage,
    onAnswerLevel: session.answerLevel,
    onReplayLevel: session.replayLevel,
    onStartLevel2: session.startLevel2,
    onAdvanceLevel2Dialogue: session.advanceLevel2Dialogue,
    onSetVipAllocation: session.setVipAllocation,
    onSubmitVipPortfolio: session.submitVipPortfolio,
    onAdvanceLevel2Debrief: session.advanceLevel2Debrief,
    onAdvanceLevel2Corddis: session.advanceLevel2Corddis,
    onDismissLevel2Final: session.dismissLevel2Final,
    onStartLevel3: session.startLevel3,
    onAdvanceLevel3Intro: session.advanceLevel3Intro,
    onAnswerLevel3Module1: session.answerLevel3Module1,
    onNextLevel3Module1: session.nextLevel3Module1,
    onAnswerLevel3Module2: session.answerLevel3Module2,
    onNextLevel3Module2: session.nextLevel3Module2,
    onAnswerLevel3Module3: session.answerLevel3Module3,
    onNextLevel3Module3: session.nextLevel3Module3,
    onAdvanceLevel3Outro: session.advanceLevel3Outro,
  };

  if (progression.stage === "boot") {
    return (
      <main className="boot-screen">
        <div className="boot-terminal" aria-label="Stonkz 101 startup screen">
          <div className="boot-topline">
            <span>OSN&apos;T SYSTEMS</span>
            <span>PERSONAL COMPUTING · BUILD 03</span>
          </div>
          <div className="boot-logo">
            <Image
              className="boot-brand-image"
              src={favicon}
              alt=""
              priority
            />
            <p className="eyebrow">A MATH-MINDED FINANCIAL ADVENTURE</p>
            <h1>
              STONKZ <span>101</span>
            </h1>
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
          {installedApps.map(({ id, label, icon: Icon, color }) => (
            <button
              className="desktop-icon"
              key={id}
              onClick={() => session.launch(id)}
            >
              <span className={`app-icon ${color}`}>
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <span>{label}</span>
            </button>
          ))}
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
            progression={progression}
            handlers={windowHandlers}
          />
        ))}

        {monologueSourceIsVisible && activeMonologue && (
          <div
            className={`story-bar${
              activeMonologue.speaker === "hacker"
                ? " hacker-thought"
                : activeMonologue.kind === "event"
                  ? " system-event"
                  : ""
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="story-label">
              {activeMonologue.speaker === "hacker"
                ? "Hacker's Inner Monologue"
                : activeMonologue.kind === "event"
                  ? "BankyBank"
                  : "Thinking..."}
              <span>{activeMonologue.chapter}</span>
            </div>
            <p>{activeMonologue.text}</p>
            <button
              className="story-next"
              onClick={activeMonologue.onNext}
              aria-label="Next"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        )}

        {notificationOpen && (
          <NotificationCenter
            notifications={notifications}
            onOpen={session.openNotification}
          />
        )}

        <div className="taskbar">
          <button
            className="taskbar-start"
            onClick={session.toggleNotificationCenter}
            aria-label="Toggle notification center"
          >
            <Image className="taskbar-logo" src={favicon} alt="" />
          </button>
          <div className="taskbar-divider" />
          <div className="taskbar-apps">
            {installedApps.map(({ id, label, icon: Icon, color }) => {
              const isOpen = windows.some((item) => item.id === id);
              return (
                <button
                  className={`taskbar-app ${isOpen ? "is-open" : ""}`}
                  key={id}
                  onClick={() => session.launch(id)}
                  aria-label={`Open ${label}`}
                >
                  <span className={`task-icon ${color}`}>
                    <Icon size={17} />
                  </span>
                  {isOpen && <span className="taskbar-app-name">{label}</span>}
                </button>
              );
            })}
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
          <div className="taskbar-time">
            {clock || "--:--"}
            <span>{dateLabel || "TODAY"}</span>
          </div>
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
