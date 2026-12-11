"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  CircleHelp,
} from "lucide-react";
import { calculateBankBalance } from "@/game/finance";
import type { LevelStatus } from "@/game/progression";
import { story, type LevelAnswer } from "@/game/story";
import type { BankTransactionTimes } from "@/components/desktop/types";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function BankyBankApp({
  bankTransactionTimes,
  levelStatus,
  firstLevelAnswer,
}: {
  bankTransactionTimes: BankTransactionTimes;
  levelStatus: LevelStatus;
  firstLevelAnswer: LevelAnswer | null;
}) {
  const theftIsRecorded = levelStatus !== "locked";
  const theftWasRecovered = firstLevelAnswer === "switch";
  const balance = calculateBankBalance({
    inheritanceDollars: story.transaction.amount,
    stolenDollars: story.firstLevel.stolenAmount,
    theftRecorded: theftIsRecorded,
    firstLevelAnswer,
  });

  return (
    <div className="bank-app">
      <div className="bank-heading">
        <div><span className="app-eyebrow">EVERYDAY ACCOUNT</span><h2>Good morning.</h2></div>
        <span className="account-tag">•• 0412</span>
      </div>
      <div className="balance-card">
        <span>AVAILABLE BALANCE</span>
        <strong>{money.format(balance)}</strong>
        <span>USD · Spend responsibly - or at least convincingly.</span>
      </div>
      <div className="transactions-heading"><strong>Recent activity</strong><span>LOCAL TIME</span></div>
      <div className="transaction-row">
        <span className="transaction-icon"><ArrowDownLeft size={17} /></span>
        <span className="transaction-info"><strong>{story.transaction.description}</strong><span>{bankTransactionTimes.inheritance} · REF {story.transaction.reference}</span></span>
        <strong className="transaction-amount">+{money.format(story.transaction.amount)}</strong>
      </div>
      {theftIsRecorded && (
        <div className="transaction-row">
          <span className="transaction-icon"><ArrowUpRight size={17} /></span>
          <span className="transaction-info">
            <strong>Unrecognized transfer</strong>
            <span>{bankTransactionTimes.theft} · UNDER REVIEW</span>
          </span>
          <strong className="transaction-amount">
            −{money.format(story.firstLevel.stolenAmount)}
          </strong>
        </div>
      )}
      {theftWasRecovered && (
        <div className="transaction-row">
          <span className="transaction-icon"><ArrowDownLeft size={17} /></span>
          <span className="transaction-info">
            <strong>Hacker reward · return + bonus</strong>
            <span>{bankTransactionTimes.reward} · CORDDIS</span>
          </span>
          <strong className="transaction-amount">
            +{money.format(story.firstLevel.stolenAmount * 2)}
          </strong>
        </div>
      )}
      <div className="bank-footnote"><CircleHelp size={14} /> Unexpected? You may want to sit down.</div>
    </div>
  );
}
