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
} satisfies Record<
  "inheritanceReceived" | "firstLevelAvailable" | "firstLevelCompleted",
  NotificationEvent
>;
