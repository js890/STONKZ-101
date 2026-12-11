export type LevelDialogueBeat =
  | { kind: "message"; speaker: "hacker" | "student"; text: string }
  | { kind: "thought"; text: string };

export const story = {
  inheritance: [
    "First-year Mathematics student. I can prove a theorem; I have not yet been asked to responsibly manage seven digits before breakfast.",
    "One million dollars. From an uncle I met twice. Both times, he asked me to fix his printer.",
    "I should make a sensible plan. First, I should confirm the money is real. This feels like the sort of thing a bank should know.",
  ],
  transaction: {
    description: "Inheritance from R. Vale",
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
    dialogue: [
      {
        kind: "message",
        speaker: "hacker",
        text: "That $100 missing from your BankyBank account? I moved it. It is behind one of three doors.",
      },
      {
        kind: "thought",
        text: "Ten minutes ago the million-dollar balance was a number. Now it is my money, and a stranger has taken a piece of it. I am apparently responsible for this. That was not in the inheritance brochure.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "You hacked into my bank account to steal from me? I inherited this money this morning. That's a very aggressive welcome email.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Solve the Monty Hall problem and you can have it back. This is applied mathematics.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "This is extortion with a syllabus. I was planning to learn how inheritance works, not defend it from a stranger.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "You choose Door 1. I know where the $100 is. I always open an empty door. If your first pick is right, I choose at random between the two empty doors. Then I offer you a switch.",
      },
      {
        kind: "thought",
        text: "One million dollars. Minus a hundred. Plus legal complications and a probability question. My old life had fewer moving parts.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Door 3 is open. Empty. Stay with Door 1, or switch to Door 2. One decision.",
      },
    ] satisfies LevelDialogueBeat[],
    hint:
      "If your first pick was wrong, the hacker had only one empty door to reveal. Which closed door would be left then? Remember: the hacker knows where the $100 is.",
    prompt: "Do you stay with Door 1 or switch to Door 2?",
    answers: [
      { id: "stay" as const, label: "Stay with Door 1" },
      { id: "switch" as const, label: "Switch to Door 2" },
    ],
    correctAnswer: "switch",
    explanation: [
      "Conditional probability means using a new clue to update what you think is likely. Your first choice had a 1-in-3 chance of being right, so it was wrong 2 times out of 3.",
      "The hacker knows where the money is and must open an empty door. When your first choice is wrong, the hacker has to open the only empty door. The $100 is then behind the other closed door, so switching wins in those 2 cases out of 3. When your first choice is right, switching loses. That is why the choice is not 50–50.",
      "Expected value is the average prize per round over many plays. For a $100 prize, switching averages about $67 per round; staying averages about $33. The extra $100 bonus is not included. In this round, Door 2 had the money, so switching won.",
    ],
    outcome:
      "Switching gives you a better chance, not a guarantee. The 2-in-3 chance describes many games played with these same rules.",
    endings: {
      switch: {
        hackerReply:
          "You switched. Door 2 had the money. Fine, that was impressive. Here's your $100 back, plus another hundred for solving it. I reserve the right to be annoyed.",
        innerMonologue:
          "I got the hundred back and an extra hundred. I am now up $100 on an inheritance I have owned for less than a day. I should change every password before this becomes a curriculum.",
      },
      stay: {
        hackerReply:
          "You stayed. Door 2 had the money. The $100 is mine now. You can keep the lesson; I already know it.",
        innerMonologue:
          "There goes a hundred dollars. The inheritance is still real; so is the subtraction. My financial plan now includes 'change every password' and possibly 'stop answering strangers.'",
      },
    },
  },
};

export type LevelAnswer = (typeof story.firstLevel.answers)[number]["id"];
