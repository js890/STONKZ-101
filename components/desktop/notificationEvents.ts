import type { DesktopNotification } from "./types";

type NotificationEvent = Omit<DesktopNotification, "id">;

export const notificationEvents = {
  inheritanceReceived: {
    source: "BANKYBANK",
    title: "Deposit received: $1,000,000.00",
    detail: "From R. Vale · Click to review transaction",
    target: "bank",
  },
  firstLevelAvailable: {
    source: "CORDDIS",
    title: "Level 01 is ready: The Door Problem",
    detail: "A new message · Click to open Corddis",
    target: "corddis",
  },
  firstLevelCompleted: {
    source: "TASK MANAGER",
    title: "Level 01 complete.",
    detail: "Task Manager can replay completed levels.",
    target: "task-manager",
  },
  secondLevelAvailable: {
    source: "BANKYBANKVIP",
    title: "Level 02: Sterling Vance awaits",
    detail: "Platinum Concierge online · Click to open BankyBankVIP",
    target: "bank-vip",
  },
  secondLevelHackerMessage: {
    source: "CORDDIS",
    title: "Hacker is back online",
    detail: "New message · Click to open Corddis",
    target: "corddis",
  },
  secondLevelCompleted: {
    source: "TASK MANAGER",
    title: "Level 02 complete.",
    detail: "Replay Platinum Concierge anytime in Task Manager.",
    target: "task-manager",
  },
  thirdLevelAvailable: {
    source: "QUANTYQUANT",
    title: "Level 03: Invite token verified",
    detail: "3 live Quant Bounties open · Click to launch QuantyQuant",
    target: "quanty-quant",
  },
  thirdLevelCompleted: {
    source: "TASK MANAGER",
    title: "Level 03 complete.",
    detail: "All prototype levels unlocked for replay in Task Manager.",
    target: "task-manager",
  },
} satisfies Record<string, NotificationEvent>;
