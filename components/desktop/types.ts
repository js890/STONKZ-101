export type AppId =
  | "bank"
  | "corddis"
  | "task-manager"
  | "bank-vip"
  | "quanty-quant";

export type WindowState = {
  id: AppId;
  minimized: boolean;
  order: number;
};

export type DesktopNotification = {
  id: number;
  source: string;
  title: string;
  detail: string;
  target: AppId;
};

export type BankTransactionTimes = {
  inheritance: string;
  theft: string;
  reward: string;
  vipInvestment: string;
  quantReward: string;
};
