"use client";

import {
  Activity,
  BookOpen,
  Calculator,
  ChevronRight,
  Landmark,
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
  xAxisLabel,
}: {
  series: Array<{ name: string; color: string; curve: number[]; dashed?: boolean }>;
  baseline?: number;
  label: string;
  xAxisLabel: string;
}) {
  const width = 440;
  const height = 160;
  const padLeft = 50;
  const padRight = 14;
  const padY = 16;
  const allValues = [...series.flatMap((s) => s.curve), baseline];
  const minVal = Math.min(0, ...allValues);
  const maxVal = Math.max(baseline * 1.15, ...allValues);
  const span = Math.max(1, maxVal - minVal);
  const pointsCount = Math.max(2, series[0]?.curve.length ?? 2);

  const toX = (idx: number) =>
    padLeft + (idx / (pointsCount - 1)) * (width - padLeft - padRight);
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
        <text
          x={padLeft - 6}
          y={padY + 4}
          textAnchor="end"
          fill="#718096"
          fontSize="9"
        >
          {money.format(Math.round(maxVal))}
        </text>
        <text
          x={padLeft - 6}
          y={baselineY + 3}
          textAnchor="end"
          fill="#99a6b8"
          fontSize="9"
        >
          {money.format(baseline)}
        </text>
        <text
          x={padLeft - 6}
          y={height - padY}
          textAnchor="end"
          fill="#718096"
          fontSize="9"
        >
          {money.format(Math.round(minVal))}
        </text>
        <line
          x1={padLeft}
          y1={baselineY}
          x2={width - padRight}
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
          const lastVal = item.curve[item.curve.length - 1] ?? baseline;
          return (
            <g key={item.name}>
              <path
                d={d}
                fill="none"
                stroke={item.color}
                strokeWidth={item.dashed ? "1.6" : "2.4"}
                strokeDasharray={item.dashed ? "5 4" : undefined}
              />
              <circle
                cx={toX(item.curve.length - 1)}
                cy={toY(lastVal)}
                r="3"
                fill={item.color}
              />
            </g>
          );
        })}
      </svg>
      <div className="qq-chart-legend">
        <span>{xAxisLabel}</span>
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

function EvScratchpad() {
  const [probInput, setProbInput] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [feeInput, setFeeInput] = useState("");

  const prob = Number(probInput);
  const price = Number(priceInput);
  const fee = Number(feeInput);
  const hasAll =
    probInput.trim() !== "" &&
    priceInput.trim() !== "" &&
    feeInput.trim() !== "" &&
    Number.isFinite(prob) &&
    Number.isFinite(price) &&
    Number.isFinite(fee);

  const fairDollars = hasAll ? (prob / 100) * 1.0 : 0;
  const grossDollars = hasAll ? fairDollars - price : 0;
  const netDollars = hasAll ? grossDollars - fee : 0;

  return (
    <div className="qq-scratchpad">
      <div className="qq-scratchpad-head">
        <span>
          <Calculator size={13} /> OPTIONAL MATH SCRATCHPAD (BLANK CALCULATOR)
        </span>
        {(probInput || priceInput || feeInput) && (
          <button
            type="button"
            className="qq-clear-btn"
            onClick={() => {
              setProbInput("");
              setPriceInput("");
              setFeeInput("");
            }}
          >
            Clear
          </button>
        )}
      </div>
      <div className="qq-scratchpad-inputs">
        <label>
          <span>Chance (%)</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="e.g. 40"
            value={probInput}
            onChange={(e) => setProbInput(e.target.value)}
          />
        </label>
        <label>
          <span>Price ($)</span>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="e.g. 0.30"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
          />
        </label>
        <label>
          <span>Fee ($)</span>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="e.g. 0.04"
            value={feeInput}
            onChange={(e) => setFeeInput(e.target.value)}
          />
        </label>
      </div>
      {hasAll ? (
        <div className="qq-scratchpad-output">
          <span>Fair Value: ${fairDollars.toFixed(2)}</span>
          <span>
            Before Fee: {grossDollars >= 0 ? "+" : "−"}$
            {Math.abs(grossDollars).toFixed(2)}
          </span>
          <strong>
            Net EV: {netDollars >= 0 ? "+" : "−"}$
            {Math.abs(netDollars).toFixed(2)}
          </strong>
        </div>
      ) : (
        <p className="qq-scratchpad-hint">
          Type any contract&apos;s Chance %, Price, and Fee above to check your
          arithmetic.
        </p>
      )}
    </div>
  );
}

function CompoundingScratchpad() {
  const [winInput, setWinInput] = useState("");
  const [lossInput, setLossInput] = useState("");

  const winPct = Number(winInput);
  const lossPct = Number(lossInput);
  const hasBoth =
    winInput.trim() !== "" &&
    lossInput.trim() !== "" &&
    Number.isFinite(winPct) &&
    Number.isFinite(lossPct);

  const winFactor = hasBoth ? 1 + winPct / 100 : 1;
  const lossFactor = hasBoth ? 1 + lossPct / 100 : 1;
  const pairMultiplier = hasBoth ? winFactor * lossFactor : 1;
  const pairPct = (pairMultiplier - 1) * 100;

  return (
    <div className="qq-scratchpad">
      <div className="qq-scratchpad-head">
        <span>
          <Calculator size={13} /> OPTIONAL 2-ROUND MULTIPLIER SCRATCHPAD
        </span>
        {(winInput || lossInput) && (
          <button
            type="button"
            className="qq-clear-btn"
            onClick={() => {
              setWinInput("");
              setLossInput("");
            }}
          >
            Clear
          </button>
        )}
      </div>
      <div className="qq-scratchpad-inputs qq-scratchpad-inputs-2">
        <label>
          <span>Win % (e.g. 20)</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="e.g. 20"
            value={winInput}
            onChange={(e) => setWinInput(e.target.value)}
          />
        </label>
        <label>
          <span>Loss % (e.g. -10)</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="e.g. -10"
            value={lossInput}
            onChange={(e) => setLossInput(e.target.value)}
          />
        </label>
      </div>
      {hasBoth ? (
        <div className="qq-scratchpad-output">
          <span>
            Factors: {winFactor.toFixed(2)} × {lossFactor.toFixed(2)}
          </span>
          <strong>
            Pair Multiplier: {pairMultiplier.toFixed(4)}× (
            {pairPct >= 0 ? "+" : ""}
            {pairPct.toFixed(2)}% per Win+Loss)
          </strong>
        </div>
      ) : (
        <p className="qq-scratchpad-hint">
          Enter a bot&apos;s Win % and Loss % (like -50) to see whether a
          win-loss pair ends above or below 1.00×.
        </p>
      )}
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
  const [selectedKelly, setSelectedKelly] = useState<KellyChoiceId>("kelly_20");
  const [showAllKellyCurves, setShowAllKellyCurves] = useState(true);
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
  const botSimulations = QUANT_BOTS.map((bot) => ({
    bot,
    sim: simulateAlgoCompounding(bot, 1_000),
  }));
  const activeBotId = answers.botId ?? selectedBot;

  const activeKellyId = answers.kellyId ?? selectedKelly;
  const activeKellyMeta =
    story.thirdLevel.module3.choices.find((c) => c.id === activeKellyId) ??
    story.thirdLevel.module3.choices[1];
  const kellyBenchmarks = story.thirdLevel.module3.choices.map((choice) => ({
    choice,
    sim: simulateKellyTrajectory(choice.fraction, 1_000),
  }));
  const activeKellyEntry =
    kellyBenchmarks.find((item) => item.choice.id === activeKellyId) ??
    kellyBenchmarks[1];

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

  const showStepper =
    level3Status === "module1" ||
    level3Status === "module2" ||
    level3Status === "module3" ||
    level3Status === "outro" ||
    level3Status === "complete";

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
            Three beginner-friendly real-cash math bounties: Expected Value &amp;
            Fees, Volatility Drag, and Position Sizing (Kelly Criterion).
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

          {showStepper && (
            <div className="qq-stepper" aria-label="Bounty progress">
              <span
                className={
                  level3Status === "module1"
                    ? "is-current"
                    : "is-done"
                }
              >
                01 · Expected Value
              </span>
              <span
                className={
                  level3Status === "module2"
                    ? "is-current"
                    : level3Status === "module3" ||
                        level3Status === "outro" ||
                        level3Status === "complete"
                      ? "is-done"
                      : ""
                }
              >
                02 · Volatility Drag
              </span>
              <span
                className={
                  level3Status === "module3"
                    ? "is-current"
                    : level3Status === "outro" || level3Status === "complete"
                      ? "is-done"
                      : ""
                }
              >
                03 · Kelly Sizing
              </span>
            </div>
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
            <section
              className="qq-module"
              aria-label={story.thirdLevel.module1.title}
            >
              <span className="app-eyebrow">
                {story.thirdLevel.module1.badge}
              </span>
              <h3>{story.thirdLevel.module1.title}</h3>
              <p className="qq-explain">
                {story.thirdLevel.module1.explanation}
              </p>

              <div className="qq-lesson-box">
                <div className="qq-lesson-head">
                  <BookOpen size={14} /> HOW TO SOLVE THIS STEP BY STEP
                </div>
                <ul className="qq-lesson-list">
                  {story.thirdLevel.module1.lessonSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <div className="qq-example-box">
                  <strong>{story.thirdLevel.module1.workedExample.title}</strong>
                  <span>{story.thirdLevel.module1.workedExample.inputs}</span>
                  <ul>
                    {story.thirdLevel.module1.workedExample.steps.map(
                      (step) => (
                        <li key={step}>{step}</li>
                      ),
                    )}
                  </ul>
                </div>
              </div>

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
                        Chance of YES:{" "}
                        {Math.round(contract.modelProbability * 100)}%
                      </span>
                      <span>
                        Payout if YES: ${(contract.payoutCents / 100).toFixed(2)}
                      </span>
                      <small>
                        Ticket Price: ${(contract.priceCents / 100).toFixed(2)}{" "}
                        · Platform Fee: ${(contract.feeCents / 100).toFixed(2)}
                      </small>
                    </button>
                  );
                })}
              </div>

              {!feedbackSeen && <EvScratchpad />}

              {!feedbackSeen ? (
                <button
                  type="button"
                  className="level-action"
                  onClick={() => onAnswerModule1(selectedContract)}
                >
                  BUY SELECTED CONTRACT <ChevronRight size={16} />
                </button>
              ) : (
                answers.contractId && (
                  <div className="qq-feedback">
                    <div className="qq-feedback-head">
                      <strong>
                        {story.thirdLevel.module1.feedback[answers.contractId]
                          .correct
                          ? "BOUNTY WON · +$250"
                          : "NEGATIVE EXPECTED VALUE · $0"}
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

                    <div className="qq-breakdown-table">
                      <div className="qq-breakdown-head">
                        <span>ALL THREE CONTRACTS — FULL SOLUTION</span>
                      </div>
                      {QUANT_CONTRACTS.map((contract) => {
                        const ev = calculateContractEv(contract);
                        const isWinner = ev.netEvCents > 0;
                        return (
                          <div
                            key={contract.id}
                            className={`qq-breakdown-row${
                              contract.id === answers.contractId
                                ? " is-picked"
                                : ""
                            }`}
                          >
                            <div>
                              <strong>{contract.title}</strong>
                              <small>
                                Fair ${(ev.fairValueCents / 100).toFixed(2)} −
                                Price ${(contract.priceCents / 100).toFixed(2)}{" "}
                                = {formatCents(ev.grossEvCents)} − Fee $
                                {(contract.feeCents / 100).toFixed(2)}
                              </small>
                            </div>
                            <strong
                              className={
                                isWinner ? "tone-positive" : "tone-negative"
                              }
                            >
                              {formatCents(ev.netEvCents)}
                            </strong>
                          </div>
                        );
                      })}
                    </div>

                    <p className="qq-takeaway">
                      <strong>Key Takeaway:</strong>{" "}
                      {story.thirdLevel.module1.takeaway}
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
            <section
              className="qq-module"
              aria-label={story.thirdLevel.module2.title}
            >
              <span className="app-eyebrow">
                {story.thirdLevel.module2.badge}
              </span>
              <h3>{story.thirdLevel.module2.title}</h3>
              <p className="qq-explain">
                {story.thirdLevel.module2.explanation}
              </p>

              <div className="qq-lesson-box">
                <div className="qq-lesson-head">
                  <BookOpen size={14} /> THE $100 COMPOUNDING TRAP
                </div>
                <div className="qq-concrete-strip">
                  {story.thirdLevel.module2.concreteExample.map((item) => (
                    <div key={item.step} className="qq-concrete-step">
                      <span>{item.step}</span>
                      <strong>{item.value}</strong>
                      <small>{item.note}</small>
                    </div>
                  ))}
                </div>
                <ul className="qq-lesson-list">
                  {story.thirdLevel.module2.lessonSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>

              <p className="qq-prompt">{story.thirdLevel.module2.prompt}</p>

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
                      <small>
                        Advertised Simple Avg:{" "}
                        {sim.arithmeticMeanPct >= 0 ? "+" : ""}
                        {sim.arithmeticMeanPct}% / round
                      </small>
                    </button>
                  );
                })}
              </div>

              {!feedbackSeen && <CompoundingScratchpad />}

              {!feedbackSeen ? (
                <button
                  type="button"
                  className="level-action"
                  onClick={() => onAnswerModule2(selectedBot)}
                >
                  FUND SELECTED BOT ($1,000) <ChevronRight size={16} />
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

                    <EquitySparkChart
                      label="10-round compounding simulation for three bots"
                      xAxisLabel="Rounds 0 → 10 (5 Wins, 5 Losses)"
                      series={[
                        {
                          name: `YOLO-9000 (${money.format(botSimulations[0].sim.endingDollars)})`,
                          color: "#f18075",
                          curve: botSimulations[0].sim.curve,
                        },
                        {
                          name: `Steady-Quant (${money.format(botSimulations[1].sim.endingDollars)})`,
                          color: "#b7ef72",
                          curve: botSimulations[1].sim.curve,
                        },
                        {
                          name: `Flat-Line (${money.format(botSimulations[2].sim.endingDollars)})`,
                          color: "#9fc5f0",
                          curve: botSimulations[2].sim.curve,
                          dashed: true,
                        },
                      ]}
                    />

                    <div className="qq-breakdown-table">
                      <div className="qq-breakdown-head">
                        <span>10-ROUND COMPOUNDING COMPARISON</span>
                      </div>
                      {botSimulations.map(({ bot, sim }) => {
                        const pairMultiplier =
                          (1 + bot.winReturnPct / 100) *
                          (1 + bot.lossReturnPct / 100);
                        return (
                          <div
                            key={bot.id}
                            className={`qq-breakdown-row${
                              bot.id === answers.botId ? " is-picked" : ""
                            }`}
                          >
                            <div>
                              <strong>{bot.name}</strong>
                              <small>
                                Simple Avg {sim.arithmeticMeanPct >= 0 ? "+" : ""}
                                {sim.arithmeticMeanPct}% · 2-Round Factor{" "}
                                {pairMultiplier.toFixed(4)}× · Compound{" "}
                                {sim.geometricMeanPct >= 0 ? "+" : ""}
                                {sim.geometricMeanPct}%/rd
                              </small>
                            </div>
                            <strong
                              className={
                                sim.endingDollars > 1_000
                                  ? "tone-positive"
                                  : "tone-negative"
                              }
                            >
                              {money.format(sim.endingDollars)}
                            </strong>
                          </div>
                        );
                      })}
                    </div>

                    <p className="qq-takeaway">
                      <strong>Key Takeaway:</strong>{" "}
                      {story.thirdLevel.module2.takeaway}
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
            <section
              className="qq-module"
              aria-label={story.thirdLevel.module3.title}
            >
              <span className="app-eyebrow">
                {story.thirdLevel.module3.badge}
              </span>
              <h3>{story.thirdLevel.module3.title}</h3>
              <p className="qq-explain">
                {story.thirdLevel.module3.explanation}
              </p>

              <div className="qq-lesson-box">
                <div className="qq-lesson-head">
                  <BookOpen size={14} /> HOW TO SIZE YOUR BETS WITHOUT GOING BROKE
                </div>
                <ul className="qq-lesson-list">
                  {story.thirdLevel.module3.lessonSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <div className="qq-example-box">
                  <strong>{story.thirdLevel.module3.workedExample.title}</strong>
                  <span>{story.thirdLevel.module3.workedExample.inputs}</span>
                  <ul>
                    {story.thirdLevel.module3.workedExample.steps.map(
                      (step) => (
                        <li key={step}>{step}</li>
                      ),
                    )}
                  </ul>
                </div>
              </div>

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
                      <strong>
                        {feedbackSeen ? choice.postLabel : choice.label}
                      </strong>
                      <span>
                        {feedbackSeen ? choice.postNote : choice.note}
                      </span>
                    </button>
                  );
                })}
              </div>

              {!feedbackSeen ? (
                <button
                  type="button"
                  className="level-action"
                  onClick={() => onAnswerModule3(selectedKelly)}
                >
                  LOCK IN BET SIZE <ChevronRight size={16} />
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

                    <div className="qq-chart-controls">
                      <span>20-TRADE BANKROLL LAB (60% WIN RATE, 1:1 PAYOUT)</span>
                      <button
                        type="button"
                        className="qq-clear-btn"
                        onClick={() =>
                          setShowAllKellyCurves((current) => !current)
                        }
                      >
                        {showAllKellyCurves
                          ? "Show Only My Pick vs 20%"
                          : "Compare All 4 Sizes"}
                      </button>
                    </div>

                    <EquitySparkChart
                      label="20-trade Kelly position sizing bankroll trajectory"
                      xAxisLabel="Trades 0 → 20 (12 Wins, 8 Losses)"
                      series={
                        showAllKellyCurves
                          ? [
                              {
                                name: "10% Half-Kelly",
                                color: "#9fc5f0",
                                curve: kellyBenchmarks[0].sim.curve,
                              },
                              {
                                name: "20% Full Kelly",
                                color: "#b7ef72",
                                curve: kellyBenchmarks[1].sim.curve,
                              },
                              {
                                name: "50% Over-betting",
                                color: "#f3bc75",
                                curve: kellyBenchmarks[2].sim.curve,
                                dashed: true,
                              },
                              {
                                name: "100% All-In",
                                color: "#f18075",
                                curve: kellyBenchmarks[3].sim.curve,
                                dashed: true,
                              },
                            ]
                          : [
                              {
                                name: activeKellyMeta.postLabel,
                                color: activeKellyEntry.sim.ruined
                                  ? "#f18075"
                                  : "#b7ef72",
                                curve: activeKellyEntry.sim.curve,
                              },
                              ...(activeKellyId !== "kelly_20"
                                ? [
                                    {
                                      name: "20% Full Kelly",
                                      color: "#9fc5f0",
                                      curve: kellyBenchmarks[1].sim.curve,
                                      dashed: true,
                                    },
                                  ]
                                : []),
                            ]
                      }
                    />

                    <div className="qq-breakdown-table">
                      <div className="qq-breakdown-head">
                        <span>ALL FOUR BET SIZES AFTER 20 TRADES</span>
                      </div>
                      {kellyBenchmarks.map(({ choice, sim }) => (
                        <div
                          key={choice.id}
                          className={`qq-breakdown-row${
                            choice.id === answers.kellyId ? " is-picked" : ""
                          }`}
                        >
                          <div>
                            <strong>{choice.postLabel}</strong>
                            <small>
                              Peak {money.format(sim.peakDollars)} · Max Drop{" "}
                              {sim.maxDrawdownPct}% ·{" "}
                              {sim.ruined ? "RUINED ($0)" : "SURVIVED"}
                            </small>
                          </div>
                          <strong
                            className={
                              sim.endingDollars > 1_000
                                ? "tone-positive"
                                : "tone-negative"
                            }
                          >
                            {money.format(sim.endingDollars)}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <p className="qq-takeaway">
                      <strong>Key Takeaway:</strong>{" "}
                      {story.thirdLevel.module3.takeaway}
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
                      <strong>
                        {formatSignedDollars(liveBounty.module1Dollars)}
                      </strong>
                    </div>
                    <div>
                      <span>Bounty 02 · Volatility Drag</span>
                      <strong>
                        {formatSignedDollars(liveBounty.module2Dollars)}
                      </strong>
                    </div>
                    <div>
                      <span>Bounty 03 · Kelly Criterion</span>
                      <strong>
                        {formatSignedDollars(liveBounty.module3Dollars)}
                      </strong>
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
