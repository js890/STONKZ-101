"use client";

import { ChevronRight, Cpu } from "lucide-react";
import { story } from "@/game/story";

export function TaskManagerApp({
  levelCompleted,
  onReplayLevel,
}: {
  levelCompleted: boolean;
  onReplayLevel: () => void;
}) {
  return (
    <div className="task-manager-app">
      <div className="exchange-top">
        <span className="app-eyebrow">LEVEL HISTORY</span>
        <span className="market-closed">
          {levelCompleted ? "1 COMPLETE" : "NO COMPLETED LEVELS"}
        </span>
      </div>
      <h2>Task Manager</h2>
      {levelCompleted ? (
        <>
          <div className="completed-level">
            <div>
              <span>LEVEL 01 · PROBABILITY + EXPECTED VALUE</span>
              <strong>{story.firstLevel.title}</strong>
            </div>
            <button className="level-action" onClick={onReplayLevel}>
              REPLAY <ChevronRight size={16} />
            </button>
          </div>
          <p className="task-manager-note">Replays are for practice; your first outcome stays on record.</p>
        </>
      ) : (
        <div className="exchange-empty">
          <Cpu size={20} />
          <span>NO COMPLETED LEVELS</span>
          <small>Finish a level and it will be available to replay here.</small>
        </div>
      )}
    </div>
  );
}
