import { BadgeCheck, Cpu, Landmark, Mail, Terminal } from "lucide-react";
import type { AppId } from "./types";

export const appRegistry = {
  bank: {
    id: "bank",
    label: "BankyBank",
    title: "BankyBank — Everyday account",
    icon: Landmark,
    color: "mint",
  },
  corddis: {
    id: "corddis",
    label: "Corddis",
    title: "Corddis",
    icon: Mail,
    color: "blue",
  },
  "task-manager": {
    id: "task-manager",
    label: "Task Manager",
    title: "Task Manager",
    icon: Cpu,
    color: "blue",
  },
  "bank-vip": {
    id: "bank-vip",
    label: "BankyBankVIP",
    title: "BankyBankVIP — Platinum Concierge",
    icon: BadgeCheck,
    color: "orange",
  },
  "quanty-quant": {
    id: "quanty-quant",
    label: "QuantyQuant",
    title: "QuantyQuant // Alpha Terminal",
    icon: Terminal,
    color: "mint",
  },
} satisfies Record<
  AppId,
  {
    id: AppId;
    label: string;
    title: string;
    icon: typeof Landmark;
    color: string;
  }
>;

export const baseApps = [
  appRegistry.bank,
  appRegistry.corddis,
  appRegistry["task-manager"],
];

export function getInstalledApps({
  bankyBankVipInstalled,
  quantyQuantInstalled,
}: {
  bankyBankVipInstalled: boolean;
  quantyQuantInstalled: boolean;
}) {
  return [
    ...baseApps,
    ...(bankyBankVipInstalled ? [appRegistry["bank-vip"]] : []),
    ...(quantyQuantInstalled ? [appRegistry["quanty-quant"]] : []),
  ];
}
