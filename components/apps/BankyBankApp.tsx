"use client";

import { ArrowDownLeft, ArrowUpRight, Briefcase, CircleHelp } from "lucide-react";
import {
  calculateBankBalance,
  VIP_ASSETS,
  type VipPortfolioAllocations,
} from "@/game/finance";
import { story } from "@/game/story";
import type { BankTransactionTimes } from "@/components/desktop/types";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const wholeMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function BankyBankApp({
  bankTransactionTimes,
  vipInvestedDollars = 0,
  vipAllocations = null,
  quantRewardDollars,
}: {
  bankTransactionTimes: BankTransactionTimes;
  vipInvestedDollars?: number;
  vipAllocations?: VipPortfolioAllocations | null;
  quantRewardDollars: number | null;
}) {
  const theftIsRecorded = bankTransactionTimes.theft !== "";
  const rewardIsRecorded = bankTransactionTimes.reward !== "";
  const vipIsRecorded =
    bankTransactionTimes.vipInvestment !== "" && vipInvestedDollars > 0;
  const quantIsRecorded =
    bankTransactionTimes.quantReward !== "" && quantRewardDollars !== null;
  const balance = calculateBankBalance({
    inheritanceDollars: story.transaction.amount,
    stolenDollars: story.firstLevel.stolenAmount,
    theftRecorded: theftIsRecorded,
    rewardRecorded: rewardIsRecorded,
    vipInvestedDollars: vipIsRecorded ? vipInvestedDollars : 0,
    quantRewardDollars: quantIsRecorded ? quantRewardDollars : 0,
  });

  const activeHoldings = vipAllocations
    ? VIP_ASSETS.filter((asset) => (vipAllocations[asset.id] ?? 0) > 0)
    : [];

  return (
    <div className="bank-app">
      <div className="bank-heading">
        <div>
          <span className="app-eyebrow">EVERYDAY ACCOUNT</span>
          <h2>Good morning.</h2>
        </div>
        <span className="account-tag">•• 0412</span>
      </div>
      <div className="balance-card">
        <span>AVAILABLE CASH BALANCE</span>
        <strong>{money.format(balance)}</strong>
        <span>
          {vipIsRecorded
            ? `USD · Plus ${money.format(vipInvestedDollars)} invested in BankyBankVIP`
            : "USD · Spend responsibly - or at least convincingly."}
        </span>
      </div>
      {vipIsRecorded && activeHoldings.length > 0 && (
        <div className="bank-holdings-card">
          <div className="bank-holdings-head">
            <span>
              <Briefcase size={14} /> BANKYBANKVIP PORTFOLIO HOLDINGS
            </span>
            <strong>{money.format(vipInvestedDollars)}</strong>
          </div>
          <div className="bank-holdings-pills">
            {activeHoldings.map((asset) => (
              <span key={asset.id}>
                {asset.ticker} · {wholeMoney.format(vipAllocations![asset.id])}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="transactions-heading">
        <strong>Recent activity</strong>
        <span>LOCAL TIME</span>
      </div>
      <div className="transaction-row">
        <span className="transaction-icon">
          <ArrowDownLeft size={17} />
        </span>
        <span className="transaction-info">
          <strong>{story.transaction.description}</strong>
          <span>
            {bankTransactionTimes.inheritance} · REF {story.transaction.reference}
          </span>
        </span>
        <strong className="transaction-amount">
          +{money.format(story.transaction.amount)}
        </strong>
      </div>
      {theftIsRecorded && (
        <div className="transaction-row">
          <span className="transaction-icon negative">
            <ArrowUpRight size={17} />
          </span>
          <span className="transaction-info">
            <strong>Unrecognized transfer</strong>
            <span>{bankTransactionTimes.theft} · UNDER REVIEW</span>
          </span>
          <strong className="transaction-amount negative">
            −{money.format(story.firstLevel.stolenAmount)}
          </strong>
        </div>
      )}
      {rewardIsRecorded && (
        <div className="transaction-row">
          <span className="transaction-icon">
            <ArrowDownLeft size={17} />
          </span>
          <span className="transaction-info">
            <strong>Hacker reward · return + bonus</strong>
            <span>{bankTransactionTimes.reward} · CORDDIS</span>
          </span>
          <strong className="transaction-amount">
            +{money.format(story.firstLevel.stolenAmount * 2)}
          </strong>
        </div>
      )}
      {vipIsRecorded && (
        <div className="transaction-row">
          <span className="transaction-icon negative">
            <ArrowUpRight size={17} />
          </span>
          <span className="transaction-info">
            <strong>Portfolio purchase · BankyBankVIP</strong>
            <span>{bankTransactionTimes.vipInvestment} · SECURITIES</span>
          </span>
          <strong className="transaction-amount negative">
            −{money.format(vipInvestedDollars)}
          </strong>
        </div>
      )}
      {quantIsRecorded && (
        <div className="transaction-row">
          <span
            className={`transaction-icon${quantRewardDollars < 0 ? " negative" : ""}`}
          >
            {quantRewardDollars < 0 ? (
              <ArrowUpRight size={17} />
            ) : (
              <ArrowDownLeft size={17} />
            )}
          </span>
          <span className="transaction-info">
            <strong>QuantyQuant bounty settlement</strong>
            <span>{bankTransactionTimes.quantReward} · QUANTYQUANT</span>
          </span>
          <strong
            className={`transaction-amount${quantRewardDollars < 0 ? " negative" : ""}`}
          >
            {quantRewardDollars < 0
              ? `−${money.format(Math.abs(quantRewardDollars))}`
              : `+${money.format(quantRewardDollars)}`}
          </strong>
        </div>
      )}
      <div className="bank-footnote">
        <CircleHelp size={14} /> Unexpected? You may want to sit down.
      </div>
    </div>
  );
}
