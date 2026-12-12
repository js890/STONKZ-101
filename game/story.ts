export type LevelDialogueBeat =
  | {
      kind: "message";
      speaker: "unknown" | "hacker" | "student";
      text: string;
      revealsHackerName?: true;
    }
  | { kind: "thought"; speaker: "hacker" | "student"; text: string }
  | { kind: "event"; text: string };

export type LevelEndingBeat = LevelDialogueBeat & {
  hackerOfflineBefore?: true;
  installBankyBankVipBefore?: true;
  recordRewardBefore?: true;
};

export type InheritanceBeat =
  | { kind: "thought"; text: string }
  | { kind: "event"; text: string; recordsTheft?: true };

const sceneFour: LevelEndingBeat[] = [
  {
    kind: "event",
    text: "Hacker is offline.",
    hackerOfflineBefore: true,
  },
  {
    kind: "thought",
    speaker: "student",
    text: "Well, that was certainly... strange.",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "But I suppose that's to be expected from a dream.",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "I wonder if I go on adventures like this every single night, only to forget all about them when I wake up.",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "That would be a shame, wouldn't it?",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "What if this problem shows up on my test tomorrow?",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "I'd better remember the whole switching business.",
  },
  {
    kind: "event",
    text: "A new application appeared on the desktop: BankyBankVIP.",
    installBankyBankVipBefore: true,
  },
  {
    kind: "thought",
    speaker: "student",
    text: "Oh?",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "A new app just appeared.",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "BankyBankVIP?",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "Well, that's an interesting name.",
  },
  {
    kind: "thought",
    speaker: "student",
    text: "Perhaps I should take a look.",
  },
];

const probabilityExplanation: LevelEndingBeat[] = [
  {
    kind: "message",
    speaker: "hacker",
    text: "Nothing complicated so far, right?",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Now, let's consider what happens in each possible situation.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "If your money had been behind door 1, I would have had two empty doors to choose from: doors 2 and 3.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Assuming I picked randomly, I would have had a 50% chance of opening door 3.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "However, if your money had been behind door 2, I wouldn't have had a choice at all!",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Door 1 was already your pick, and door 2 contained the money. That leaves door 3 as the ONLY empty door I could open.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "So, in that situation, I would have opened door 3 with 100% probability.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "And what did I actually do?",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "I opened door 3!",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Let's put the numbers together.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "If your money was behind door 1, the probability of me opening door 3 was 1/2.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "If your money was behind door 2, the probability was 1.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Since both doors initially had a 1/3 chance, we can compare:",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Door 1: 1/3 × 1/2 = 1/6.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Door 2: 1/3 × 1 = 1/3.",
  },
  {
    kind: "message",
    speaker: "hacker",
    text: "Once we account for the fact that I actually opened door 3, that means door 1 had a 1/3 chance of containing your money, while door 2 had a 2/3 chance!",
  },
];

export const story = {
  inheritance: [
    { kind: "thought", text: "One million dollars?" },
    { kind: "thought", text: "This has to be some kind of prank." },
    {
      kind: "thought",
      text: "Who on earth could have given me ONE MILLION DOLLARS?!",
    },
    { kind: "thought", text: "Let me see who this so-called sender is..." },
    { kind: "thought", text: "Hm. R. Vale?" },
    { kind: "thought", text: "Who exactly is that?" },
    {
      kind: "thought",
      text: "Wait. I think I know him. He's my uncle, isn't he?",
    },
    {
      kind: "thought",
      text: "I've met him twice, I believe. Both times, he asked me to fix his printer.",
    },
    {
      kind: "thought",
      text: "Could this man really have been sitting on that kind of money?",
    },
    { kind: "thought", text: "I suppose he did seem rather well-off." },
    { kind: "thought", text: "But never mind that!" },
    {
      kind: "thought",
      text: "This CAN'T possibly be real. It has to be a prank.",
    },
    { kind: "thought", text: "It MUST be!" },
    {
      kind: "thought",
      text: "I'd better forget about the whole thing before I get my hopes up...",
    },
    {
      kind: "event",
      text: "Unrecognized transfer: -$100.00",
      recordsTheft: true,
    },
    { kind: "thought", text: "Huh?" },
    { kind: "thought", text: "A hundred dollars has already disappeared?!" },
    {
      kind: "thought",
      text: "What's this about an \"Unrecognized transfer\"?",
    },
    { kind: "thought", text: "Oh, I've just received a message on Corddis." },
    {
      kind: "thought",
      text: "Perhaps I should check it. Maybe it'll shed some light on this rather dubious prank.",
    },
  ] satisfies InheritanceBeat[],
  transaction: {
    description: "Inheritance from R. Vale",
    amount: 1_000_000,
    reference: "EST-004-881",
  },
  firstLevel: {
    stolenAmount: 100,
    title: "The Door Problem",
    contact: "Unknown Contact",
    dialogue: [
      {
        kind: "message",
        speaker: "unknown",
        text: "Wazzup, nepo bby? Enjoying your STONKZ?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Ah. I finally get it!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "I must be dreaming. No real person texts like this anymore.",
      },
      {
        kind: "message",
        speaker: "unknown",
        text: "Sowwy to inform you, bud, but this is as real as it gets!",
      },
      {
        kind: "message",
        speaker: "unknown",
        text: "So buckle up and prepare to listen to what I have to say!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Do you seriously expect me to believe this is real when you LITERALLY just read my thoughts?",
      },
      {
        kind: "message",
        speaker: "unknown",
        text: "They ain't that hard to read, buckaroo. They're right there on your screen, after all.",
      },
      {
        kind: "message",
        speaker: "unknown",
        text: "And a Hackerville hackity-hacker like me has all the tools I need to access your computer!",
        revealsHackerName: true,
      },
      {
        kind: "thought",
        speaker: "student",
        text: "I should really fix my sleep schedule.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Still, I might as well play along and try to have some fun.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "I'll wake up soon enough, I'm sure.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Thank ya kindly, pal!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Now, let's cut straight to the chase.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "As you've probably noticed, I've helped myself to $100 from your bank account.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "If you want it back, you'll have to put those mathematical skills you've supposedly learned at university to good use!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "How do you know what I'm studying at university?",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Actually, never mind.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Just tell me what I have to do. This might make a nice substitute for the homework I haven't done.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "That's the spirit!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "You'll have to solve the Monty Hall problem. Heard of it?",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Not really.",
      },
      {
        kind: "thought",
        speaker: "hacker",
        text: "This guy sure is a lousy student...",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Whoa.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Did he just access my inner monologue?!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Whoopsie-daisy! Didn't mean to do that!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Anyway, here's the deal.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "There are three doors.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Where?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "IN YOUR HEAD, GODDAMMIT!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Just pay attention!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Geez...",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "As I was saying, there are three doors.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Two of them are empty.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Behind the third one are your missing $100.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "And how am I supposed to know which door has my money?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "You don't. I do!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "But since I'm such a generous fellow, I'll give you a little help.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "First, you'll pick one of the three doors.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Then, I'll open one of the remaining doors. Naturally, it'll be empty.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "After that, I'll give you the opportunity to change your original choice.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "You can stick with your first pick or switch to the other unopened door.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Simple enough, right?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Hm.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Why would I switch to another door?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "There are only three to begin with. Surely picking one is just a matter of luck.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Well, what are you waiting for? Pick a door already!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Let's see...",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "I think I'll go with door number 1.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Door number 1 it is!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Wait.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "How did you know I was going to pick that one?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Oh, buckaroo. Did you forget who you're dealing with?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "I told you, I've got access to your whole computer!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "And that includes your precious little inner monologue.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Oh, come on!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Can't a person have a private thought around here?!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Nope!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Anyway, let's get on with it.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "I'll open door number 3.",
      },
      {
        kind: "event",
        text: "Door 3 opens. It is empty.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "There we go! Nothing behind that one.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "So, what'll it be?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Stick with door 1, or switch to door 2?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Huh.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "This seems rather similar to those conditional probability problems we studied in class.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "What were those about again?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Something about using new information to update what you believe is likely.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "The important detail here is that the Hacker knows which door contains my money.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "He deliberately opened door 3, knowing it was empty.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "But what does that tell me?",
      },
    ] satisfies LevelDialogueBeat[],
    prompt: "Stick with Door 1, or switch to Door 2?",
    answers: [
      { id: "stay" as const, label: "Stay with Door 1" },
      { id: "switch" as const, label: "Switch to Door 2" },
    ],
    endings: {
      stay: {
        dialogue: [
          { kind: "event", text: "Door 1 opens. It is empty." },
          { kind: "message", speaker: "hacker", text: "HA!" },
          { kind: "message", speaker: "hacker", text: "Empty!" },
          {
            kind: "message",
            speaker: "hacker",
            text: "Oh, you poor, unfortunate fool!",
          },
          {
            kind: "message",
            speaker: "student",
            text: "Well, how was I supposed to know?! You gave me practically no information! It was a 50/50 chance!",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "And that's where you're wrong, my mathematically challenged friend.",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "You see, when you first picked door 1, each door had a 1/3 chance of hiding your money.",
          },
          ...probabilityExplanation,
          {
            kind: "message",
            speaker: "hacker",
            text: "In other words, switching would have doubled your chances of winning.",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "Not guaranteed, mind you. But certainly the smarter choice!",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "So the trick is that the two remaining doors aren't equally likely after all.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "The Hacker's choice gave me information.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "And I completely ignored it.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "Wonderful.",
          },
          { kind: "message", speaker: "hacker", text: "And that's that!" },
          { kind: "message", speaker: "hacker", text: "Goodbye, $100!" },
          ...sceneFour,
        ] satisfies LevelEndingBeat[],
      },
      switch: {
        dialogue: [
          {
            kind: "thought",
            speaker: "student",
            text: "I'm fairly certain door 2 is the right choice.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "After all, the Hacker knew exactly what he was doing when he opened door 3.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "Let's hope my memory of conditional probability isn't completely hopeless.",
          },
          {
            kind: "event",
            text: "Door 2 opens. Your missing $100 is revealed.",
          },
          { kind: "message", speaker: "hacker", text: "WHAT?!" },
          { kind: "message", speaker: "hacker", text: "Well, look at that!" },
          {
            kind: "message",
            speaker: "hacker",
            text: "You actually got it right!",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "There's no way a dim-witted student such as yourself figured that out fair and square.",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "You just got lucky!",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "So, allow me to explain why your lucky guess happened to be correct.",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "When you first picked door 1, each door had a 1/3 chance of hiding your money.",
          },
          ...probabilityExplanation,
          {
            kind: "message",
            speaker: "hacker",
            text: "In other words, switching doubled your chances of winning.",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "And, as you've just discovered, your $100 was indeed behind door 2!",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "But since I'm such a generous fellow, I'll even throw in an extra hundred for your troubles.",
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "That's right! You get your stolen $100 back, PLUS another $100!",
            recordRewardBefore: true,
          },
          {
            kind: "message",
            speaker: "hacker",
            text: "Just remember: you were probably only lucky.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "I wasn't lucky.",
          },
          {
            kind: "thought",
            speaker: "student",
            text: "I was mathematically correct.",
          },
          { kind: "thought", speaker: "student", text: "...I think." },
          ...sceneFour,
        ] satisfies LevelEndingBeat[],
      },
    },
  },
};

export type LevelAnswer = (typeof story.firstLevel.answers)[number]["id"];
