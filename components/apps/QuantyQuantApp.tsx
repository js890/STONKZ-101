"use client";

import {
  Activity,
  ChevronRight,
  Landmark,
  Play,
  Terminal,
  Trophy,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  calculateContractEv,
  calculateQuantBountyDollars,
  QUANT_BOTS,
  QUANT_CONTRACTS,
  simulateAlgoCompounding,
  simulateKellyTrajectory,
  type KellyChoiceId,
  type Level3Answers,
  type QuantBotId,
  type QuantContractId,
} from "@/game/finance";
import type { Level3Status } from "@/game/progression";
import { story, type LevelDialogueBeat } from "@/game/story";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatSignedDollars(amount: number): string {
  if (amount > 0) return `+$${amount}`;
  if (amount < 0) return `−$${Math.abs(amount)}`;
  return "$0";
}

function formatCents(cents: number): string {
  const abs = Math.abs(cents / 100).toFixed(2);
  if (cents > 0) return `+$${abs}`;
  if (cents < 0) return `−$${abs}`;
  return `$${abs}`;
}

function QuantBeat({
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
      className={`message ${beat.speaker === "student" ? "sent" : "received"}`}
      key={index}
    >
      <span className="message-author">
        {beat.speaker === "student" ? "YOU" : "[MOD] HACKER"}
      </span>
      {beat.text}
    </div>
  );
}

function EquitySparkChart({
  series,
  baseline = 1_000,
  label,
}: {
  series: Array<{ name: string; color: string; curve: number[]; dashed?: boolean }>;
  baseline?: number;
  label: string;
}) {
  const width = 420;
  const height = 148;
  const padX = 14;
  const padY = 14;
  const allValues = [...series.flatMap((s) => s.curve), baseline];
  const minVal = Math.min(0, ...allValues);
  const maxVal = Math.max(baseline * 1.15, ...allValues);
  const span = Math.max(1, maxVal - minVal);
  const pointsCount = Math.max(2, series[0]?.curve.length ?? 2);

  const toX = (idx: number) =>
    padX + (idx / (pointsCount - 1)) * (width - padX * 2);
  const toY = (val: number) =>
    height - padY - ((val - minVal) / span) * (height - padY * 2);

  const baselineY = toY(baseline);

  return (
    <div className="qq-chart-wrap">
      <svg
        className="qq-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
      >
        <line
          x1={padX}
          y1={baselineY}
          x2={width - padX}
          y2={baselineY}
          stroke="#50647b"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        {series.map((item) => {
          const d = item.curve
            .map(
              (val, idx) =>
                `${idx === 0 ? "M" : "L"} ${toX(idx).toFixed(1)} ${toY(val).toFixed(1)}`,
            )
            .join(" ");
          return (
            <path
              key={item.name}
              d={d}
              fill="none"
              stroke={item.color}
              strokeWidth={item.dashed ? "1.6" : "2.4"}
              strokeDasharray={item.dashed ? "5 4" : undefined}
            />
          );
        })}
      </svg>
      <div className="qq-chart-legend">
        <span>Dashed gray: $1,000 start</span>
        {series.map((item) => (
          <span key={item.name} className="qq-legend-item">
            <i style={{ backgroundColor: item.color }} />
            {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function QuantyQuantApp({
  level3Status,
  introLine,
  outroLine,
  answers,
  feedbackSeen,
  isReplaying,
  firstBountyDollars,
  finalDismissed,
  onStartLevel3,
  onAdvanceIntro,
  onAnswerModule1,
  onNextModule1,
  onAnswerModule2,
  onNextModule2,
  onAnswerModule3,
  onNextModule3,
  onAdvanceOutro,
  onOpenBank,
  onOpenTaskManager,
}: {
  level3Status: Level3Status;
  introLine: number;
  outroLine: number;
  answers: Partial<Level3Answers>;
  feedbackSeen: boolean;
  isReplaying: boolean;
  firstBountyDollars: number | null;
  finalDismissed: boolean;
  onStartLevel3: () => void;
  onAdvanceIntro: () => void;
  onAnswerModule1: (contractId: QuantContractId) => void;
  onNextModule1: () => void;
  onAnswerModule2: (botId: QuantBotId) => void;
  onNextModule2: () => void;
  onAnswerModule3: (kellyId: KellyChoiceId) => void;
  onNextModule3: () => void;
  onAdvanceOutro: () => void;
  onOpenBank: () => void;
  onOpenTaskManager: () => void;
}) {
  const [selectedContract, setSelectedContract] =
    useState<QuantContractId>("rain_hackerville");
  const [selectedBot, setSelectedBot] = useState<QuantBotId>("bot_alpha");
  const [botSimRan, setBotSimRan] = useState(false);
  const [selectedKelly, setSelectedKelly] = useState<KellyChoiceId>("kelly_20");
  const continueRef = useRef<HTMLButtonElement>(null);

  const liveBounty = calculateQuantBountyDollars(answers);
  const sessionBountyTotal = liveBounty.totalDollars;

  const getOutroBeats = () => {
    const score = isReplaying
      ? liveBounty.totalDollars
      : (firstBountyDollars ?? liveBounty.totalDollars);
    if (score >= 750) return story.thirdLevel.outro.highScore;
    if (score >= 250) return story.thirdLevel.outro.midScore;
    return story.thirdLevel.outro.lowScore;
  };
  const outroBeats = getOutroBeats();
  const visibleOutroLine =
    level3Status === "complete" ? outroBeats.length - 1 : outroLine;
  const currentOutroBeat = outroBeats[visibleOutroLine];
  const showOutroNext = level3Status === "outro" && !finalDismissed;

  useEffect(() => {
    if (level3Status === "intro" || showOutroNext) {
      continueRef.current?.scrollIntoView({ block: "center" });
    }
  }, [introLine, level3Status, outroLine, showOutroNext]);

  const activeContractId = answers.contractId ?? selectedContract;
  const activeContract =
    QUANT_CONTRACTS.find((c) => c.id === activeContractId) ?? QUANT_CONTRACTS[0];
  const activeEv = calculateContractEv(activeContract);

  const botSimulations = QUANT_BOTS.map((bot) => ({
    bot,
    sim: simulateAlgoCompounding(bot, 1_000),
  }));
  const activeBotId = answers.botId ?? selectedBot;

  const activeKellyId = answers.kellyId ?? selectedKelly;
  const activeKellyMeta =
    story.thirdLevel.module3.choices.find((c) => c.id === activeKellyId) ??
    story.thirdLevel.module3.choices[1];
  const kellySim = simulateKellyTrajectory(activeKellyMeta.fraction, 1_000);
  const fullKellySim = simulateKellyTrajectory(0.2, 1_000);

  const progressStep =
    level3Status === "module1"
      ? "BOUNTY 1 OF 3"
      : level3Status === "module2"
        ? "BOUNTY 2 OF 3"
        : level3Status === "module3"
          ? "BOUNTY 3 OF 3"
          : level3Status === "outro" || level3Status === "complete"
            ? "BOUNTIES SETTLED"
            : "NODE #0412";

  return (
    <div className="qq-app">
      <div className="qq-header">
        <div className="qq-brand">
          <Terminal size={17} />
          <div>
            <strong>QUANTYQUANT // ALPHA TERMINAL</strong>
            <small>{progressStep} · INVITE KEY: expected_value &gt; 0</small>
          </div>
        </div>
        <div className="qq-bounty-badge">
          <span>SESSION BOUNTY</span>
          <strong
            className={
              sessionBountyTotal >= 0 ? "tone-positive" : "tone-negative"
            }
          >
            {formatSignedDollars(sessionBountyTotal)}
          </strong>
        </div>
      </div>

      {level3Status === "locked" ? (
        <div className="level-empty">
          <strong>Access denied.</strong>
          <span>Complete Level 02 to receive your QuantyQuant invite key.</span>
        </div>
      ) : level3Status === "available" ? (
        <div className="level-empty qq-gate">
          <span className="app-eyebrow">INVITE TOKEN DETECTED</span>
          <strong>
            Exclusive Hacker-Only Quantitative Finance Network
          </strong>
          <span>
            Three live cash-bounty modules: Expected Value &amp; Fees, Volatility
            Drag, and the Kelly Criterion.
          </span>
          <button className="level-action" onClick={onStartLevel3}>
            CONNECT TO TERMINAL <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <div className="qq-body">
          {isReplaying && (
            <p className="level-replay-note">
              REPLAY · Practice run only; BankyBank keeps your first bounty
              settlement.
            </p>
          )}

          {level3Status === "intro" && (
            <div className="level-conversation">
              {story.thirdLevel.intro
                .slice(0, introLine + 1)
                .map((beat, index) => (
                  <QuantBeat key={`qq-intro-${index}`} beat={beat} index={index} />
                ))}
              {story.thirdLevel.intro[introLine]?.kind === "thought" && (
                <div className="chat-event" role="status">
                  Inner monologue
                </div>
              )}
              <button
                ref={continueRef}
                className="level-action"
                onClick={onAdvanceIntro}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}

          {level3Status === "module1" && (
            <section className="qq-module" aria-label={story.thirdLevel.module1.title}>
              <span className="app-eyebrow">{story.thirdLevel.module1.badge}</span>
              <h3>{story.thirdLevel.module1.title}</h3>
              <p className="qq-explain">{story.thirdLevel.module1.explanation}</p>
              <p className="qq-prompt">{story.thirdLevel.module1.prompt}</p>

              <div className="qq-contract-grid">
                {QUANT_CONTRACTS.map((contract) => {
                  const isSelected = activeContractId === contract.id;
                  return (
                    <button
                      key={contract.id}
                      type="button"
                      disabled={feedbackSeen}
                      className={`qq-option-card${isSelected ? " is-selected" : ""}`}
                      onClick={() => setSelectedContract(contract.id)}
                    >
                      <strong>{contract.title}</strong>
                      <span>
                        Model Prob: {Math.round(contract.modelProbability * 100)}% ·
                        Payout: $1.00
                      </span>
                      <small>
                        Price ${(contract.priceCents / 100).toFixed(2)} · Fee $
                        {(contract.feeCents / 100).toFixed(2)}
                      </small>
                    </button>
                  );
                })}
              </div>

              <div className="qq-calc-box">
                <div className="qq-calc-head">
                  <span>EV INSPECTOR · {activeContract.title}</span>
                  <strong>
                    Net EV:{" "}
                    <em
                      className={
                        activeEv.netEvCents > 0 ? "tone-positive" : "tone-negative"
                      }
                    >
                      {formatCents(activeEv.netEvCents)} / share
                    </em>
                  </strong>
                </div>
                <div className="qq-formula-grid">
                  <div>
                    <span>FAIR VALUE (Prob × $1)</span>
                    <strong>${(activeEv.fairValueCents / 100).toFixed(2)}</strong>
                  </div>
                  <div>
                    <span>GROSS EV (Fair − Price)</span>
                    <strong>{formatCents(activeEv.grossEvCents)}</strong>
                  </div>
                  <div>
                    <span>FEE DRAG</span>
                    <strong>−${(activeContract.feeCents / 100).toFixed(2)}</strong>
                  </div>
                </div>
              </div>

              {!feedbackSeen ? (
                <button
                  type="button"
                  className="level-action"
                  onClick={() => onAnswerModule1(selectedContract)}
                >
                  EXECUTE CONTRACT TRADE <ChevronRight size={16} />
                </button>
              ) : (
                answers.contractId && (
                  <div className="qq-feedback">
                    <div className="qq-feedback-head">
                      <strong>
                        {story.thirdLevel.module1.feedback[answers.contractId]
                          .correct
                          ? "BOUNTY WON · +$250"
                          : "FEE TRAP · $0"}
                      </strong>
                    </div>
                    <p>
                      <strong>[MOD] Hacker:</strong>{" "}
                      {
                        story.thirdLevel.module1.feedback[answers.contractId]
                          .hacker
                      }
                    </p>
                    <p className="qq-thought-note">
                      <strong>Inner monologue:</strong>{" "}
                      {
                        story.thirdLevel.module1.feedback[answers.contractId]
                          .thought
                      }
                    </p>
                    <button
                      type="button"
                      className="level-action"
                      onClick={onNextModule1}
                    >
                      NEXT BOUNTY: VOLATILITY DRAG <ChevronRight size={16} />
                    </button>
                  </div>
                )
              )}
            </section>
          )}

          {level3Status === "module2" && (
            <section className="qq-module" aria-label={story.thirdLevel.module2.title}>
              <span className="app-eyebrow">{story.thirdLevel.module2.badge}</span>
              <h3>{story.thirdLevel.module2.title}</h3>
              <p className="qq-explain">{story.thirdLevel.module2.explanation}</p>
              <p className="qq-prompt">{story.thirdLevel.module2.prompt}</p>

              <div className="qq-sim-toolbar">
                <button
                  type="button"
                  className="sim-button"
                  onClick={() => setBotSimRan(true)}
                >
                  <Play size={13} />{" "}
                  {botSimRan ? "10-ROUND SIMULATION ACTIVE" : "SIMULATE 10 ROUNDS"}
                </button>
                <span>5 Wins &amp; 5 Losses starting from $1,000</span>
              </div>

              {botSimRan && (
                <EquitySparkChart
                  label="10-round compounding simulation for three bots"
                  series={[
                    {
                      name: "YOLO-9000",
                      color: "#f18075",
                      curve: botSimulations[0].sim.curve,
                    },
                    {
                      name: "Steady-Quant",
                      color: "#b7ef72",
                      curve: botSimulations[1].sim.curve,
                    },
                    {
                      name: "Flat-Line",
                      color: "#9fc5f0",
                      curve: botSimulations[2].sim.curve,
                      dashed: true,
                    },
                  ]}
                />
              )}

              <div className="qq-contract-grid">
                {botSimulations.map(({ bot, sim }) => {
                  const isSelected = activeBotId === bot.id;
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      disabled={feedbackSeen}
                      className={`qq-option-card${isSelected ? " is-selected" : ""}`}
                      onClick={() => setSelectedBot(bot.id)}
                    >
                      <strong>{bot.name}</strong>
                      <span>{bot.tagline}</span>
                      {botSimRan ? (
                        <small>
                          Avg: {sim.arithmeticMeanPct >= 0 ? "+" : ""}
                          {sim.arithmeticMeanPct}% · Compound:{" "}
                          {sim.geometricMeanPct >= 0 ? "+" : ""}
                          {sim.geometricMeanPct}% · End: {money.format(sim.endingDollars)}
                        </small>
                      ) : (
                        <small>Run simulation above to inspect compounding</small>
                      )}
                    </button>
                  );
                })}
              </div>

              {!feedbackSeen ? (
                <button
                  type="button"
                  className="level-action"
                  onClick={() => onAnswerModule2(selectedBot)}
                >
                  FUND SELECTED BOT <ChevronRight size={16} />
                </button>
              ) : (
                answers.botId && (
                  <div className="qq-feedback">
                    <div className="qq-feedback-head">
                      <strong>
                        {answers.botId === "bot_beta"
                          ? "BOUNTY WON · +$350"
                          : answers.botId === "bot_alpha"
                            ? "VOLATILITY WIPEOUT · −$100"
                            : "FLAT RESULT · $0"}
                      </strong>
                    </div>
                    <p>
                      <strong>[MOD] Hacker:</strong>{" "}
                      {story.thirdLevel.module2.feedback[answers.botId].hacker}
                    </p>
                    <p className="qq-thought-note">
                      <strong>Inner monologue:</strong>{" "}
                      {story.thirdLevel.module2.feedback[answers.botId].thought}
                    </p>
                    <button
                      type="button"
                      className="level-action"
                      onClick={onNextModule2}
                    >
                      NEXT BOUNTY: KELLY SIZING <ChevronRight size={16} />
                    </button>
                  </div>
                )
              )}
            </section>
          )}

          {level3Status === "module3" && (
            <section className="qq-module" aria-label={story.thirdLevel.module3.title}>
              <span className="app-eyebrow">{story.thirdLevel.module3.badge}</span>
              <h3>{story.thirdLevel.module3.title}</h3>
              <p className="qq-explain">{story.thirdLevel.module3.explanation}</p>
              <p className="qq-prompt">{story.thirdLevel.module3.prompt}</p>

              <div className="qq-kelly-grid">
                {story.thirdLevel.module3.choices.map((choice) => {
                  const isSelected = activeKellyId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={feedbackSeen}
                      className={`qq-option-card${isSelected ? " is-selected" : ""}`}
                      onClick={() => setSelectedKelly(choice.id)}
                    >
                      <strong>{choice.label}</strong>
                      <span>{choice.note}</span>
                    </button>
                  );
                })}
              </div>

              <EquitySparkChart
                label="20-trade Kelly position sizing bankroll trajectory"
                series={[
                  {
                    name: `${activeKellyMeta.label}`,
                    color: kellySim.ruined ? "#f18075" : "#b7ef72",
                    curve: kellySim.curve,
                  },
                  ...(activeKellyId !== "kelly_20"
                    ? [
                        {
                          name: "20% Full Kelly (Benchmark)",
                          color: "#9fc5f0",
                          curve: fullKellySim.curve,
                          dashed: true,
                        },
                      ]
                    : []),
                ]}
              />

              <div className="qq-formula-grid qq-kelly-stats">
                <div>
                  <span>20-TRADE ENDING BANKROLL</span>
                  <strong
                    className={
                      kellySim.endingDollars >= 1_000
                        ? "tone-positive"
                        : "tone-negative"
                    }
                  >
                    {money.format(kellySim.endingDollars)}
                  </strong>
                </div>
                <div>
                  <span>MAX DRAWDOWN</span>
                  <strong>{kellySim.maxDrawdownPct}%</strong>
                </div>
                <div>
                  <span>STATUS</span>
                  <strong>{kellySim.ruined ? "RUINED ($0)" : "SURVIVED"}</strong>
                </div>
              </div>

              {!feedbackSeen ? (
                <button
                  type="button"
                  className="level-action"
                  onClick={() => onAnswerModule3(selectedKelly)}
                >
                  LOCK IN POSITION SIZE <ChevronRight size={16} />
                </button>
              ) : (
                answers.kellyId && (
                  <div className="qq-feedback">
                    <div className="qq-feedback-head">
                      <strong>
                        {answers.kellyId === "kelly_20"
                          ? "OPTIMAL KELLY · +$400"
                          : answers.kellyId === "kelly_10"
                            ? "PRUDENT HALF-KELLY · +$300"
                            : answers.kellyId === "kelly_50"
                              ? "OVER-BETTING PENALTY · −$150"
                              : "BANKRUPTCY · −$300"}
                      </strong>
                    </div>
                    <p>
                      <strong>[MOD] Hacker:</strong>{" "}
                      {story.thirdLevel.module3.feedback[answers.kellyId].hacker}
                    </p>
                    <p className="qq-thought-note">
                      <strong>Inner monologue:</strong>{" "}
                      {story.thirdLevel.module3.feedback[answers.kellyId].thought}
                    </p>
                    <button
                      type="button"
                      className="level-action"
                      onClick={onNextModule3}
                    >
                      SETTLE BOUNTIES &amp; VIEW RESULTS{" "}
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )
              )}
            </section>
          )}

          {(level3Status === "outro" || level3Status === "complete") && (
            <div className="level-conversation">
              {outroBeats
                .slice(0, visibleOutroLine + 1)
                .map((beat, index) => (
                  <QuantBeat key={`qq-outro-${index}`} beat={beat} index={index} />
                ))}
              {showOutroNext && currentOutroBeat?.kind === "thought" && (
                <div className="chat-event" role="status">
                  Inner monologue
                </div>
              )}
              {showOutroNext && (
                <button
                  ref={continueRef}
                  className="level-action"
                  onClick={onAdvanceOutro}
                >
                  Next <ChevronRight size={16} />
                </button>
              )}

              {level3Status === "complete" && (
                <div className="qq-scorecard">
                  <div className="qq-scorecard-head">
                    <Trophy size={18} />
                    <div>
                      <span className="app-eyebrow">
                        PROTOTYPE COMPLETE · QUANTYQUANT LEDGER
                      </span>
                      <h3>Final Quant Scorecard</h3>
                    </div>
                  </div>
                  <div className="qq-score-rows">
                    <div>
                      <span>Bounty 01 · Expected Value &amp; Fees</span>
                      <strong>{formatSignedDollars(liveBounty.module1Dollars)}</strong>
                    </div>
                    <div>
                      <span>Bounty 02 · Volatility Drag</span>
                      <strong>{formatSignedDollars(liveBounty.module2Dollars)}</strong>
                    </div>
                    <div>
                      <span>Bounty 03 · Kelly Criterion</span>
                      <strong>{formatSignedDollars(liveBounty.module3Dollars)}</strong>
                    </div>
                    <div className="qq-score-total">
                      <span>TOTAL QUANTYQUANT SETTLEMENT</span>
                      <strong>
                        {formatSignedDollars(liveBounty.totalDollars)}
                      </strong>
                    </div>
                  </div>
                  <div className="qq-score-actions">
                    <button
                      type="button"
                      className="level-action"
                      onClick={onOpenBank}
                    >
                      <Landmark size={15} /> CHECK BANKYBANK
                    </button>
                    <button
                      type="button"
                      className="sim-button"
                      onClick={onOpenTaskManager}
                    >
                      <Activity size={15} /> REPLAY IN TASK MANAGER
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
