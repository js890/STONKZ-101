"use client";

import { ChevronRight, Cpu } from "lucide-react";
import type { LevelId } from "@/game/progression";
import { story } from "@/game/story";

export function TaskManagerApp({
  levelCompleted,
  level2Completed,
  level3Completed,
  level2Unlocked,
  level3Unlocked,
  onReplayLevel,
}: {
  levelCompleted: boolean;
  level2Completed: boolean;
  level3Completed: boolean;
  level2Unlocked: boolean;
  level3Unlocked: boolean;
  onReplayLevel: (level: LevelId) => void;
}) {
  const completedCount = [
    levelCompleted,
    level2Completed,
    level3Completed,
  ].filter(Boolean).length;

  const levels: Array<{
    id: LevelId;
    topic: string;
    title: string;
    completed: boolean;
    unlocked: boolean;
  }> = [
    {
      id: 1,
      topic: story.firstLevel.topic,
      title: story.firstLevel.title,
      completed: levelCompleted,
      unlocked: true,
    },
    {
      id: 2,
      topic: story.secondLevel.topic,
      title: story.secondLevel.title,
      completed: level2Completed,
      unlocked: level2Unlocked,
    },
    {
      id: 3,
      topic: story.thirdLevel.topic,
      title: story.thirdLevel.title,
      completed: level3Completed,
      unlocked: level3Unlocked,
    },
  ];

  return (
    <div className="task-manager-app">
      <div className="exchange-top">
        <span className="app-eyebrow">LEVEL HISTORY</span>
        <span className="market-closed">
          {completedCount === 0
            ? "NO COMPLETED LEVELS"
            : `${completedCount} OF 3 COMPLETE`}
        </span>
      </div>
      <h2>Task Manager</h2>
      {completedCount === 0 ? (
        <div className="exchange-empty">
          <Cpu size={20} />
          <span>NO COMPLETED LEVELS</span>
          <small>Finish a level and it will be available to replay here.</small>
        </div>
      ) : (
        <>
          <div className="task-level-list">
            {levels.map((level) => (
              <div className="completed-level" key={level.id}>
                <div>
                  <span>{level.topic}</span>
                  <strong>{level.title}</strong>
                </div>
                {level.completed ? (
                  <button
                    className="level-action"
                    onClick={() => onReplayLevel(level.id)}
                  >
                    REPLAY <ChevronRight size={16} />
                  </button>
                ) : (
                  <span className="level-badge-muted">
                    {level.unlocked ? "IN PROGRESS" : "LOCKED"}
                  </span>
                )}
              </div>
            ))}
          </div>
          <p className="task-manager-note">
            Replays are for practice; your first outcomes remain on record in
            BankyBank.
          </p>
        </>
      )}
    </div>
  );
}
