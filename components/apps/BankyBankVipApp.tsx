"use client";

import {
  BadgeCheck,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  evaluateVipPortfolio,
  INITIAL_VIP_ALLOCATIONS,
  VIP_ALLOCATION_STEP_DOLLARS,
  VIP_ASSETS,
  VIP_BUDGET_DOLLARS,
  type DiversificationTier,
  type EconomicScenarioId,
  type VipAssetId,
  type VipPortfolioAllocations,
} from "@/game/finance";
import type { Level2Status } from "@/game/progression";
import { story, type LevelDialogueBeat } from "@/game/story";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const SCENARIO_META: Record<
  EconomicScenarioId,
  { label: string; summary: string }
> = {
  boom: {
    label: "Economic Boom",
    summary: "Strong consumer spending & easy credit.",
  },
  downturn: {
    label: "Downturn / Recession",
    summary: "Cyclical demand drops; staples & bonds cushion.",
  },
  rate_hike: {
    label: "Rate Hike Policy",
    summary: "Central bank raises rates to cool inflation.",
  },
};

function getLiveAdvisorRemark(
  allocations: VipPortfolioAllocations,
  score: number,
  remainingDollars: number,
): string {
  const total = VIP_BUDGET_DOLLARS - remainingDollars;
  if (total === 0) {
    return "Your Majesty's real $100,000 from BankyBank awaits! Spread it across multiple asset classes — never one lonely basket!";
  }
  const activeCount = VIP_ASSETS.filter(
    (asset) => (allocations[asset.id] ?? 0) > 0,
  ).length;
  const cryptoShare = (allocations.moontoast ?? 0) / total;
  if (cryptoShare >= 0.5) {
    return "Horrors! Putting that much real BankyBank cash into MoonToast Coin is statistically terrifying! Please add steady bonds and a broad index ETF!";
  }
  if (activeCount === 1 && remainingDollars === 0) {
    return "All $100,000 in ONE asset?! My monocle just cracked! Please diversify across sectors and asset classes before transferring real funds!";
  }
  if (remainingDollars > 0) {
    return `Coming together nicely! Allocate the remaining ${money.format(remainingDollars)} from BankyBank — aim for a blend of stocks, index ETF, and bonds.`;
  }
  if ((allocations.gov_bond ?? 0) === 0) {
    return "All-equity boldness! Yet without steady Treasury bonds, who cushions your portfolio during a sharp recession?";
  }
  if (score >= 72) {
    return "Pure fiscal poetry! Real capital diversified across sectors, asset classes, and policy climates.";
  }
  if (score >= 45) {
    return "A respectable mix! Compare all three 1-year market projections below — a little extra balance can smooth downturns further.";
  }
  return "Still fairly concentrated! Look closely at the Downturn stress test below — diversifying across asset classes softens that drop.";
}

function VipChatBeat({
  beat,
  index,
}: {
  beat: LevelDialogueBeat;
  index: number;
}) {
  if (beat.kind === "thought") return null;

  if (beat.kind === "event") {
    return (
      <div className="chat-event" key={index} role="status">
        {beat.text}
      </div>
    );
  }

  return (
    <div
      className={`message ${beat.speaker === "student" ? "sent" : "received vip-received"}`}
      key={index}
    >
      <span className="message-author">
        {beat.speaker === "student" ? "YOU" : "STERLING VANCE · VIP CONCIERGE"}
      </span>
      {beat.text}
    </div>
  );
}

export function BankyBankVipApp({
  level2Status,
  dialogueLine,
  debriefLine,
  tier,
  allocations,
  isReplaying,
  onStartLevel2,
  onAdvanceDialogue,
  onSetAllocation,
  onSubmitPortfolio,
  onAdvanceDebrief,
  onOpenCorddis,
}: {
  level2Status: Level2Status;
  dialogueLine: number;
  debriefLine: number;
  tier: DiversificationTier | null;
  allocations: VipPortfolioAllocations;
  isReplaying: boolean;
  onStartLevel2: () => void;
  onAdvanceDialogue: () => void;
  onSetAllocation: (allocations: VipPortfolioAllocations) => void;
  onSubmitPortfolio: () => void;
  onAdvanceDebrief: () => void;
  onOpenCorddis: () => void;
}) {
  const [activeScenario, setActiveScenario] =
    useState<EconomicScenarioId>("downturn");
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const boutiqueRef = useRef<HTMLDivElement>(null);

  const evaluation = evaluateVipPortfolio(allocations, VIP_BUDGET_DOLLARS);
  const scenarioOutcome = evaluation.scenarioResults[activeScenario];

  const debriefBeats: LevelDialogueBeat[] = tier
    ? [
        ...story.secondLevel.debriefByTier[tier],
        ...story.secondLevel.debriefOutro,
      ]
    : [];

  const currentChatBeat =
    level2Status === "conversation"
      ? story.secondLevel.dialogue[dialogueLine]
      : level2Status === "debrief"
        ? debriefBeats[debriefLine]
        : undefined;

  const showContinue =
    level2Status === "conversation" || level2Status === "debrief";

  useEffect(() => {
    if (level2Status === "shopping") {
      boutiqueRef.current?.scrollIntoView({ block: "nearest" });
    } else if (showContinue) {
      continueButtonRef.current?.scrollIntoView({ block: "center" });
    }
  }, [debriefLine, dialogueLine, level2Status, showContinue]);

  const adjustAsset = (assetId: VipAssetId, delta: number) => {
    const current = allocations[assetId] ?? 0;
    const nextValue = current + delta;
    if (nextValue < 0) return;
    if (delta > 0 && evaluation.remainingDollars < delta) return;
    onSetAllocation({ ...allocations, [assetId]: nextValue });
  };

  const applyPreset = (preset: "balanced" | "defensive" | "yolo" | "clear") => {
    if (preset === "clear") {
      onSetAllocation({ ...INITIAL_VIP_ALLOCATIONS });
      return;
    }
    if (preset === "balanced") {
      onSetAllocation({
        apex_tech: 20_000,
        staple_co: 10_000,
        mkt_index: 40_000,
        gov_bond: 30_000,
        moontoast: 0,
      });
      return;
    }
    if (preset === "defensive") {
      onSetAllocation({
        apex_tech: 0,
        staple_co: 30_000,
        mkt_index: 20_000,
        gov_bond: 50_000,
        moontoast: 0,
      });
      return;
    }
    onSetAllocation({
      ...INITIAL_VIP_ALLOCATIONS,
      moontoast: VIP_BUDGET_DOLLARS,
    });
  };

  return (
    <div className="chat-app vip-app">
      <div className="chat-header vip-header">
        <span className="chat-avatar vip-avatar">
          <BadgeCheck size={18} />
        </span>
        <span>
          <strong>{story.secondLevel.advisorName}</strong>
          <small>
            {story.secondLevel.advisorRole} ·{" "}
            {level2Status === "locked" ? "standby" : "at your beck and call"}
          </small>
        </span>
        <span className="vip-tier-pill">PLATINUM •• 0412</span>
      </div>

      {level2Status === "locked" ? (
        <div className="level-empty">
          <strong>Platinum lounge preparing your velvet rope.</strong>
          <span>Complete Level 01 in Corddis first to unlock VIP advisory.</span>
        </div>
      ) : level2Status === "available" ? (
        <div className="level-empty vip-welcome-card">
          <span className="app-eyebrow">INVITATION-ONLY CONCIERGE</span>
          <strong>
            Sterling Vance requests the honor of managing your portfolio.
          </strong>
          <span>{story.secondLevel.introGreeting}</span>
          <button className="level-action" onClick={onStartLevel2}>
            ENTER VIP LOUNGE <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <div className="level-conversation">
          {isReplaying && (
            <p className="level-replay-note">
              REPLAY · Practice run only; your recorded progress stays intact.
            </p>
          )}

          {(level2Status === "conversation"
            ? story.secondLevel.dialogue.slice(0, dialogueLine + 1)
            : story.secondLevel.dialogue
          ).map((beat, index) => (
            <VipChatBeat key={`vip-chat-${index}`} beat={beat} index={index} />
          ))}

          {level2Status === "conversation" &&
            currentChatBeat?.kind === "thought" && (
              <div className="chat-event" role="status">
                Inner monologue
              </div>
            )}

          {level2Status === "conversation" && (
            <button
              ref={continueButtonRef}
              className="level-action"
              onClick={onAdvanceDialogue}
            >
              Next <ChevronRight size={16} />
            </button>
          )}

          {level2Status === "shopping" && (
            <section
              ref={boutiqueRef}
              className="vip-boutique"
              aria-label="BankyBankVIP Curated Asset Boutique"
            >
              <div className="vip-boutique-head">
                <div>
                  <span className="app-eyebrow">
                    CURATED ASSET BOUTIQUE · $100K FROM BANKYBANK
                  </span>
                  <h3>Invest $100,000 From Your Account</h3>
                  <p className="vip-real-money-note">
                    Real transfer: confirming debits $100,000.00 from your
                    BankyBank checking balance into these holdings.
                  </p>
                </div>
                <div className="vip-budget-pill">
                  <span>TO ALLOCATE</span>
                  <strong>{money.format(evaluation.remainingDollars)}</strong>
                </div>
              </div>

              <div className="vip-mix-bar-wrap" aria-label="Portfolio class breakdown">
                <div className="vip-mix-bar">
                  {evaluation.classBreakdownPct.stocks > 0 && (
                    <div
                      className="vip-seg-stocks"
                      style={{
                        width: `${(evaluation.classBreakdownPct.stocks * evaluation.totalAllocatedDollars) / VIP_BUDGET_DOLLARS}%`,
                      }}
                    />
                  )}
                  {evaluation.classBreakdownPct.index > 0 && (
                    <div
                      className="vip-seg-index"
                      style={{
                        width: `${(evaluation.classBreakdownPct.index * evaluation.totalAllocatedDollars) / VIP_BUDGET_DOLLARS}%`,
                      }}
                    />
                  )}
                  {evaluation.classBreakdownPct.bonds > 0 && (
                    <div
                      className="vip-seg-bonds"
                      style={{
                        width: `${(evaluation.classBreakdownPct.bonds * evaluation.totalAllocatedDollars) / VIP_BUDGET_DOLLARS}%`,
                      }}
                    />
                  )}
                  {evaluation.classBreakdownPct.crypto > 0 && (
                    <div
                      className="vip-seg-crypto"
                      style={{
                        width: `${(evaluation.classBreakdownPct.crypto * evaluation.totalAllocatedDollars) / VIP_BUDGET_DOLLARS}%`,
                      }}
                    />
                  )}
                </div>
                <div className="vip-mix-legend">
                  <span>
                    <i className="vip-seg-stocks" /> Stocks{" "}
                    {evaluation.classBreakdownPct.stocks}%
                  </span>
                  <span>
                    <i className="vip-seg-index" /> Index ETF{" "}
                    {evaluation.classBreakdownPct.index}%
                  </span>
                  <span>
                    <i className="vip-seg-bonds" /> Bonds{" "}
                    {evaluation.classBreakdownPct.bonds}%
                  </span>
                  <span>
                    <i className="vip-seg-crypto" /> Crypto{" "}
                    {evaluation.classBreakdownPct.crypto}%
                  </span>
                </div>
              </div>

              <div className="vip-presets">
                <button
                  type="button"
                  className="vip-preset-btn"
                  onClick={() => applyPreset("balanced")}
                >
                  Balanced Mix
                </button>
                <button
                  type="button"
                  className="vip-preset-btn"
                  onClick={() => applyPreset("defensive")}
                >
                  Recession Shield
                </button>
                <button
                  type="button"
                  className="vip-preset-btn"
                  onClick={() => applyPreset("yolo")}
                >
                  All-In MoonToast
                </button>
                <button
                  type="button"
                  className="vip-preset-btn"
                  onClick={() => applyPreset("clear")}
                >
                  Reset
                </button>
              </div>

              <div className="vip-asset-list">
                {VIP_ASSETS.map((asset) => {
                  const amount = allocations[asset.id] ?? 0;
                  const weightPct = Math.round(
                    (amount / VIP_BUDGET_DOLLARS) * 100,
                  );
                  return (
                    <div
                      key={asset.id}
                      className={`vip-asset-row${amount > 0 ? " is-active" : ""}`}
                    >
                      <div className="vip-asset-meta">
                        <div className="vip-asset-title">
                          <strong>{asset.name}</strong>
                          <span className="vip-ticker">{asset.ticker}</span>
                          <span className="vip-class-badge">
                            {asset.assetClass}
                          </span>
                        </div>
                        <p className="vip-asset-stats">
                          {asset.sector} · Risk: {asset.riskLabel} · Exp.{" "}
                          {asset.expectedReturnPct}%/yr · Vol{" "}
                          {asset.volatilityPct}%
                        </p>
                        <small className="vip-asset-policy">
                          {asset.policyNote}
                        </small>
                      </div>
                      <div className="vip-asset-controls">
                        <div className="vip-amount-readout">
                          <strong>{money.format(amount)}</strong>
                          <span>{weightPct}%</span>
                        </div>
                        <div className="vip-stepper">
                          <button
                            type="button"
                            aria-label={`Decrease ${asset.name} by $10,000`}
                            disabled={amount <= 0}
                            onClick={() =>
                              adjustAsset(
                                asset.id,
                                -VIP_ALLOCATION_STEP_DOLLARS,
                              )
                            }
                          >
                            <Minus size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Increase ${asset.name} by $10,000`}
                            disabled={
                              evaluation.remainingDollars <
                              VIP_ALLOCATION_STEP_DOLLARS
                            }
                            onClick={() =>
                              adjustAsset(
                                asset.id,
                                VIP_ALLOCATION_STEP_DOLLARS,
                              )
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="vip-telemetry">
                <div className="vip-metrics-grid">
                  <div className="vip-metric">
                    <span>DIVERSIFICATION</span>
                    <strong>{evaluation.diversificationScore}/100</strong>
                  </div>
                  <div className="vip-metric">
                    <span>EXPECTED RETURN</span>
                    <strong>{evaluation.expectedReturnPct}%/yr</strong>
                  </div>
                  <div className="vip-metric">
                    <span>EST. VOLATILITY</span>
                    <strong>{evaluation.estimatedVolatilityPct}%</strong>
                  </div>
                </div>

                <div className="vip-stress-box">
                  <div className="vip-stress-tabs">
                    {(["boom", "downturn", "rate_hike"] as const).map(
                      (scenarioId) => (
                        <button
                          key={scenarioId}
                          type="button"
                          className={`vip-stress-tab${
                            activeScenario === scenarioId ? " is-selected" : ""
                          }`}
                          onClick={() => setActiveScenario(scenarioId)}
                        >
                          {SCENARIO_META[scenarioId].label}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="vip-stress-result">
                    <div>
                      <span>{SCENARIO_META[activeScenario].summary}</span>
                      <strong>
                        Projected 1-Year Portfolio Value:{" "}
                        {money.format(scenarioOutcome.endingDollars)}
                      </strong>
                    </div>
                    <strong
                      className={
                        scenarioOutcome.pnlDollars >= 0
                          ? "tone-positive"
                          : "tone-negative"
                      }
                    >
                      {scenarioOutcome.pnlDollars >= 0 ? "+" : "−"}
                      {money.format(Math.abs(scenarioOutcome.pnlDollars))} (
                      {scenarioOutcome.returnPct >= 0 ? "+" : ""}
                      {scenarioOutcome.returnPct}%)
                    </strong>
                  </div>
                </div>

                <div className="vip-advisor-whisper">
                  <Sparkles size={14} />
                  <span>
                    {getLiveAdvisorRemark(
                      allocations,
                      evaluation.diversificationScore,
                      evaluation.remainingDollars,
                    )}
                  </span>
                </div>

                <button
                  type="button"
                  className="level-action"
                  disabled={!evaluation.isComplete}
                  onClick={onSubmitPortfolio}
                >
                  {evaluation.isComplete
                    ? "INVEST $100,000 FROM BANKYBANK"
                    : `ALLOCATE ${money.format(evaluation.remainingDollars)} MORE TO INVEST`}
                  <ChevronRight size={16} />
                </button>
              </div>
            </section>
          )}

          {(level2Status === "debrief" ||
            level2Status === "corddis_outro" ||
            level2Status === "complete") && (
            <div className="vip-summary-card">
              <div className="vip-summary-head">
                <ShieldCheck size={16} />
                <strong>
                  Confirmed Boutique Mix · Score{" "}
                  {evaluation.diversificationScore}/100
                </strong>
              </div>
              <div className="vip-summary-pills">
                <span>Stocks {evaluation.classBreakdownPct.stocks}%</span>
                <span>Index {evaluation.classBreakdownPct.index}%</span>
                <span>Bonds {evaluation.classBreakdownPct.bonds}%</span>
                <span>Crypto {evaluation.classBreakdownPct.crypto}%</span>
                <span>Horizon: 5–10 Years</span>
              </div>
            </div>
          )}

          {level2Status === "debrief" &&
            debriefBeats
              .slice(0, debriefLine + 1)
              .map((beat, index) => (
                <VipChatBeat
                  key={`vip-debrief-${index}`}
                  beat={beat}
                  index={index}
                />
              ))}

          {(level2Status === "corddis_outro" || level2Status === "complete") &&
            debriefBeats.map((beat, index) => (
              <VipChatBeat
                key={`vip-debrief-done-${index}`}
                beat={beat}
                index={index}
              />
            ))}

          {level2Status === "debrief" &&
            currentChatBeat?.kind === "thought" && (
              <div className="chat-event" role="status">
                Inner monologue
              </div>
            )}

          {level2Status === "debrief" && (
            <button
              ref={continueButtonRef}
              className="level-action"
              onClick={onAdvanceDebrief}
            >
              Next <ChevronRight size={16} />
            </button>
          )}

          {level2Status === "corddis_outro" && (
            <div className="chat-handoff-card">
              <span>NEW MESSAGE ON CORDDIS</span>
              <strong>
                Hacker came back online while Sterling was polishing his
                monocle.
              </strong>
              <button
                type="button"
                className="level-action"
                onClick={onOpenCorddis}
              >
                OPEN CORDDIS MESSAGE <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
