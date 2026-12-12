export function calculateBankBalance({
  inheritanceDollars,
  stolenDollars,
  theftRecorded,
  rewardRecorded,
}: {
  inheritanceDollars: number;
  stolenDollars: number;
  theftRecorded: boolean;
  rewardRecorded: boolean;
}): number {
  const theft = theftRecorded ? stolenDollars : 0;
  const reward = theftRecorded && rewardRecorded ? stolenDollars * 2 : 0;

  return inheritanceDollars - theft + reward;
}
