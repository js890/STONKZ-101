export type LevelAnswer = "stay" | "switch";

export const story = {
  inheritance: [
    "First-year Mathematics student. I can prove a theorem; I have not yet been asked to responsibly manage seven digits before breakfast.",
    "One million dollars. From an uncle I met twice. Both times, he asked me to fix his printer.",
    "I should make a sensible plan. First, I should confirm the money is real. This feels like the sort of thing a bank should know.",
  ],
  transaction: {
    date: "TODAY · 09:41 AM",
    description: "Inheritance — Estate of R. Vale",
    amount: 1_000_000,
    reference: "EST-004-881",
  },
  firstLevel: {
    number: 1,
    id: "monty-hall",
    stolenAmount: 100,
    title: "The Door Problem",
    concept: "Conditional probability · expected value",
    contact: "Unknown Number",
    messages: [
      "I moved $100 out of your account. It is behind one of these three doors.",
      "Pick Door 1. I know where the money is. I'll open an empty door and offer a switch. If you picked the money first, I'll choose randomly between the two empty doors.",
      "Door 3 is open. Empty. Stay with Door 1, or switch to Door 2. Choose carefully. I am a criminal, not a magician.",
    ],
    innerMonologue:
      "This is the Monty Hall problem, now with a small-claims court subplot. The host knows where the money is, always opens an empty door, offers a switch, and chooses randomly if either of two empty doors could be opened.",
    prompt: "Which choice gives you the better chance of finding the $100?",
    answers: [
      { id: "stay" as const, label: "Stay with Door 1", odds: "1 in 3" },
      { id: "switch" as const, label: "Switch to Door 2", odds: "2 in 3" },
    ],
    correctAnswer: "switch",
    explanation:
      "Switching is the better strategy. Your first choice had a 1/3 chance of being right; the two doors you did not choose had a combined 2/3 chance. The host's rules leave that full 2/3 chance on the one unopened alternative. For a $100 prize, the expected payout is $33.33 if you stay and $66.67 if you switch, across repeated rounds.",
    outcome:
      "The 2/3 advantage is a probability, not a guarantee. It describes repeated rounds with these same rules.",
    fourthWall:
      "This is apparently where a tutorial tells you not to confuse a good decision with a guaranteed outcome. Annoyingly, it is right.",
  },
};
