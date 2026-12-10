import type { LevelAnswer } from "@/game/story";

export function calculateBankBalance({
  inheritanceDollars,
  stolenDollars,
  theftRecorded,
  firstLevelAnswer,
}: {
  inheritanceDollars: number;
  stolenDollars: number;
  theftRecorded: boolean;
  firstLevelAnswer: LevelAnswer | null;
}): number {
  const theft = theftRecorded ? stolenDollars : 0;
  const reward =
    theftRecorded && firstLevelAnswer === "switch" ? stolenDollars * 2 : 0;

  return inheritanceDollars - theft + reward;
}
