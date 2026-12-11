"use client";

import { ChevronRight } from "lucide-react";
import { appRegistry } from "./appRegistry";
import type { DesktopNotification } from "./types";

export function NotificationCenter({
  notifications,
  onOpen,
}: {
  notifications: DesktopNotification[];
  onOpen: (notification: DesktopNotification) => void;
}) {
  if (notifications.length === 0) return null;

  return (
    <div className="notification-stack" aria-label="Notifications">
      {notifications.map((notification) => {
        const { icon: Icon } = appRegistry[notification.target];
        return (
          <button
            className="notification-card"
            key={notification.id}
            onClick={() => onOpen(notification)}
            aria-label={`${notification.title} ${notification.detail}`}
          >
            <span className="notification-app">
              <Icon size={17} />
            </span>
            <span className="notification-copy">
              <span className="notification-source">
                {notification.source}
                <span>NOW</span>
              </span>
              <strong>{notification.title}</strong>
              <span>{notification.detail}</span>
            </span>
            <ChevronRight size={17} className="notification-chevron" />
          </button>
        );
      })}
    </div>
  );
}
