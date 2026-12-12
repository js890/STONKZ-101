"use client";

import { Bell, ChevronRight, Diamond, Power } from "lucide-react";
import Image from "next/image";
import { AppWindow } from "@/components/Applications";
import { apps, appRegistry } from "@/components/desktop/appRegistry";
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
  const endingMonologue = progression.levelAnswer
    ? story.firstLevel.endings[progression.levelAnswer].innerMonologue
    : null;
  const endingMonologueText = endingMonologue?.[progression.endingLine];
  const activeBeat = story.firstLevel.dialogue[progression.dialogueLine];
  const currentMonologue =
    progression.levelStatus === "conversation" &&
    activeBeat?.kind === "thought"
      ? activeBeat
      : progression.levelStatus === "active"
        ? { speaker: "student" as const, text: story.firstLevel.hint }
        : progression.levelStatus === "complete" && endingMonologueText
          ? {
              speaker: "student" as const,
              text: endingMonologueText,
            }
          : null;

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
            <div
              className="desktop-icon installed-app-icon"
              role="img"
              aria-label="BankyBankVIP application installed"
            >
              <span className="app-icon mint" aria-hidden="true">
                <Diamond size={22} strokeWidth={1.8} />
              </span>
              <span>BankyBankVIP</span>
            </div>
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
            levelAnswer={progression.levelAnswer}
            firstLevelAnswer={progression.firstLevelAnswer}
            levelCompleted={progression.levelCompleted}
            isReplaying={progression.isReplaying}
            onStartLevel={session.startLevel}
            onAdvanceDialogue={session.advanceLevelDialogue}
            onAnswerLevel={session.answerLevel}
            onReplayLevel={session.replayLevel}
          />
        ))}

        {progression.inheritanceStatus === "active" && (
          <div className="story-bar" role="status" aria-live="polite">
            <div className="story-label">INNER MONOLOGUE <span>LEVEL 01</span></div>
            <p>{story.inheritance[progression.inheritanceLine]}</p>
            {progression.inheritanceLine < story.inheritance.length - 1 ? (
              <button
                className="story-next"
                onClick={session.advanceInheritance}
                aria-label="Continue thinking"
              >
                NEXT <ChevronRight size={15} />
              </button>
            ) : (
              <button
                className="story-next"
                onClick={session.advanceInheritance}
              >
                GOT IT <ChevronRight size={14} />
              </button>
            )}
          </div>
        )}

        {progression.inheritanceStatus !== "active" && currentMonologue && (
          <div
            className={`story-bar${currentMonologue.speaker === "hacker" ? " hacker-thought" : ""}`}
            role="status"
            aria-live="polite"
          >
            <div className="story-label">
              {currentMonologue.speaker === "hacker"
                ? "HACKER'S INNER MONOLOGUE"
                : "INNER MONOLOGUE"}
              <span>LEVEL 01</span>
            </div>
            <p>{currentMonologue.text}</p>
            {progression.levelStatus === "complete" &&
              progression.endingLine < (endingMonologue?.length ?? 0) - 1 && (
                <button
                  className="story-next"
                  onClick={session.advanceEnding}
                  aria-label="Continue inner monologue"
                >
                  NEXT <ChevronRight size={15} />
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
