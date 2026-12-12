import type {
  DiversificationTier,
  KellyChoiceId,
  QuantBotId,
  QuantContractId,
} from "./finance.ts";

export type LevelDialogueBeat =
  | {
      kind: "message";
      speaker: "unknown" | "hacker" | "student" | "advisor";
      text: string;
      revealsHackerName?: true;
      doorStage?: "three_doors" | "pick_one" | "open_three";
    }
  | { kind: "thought"; speaker: "hacker" | "student"; text: string }
  | {
      kind: "event";
      text: string;
      doorStage?: "three_doors" | "pick_one" | "open_three";
      installQuantyQuantBefore?: true;
      hackerOnlineBefore?: true;
      recordQuantRewardBefore?: true;
    };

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
    text: "A new desktop icon appeared: BankyBankVIP.",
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
    text: "Honestly, I'm curious what kind of VIP treatment a million dollars buys. Let's check out BankyBankVIP.",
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
    topic: "LEVEL 01 · PROBABILITY + EXPECTED VALUE",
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
        text: "This student sure is a lousy scholar...",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Whoa.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Did the Hacker just access my inner monologue?!",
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
        doorStage: "three_doors",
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
        doorStage: "pick_one",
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
        doorStage: "open_three",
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
        text: "Opened door 3 deliberately, knowing it was empty.",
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
            text: "After all, the Hacker knew exactly what was behind door 3 before opening it.",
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
  secondLevel: {
    title: "Platinum Concierge",
    topic: "LEVEL 02 · DIVERSIFICATION & ASSET CLASSES",
    advisorName: "Sterling Vance",
    advisorRole: "Senior Platinum Wealth Whisperer",
    introGreeting:
      "Most Magnanimous Benefactor! Welcome to BankyBankVIP — where your seven-figure aura is treated with the reverence it so richly deserves.",
    dialogue: [
      {
        kind: "message",
        speaker: "advisor",
        text: "Most Magnanimous Benefactor! Welcome to BankyBankVIP — where your seven-figure aura is treated with the reverence it so richly deserves.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Wow. Even the pixels in here feel like they want a tip.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Hi. Did my bank automatically sign me up for this?",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "The moment your luminous $1,000,000 inheritance graced our ledger, bells of fiscal joy rang across three marble floors!",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "Allow me to humbly suggest: leaving all that majesty idling in a checking account lets inflation nibble away at its purchasing power year after year.",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "To preserve and grow your magnificent fortune, one must diversify across multiple asset classes and industries!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Diversification. Right — don't put every egg in one basket, especially if the basket has a tech-bro CEO.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Why does the industry matter? Couldn't I just pick one good company and call it a day?",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "An astute question, Your Financial Majesty! You see, most industries experience cyclical demand.",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "When the economy booms, shoppers splurge on gadgets, travel, and micro-widgets. During economic downturns, they cut back and cling to essentials like bread, soap, and electricity.",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "Government policies matter too! Central bank interest-rate hikes, new taxes, subsidies, or crypto crackdowns can lift one sector while squeezing another.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "In math terms: if two assets aren't perfectly correlated, mixing them lowers portfolio variance without necessarily tanking expected return.",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "Precisely! And that is why we blend distinct asset classes — each playing a different role in your royal portfolio:",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "STOCKS give you partial ownership in companies: strong long-run growth potential and occasional dividends, though prices swing sharply. INDEX ETFs bundle hundreds of stocks into one instant basket.",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "BONDS are loans to governments or corporations paying steady scheduled interest. They usually cushion stock downturns, though higher interest-rate policies can nudge bond prices down.",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "And CRYPTO... ah, digital tokens with no underlying cash flows or dividends, soaring on hype and plunging on regulatory headlines. Exquisite drama, terrifying sleep hygiene.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Okay, I think I get the menu. So what do we actually do here?",
      },
      {
        kind: "message",
        speaker: "advisor",
        text: "I have unlocked our Curated Asset Boutique right inside this very app! Please, take $100,000 of simulated VIP allocation and go shopping!",
      },
    ] satisfies LevelDialogueBeat[],
    debriefByTier: {
      "well-diversified": [
        {
          kind: "message",
          speaker: "advisor",
          text: "Brava! Magnifique! A textbook display of cross-asset grace! Your blend of equities, index exposure, and steady bonds weathered storms without surrendering growth.",
        },
        {
          kind: "message",
          speaker: "advisor",
          text: "Now, simply leave this refined allocation to compound quietly over a serene 5-to-10 year wealth horizon!",
        },
      ],
      moderate: [
        {
          kind: "message",
          speaker: "advisor",
          text: "A respectable start, Your Grace! You spread across more than one corner of the market, though adding extra balance between defensive bonds and broad index funds would smooth out downturns even further.",
        },
        {
          kind: "message",
          speaker: "advisor",
          text: "With a patient 5-to-10 year wealth horizon, compounding shall gently do its work!",
        },
      ],
      concentrated: [
        {
          kind: "message",
          speaker: "advisor",
          text: "Oh my! Boldly concentrated in a single lane, Your Majesty! When one sector catches a cold from a downturn or policy shift, the entire portfolio sneezes.",
        },
        {
          kind: "message",
          speaker: "advisor",
          text: "Even so, we Platinum concierges recommend waiting out a 5-to-10 year wealth horizon with a stiff upper lip!",
        },
      ],
      yolo: [
        {
          kind: "message",
          speaker: "advisor",
          text: "GASP! Forgive me — I nearly dropped my porcelain teacup! Putting that much into speculative MoonToast Coin is statistically terrifying... yet I am contractually obliged to call it visionary!",
        },
        {
          kind: "message",
          speaker: "advisor",
          text: "Please buckle in for a thrilling, deeply unsettling 5-to-10 year wealth horizon!",
        },
      ],
    } satisfies Record<DiversificationTier, LevelDialogueBeat[]>,
    debriefOutro: [
      {
        kind: "thought",
        speaker: "student",
        text: "Wait... five to ten years?!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "I have to sit around for a decade just to see whether Boring Bread & Soap Co. outpaced inflation?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Honestly, I preferred the fast-paced results of the Monty Hall problem.",
      },
      {
        kind: "event",
        text: "New Corddis notification from Hacker.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Speaking of whom... Hacker just messaged me on Corddis.",
      },
    ] satisfies LevelDialogueBeat[],
    corddisOutro: [
      {
        kind: "event",
        text: "Hacker is online.",
        hackerOnlineBefore: true,
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Miss me, spreadsheet royalty?",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Where did you go? Wait — how do you even know what I was doing in BankyBankVIP?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Let me guess: a dude in a digital tuxedo bowed so hard he pulled a hamstring and told you to wait ten years for 7% a year?",
      },
      {
        kind: "message",
        speaker: "student",
        text: "...Uncanny.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Also, I literally just said I preferred fast-paced math puzzles, and you're still spying on my screen.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Look, long-term diversification is actually solid advice for regular savings. I'm a criminal, not an idiot.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "BUT if you want fast-paced math with real money on the line, I've got something way better than velvet-gloved small talk.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "I'm granting you an invite key to QuantyQuant — an exclusive, otherwise hacker-only network where you solve quantitative finance problems for real cash bounties.",
      },
      {
        kind: "event",
        text: "A new desktop icon appeared: QuantyQuant.",
        installQuantyQuantBefore: true,
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Try not to blow up your bankroll on trade one, mathlete. See you inside QuantyQuant.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "A hacker-only quant network? Sure. Why not. At this point I'd be disappointed if my dream didn't have an invite-only alpha terminal.",
      },
    ] satisfies LevelDialogueBeat[],
  },
  thirdLevel: {
    title: "QuantyQuant Alpha Terminal",
    topic: "LEVEL 03 · EV, VOLATILITY DRAG & KELLY CRITERION",
    intro: [
      {
        kind: "event",
        text: "Connected to QuantyQuant // Node #0412 (INVITE VERIFIED)",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Welcome to QuantyQuant! Our login password is literally `expected_value > 0`, which keeps out 94% of finance influencers.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "At least this terminal has cleaner spacing than my university's homework portal.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Three real-money Quant Bounties stand between you and Junior Quant status: Expected Value after fees, Volatility Drag, and Position Sizing with the Kelly Criterion.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Use the interactive math tools in each panel. No gut feelings. Show me the edge.",
      },
    ] satisfies LevelDialogueBeat[],
    module1: {
      badge: "BOUNTY 01 · EXPECTED VALUE & FEES",
      title: "The Mispriced Contract Trap",
      explanation:
        "In quant trading, Expected Value (EV) measures average profit per trade: EV = (Probability × Payout) − Price − Fees. A contract can look cheap before fees and still lose money after transaction costs!",
      prompt:
        "Inspect all three prediction contracts in the EV Calculator below. Pick the ONLY contract with a positive Net EV after fees (+$250 bounty).",
      feedback: {
        server_uptime: {
          correct: true,
          hacker:
            "Bingo! +$0.09 Net EV per share after the $0.03 fee. You spotted that Hackerville Rain looked like a +$0.05 bargain until the $0.08 fee flipped it to -$0.03!",
          thought:
            "Always subtract transaction costs before celebrating an 'edge.' +$250 locked in.",
        },
        rain_hackerville: {
          correct: false,
          hacker:
            "Oof — walked straight into the fee trap! Fair value is $0.50, price is $0.45 (+$0.05 gross), minus $0.08 fee = -$0.03 Net EV. OSn't Uptime was +$0.09 Net EV!",
          thought:
            "Nothing humbles a math student faster than losing to subtraction. $0 bounty on that one.",
        },
        printer_jam: {
          correct: false,
          hacker:
            "Really? Betting on your uncle's printer? Fair value is $0.30 at a $0.33 price plus $0.02 fee = -$0.05 Net EV! OSn't Uptime was the +$0.09 Net EV winner.",
          thought:
            "Even my uncle's printer wouldn't print money at negative expected value.",
        },
      } satisfies Record<
        QuantContractId,
        { correct: boolean; hacker: string; thought: string }
      >,
    },
    module2: {
      badge: "BOUNTY 02 · VOLATILITY DRAG & SHARPE INTUITION",
      title: "The Tale of Two Trading Bots",
      explanation:
        "Arithmetic average return lies when returns compound! A -50% crash requires a +100% gain just to get back to even. High volatility drags down compound (geometric) growth.",
      prompt:
        "Run the 10-round compounding simulator below. Which bot delivers positive long-term compound growth and deserves $1,000 of bounty capital? (+$350 if optimal, -$100 for blowing up).",
      feedback: {
        bot_beta: {
          correct: true,
          hacker:
            "Clean! YOLO-9000 brags about a +5% average per round, yet (1.60 × 0.50) = 0.80 — it quietly loses 20% every two rounds! Steady-Quant compounds at +3.69%/round.",
          thought:
            "Arithmetic mean is for headlines; geometric mean is for bank accounts. +$350 earned.",
        },
        bot_alpha: {
          correct: false,
          hacker:
            "Ouch! You fell for the +5% arithmetic average! Because +60% followed by -50% leaves 0.80× your money, YOLO-9000 bled down to $327.68 in 10 rounds. Steady-Quant was the winner!",
          thought:
            "Bot Alpha's average return is +5%, and its actual return is sadness. -$100 penalty.",
        },
        bot_gamma: {
          correct: false,
          hacker:
            "Safe, sure, but (1.01 × 0.99) = 0.9999 — even Flat-Line slightly shrinks over time from variance drag! Steady-Quant (+12% / -4%) actually compounds upward.",
          thought:
            "Zero upside and still slightly negative geometric drag. At least I didn't lose $100.",
        },
      } satisfies Record<
        QuantBotId,
        { correct: boolean; hacker: string; thought: string }
      >,
    },
    module3: {
      badge: "BOUNTY 03 · POSITION SIZING & KELLY CRITERION",
      title: "Don't Bet the Farm",
      explanation:
        "Suppose you find a genuine 60% win-rate even-money edge (win +100% of stake, lose -100%). The Kelly Criterion says optimal fraction f* = 2p − 1 = 2(0.60) − 1 = 20%. Betting too much causes wild drawdowns or total ruin!",
      prompt:
        "Test different bet sizes on the 20-trade Bankroll Lab below, then lock in the exact Kelly-optimal fraction to maximize long-term compound growth (+$400 optimal).",
      choices: [
        {
          id: "kelly_10" as const,
          label: "10% · Half-Kelly",
          fraction: 0.1,
          note: "Ultra-smooth ride; real quants love this for safety.",
        },
        {
          id: "kelly_20" as const,
          label: "20% · Full Kelly",
          fraction: 0.2,
          note: "Exact f* = 2(0.60) - 1 theoretical growth peak.",
        },
        {
          id: "kelly_50" as const,
          label: "50% · Over-betting",
          fraction: 0.5,
          note: "Bigger than Kelly; volatility drag starts biting.",
        },
        {
          id: "kelly_100" as const,
          label: "100% · All-In",
          fraction: 1.0,
          note: "Maximum adrenaline, zero survival.",
        },
      ] as const,
      feedback: {
        kelly_20: {
          correct: true,
          hacker:
            "Exact Kelly bullseye! At p = 0.60, f* = 20% hits the mathematical peak of log-wealth growth ($1,659 on this run). Real funds often use Half-Kelly (10%) to sleep better too.",
          thought:
            "Even a great edge becomes a disaster if you size it recklessly. +$400 bounty!",
        },
        kelly_10: {
          correct: true,
          hacker:
            "Prudent pick! 20% is exact Full Kelly, while 10% Half-Kelly captures ~75% of the growth with half the stomach-churning swings. Have a +$300 conservative-quant bonus!",
          thought:
            "Half-Kelly: slightly smaller theoretical peak, dramatically better sleep schedule. +$300.",
        },
        kelly_50: {
          correct: false,
          hacker:
            "Too greedy! Above 20% Full Kelly, extra risk actually REDUCES your compound ending balance — 50% finished worse than 20% with brutal drawdowns. -$150.",
          thought:
            "Past the Kelly peak, taking more risk literally lowers long-run growth. Weird, and expensive.",
        },
        kelly_100: {
          correct: false,
          hacker:
            "Aaaaand it's gone! Even with a 60% win rate, betting 100% guarantees ruin the very first time you lose. Trade #3 wiped you out! -$300.",
          thought:
            "Multiplying by zero once beats any number of wins. Risk of ruin: 100%.",
        },
      } satisfies Record<
        KellyChoiceId,
        { correct: boolean; hacker: string; thought: string }
      >,
    },
    outro: {
      highScore: [
        {
          kind: "event",
          text: "QuantyQuant Bounty Settlement posted to BankyBank.",
          recordQuantRewardBefore: true,
        },
        {
          kind: "message",
          speaker: "hacker",
          text: "Rank unlocked: Verified Junior Quant (Sleep-Deprived Tier). You actually understood EV, volatility drag, AND Kelly sizing!",
        },
        {
          kind: "thought",
          speaker: "student",
          text: "Not bad for someone who still hasn't finished tonight's homework. Wait — this technically WAS probability homework.",
        },
        {
          kind: "message",
          speaker: "hacker",
          text: "Check your BankyBank balance when you're ready, mathlete. Until the next market opens... try getting some sleep.",
        },
      ] satisfies LevelDialogueBeat[],
      midScore: [
        {
          kind: "event",
          text: "QuantyQuant Bounty Settlement posted to BankyBank.",
          recordQuantRewardBefore: true,
        },
        {
          kind: "message",
          speaker: "hacker",
          text: "Not bad! You walked away in the green and survived QuantyQuant's rookie gauntlet. Replay anytime in Task Manager to aim for a clean sweep.",
        },
        {
          kind: "thought",
          speaker: "student",
          text: "Good news: I learned why fees, variance drag, and sizing matter. Bad news: my sleep schedule is definitely ruined.",
        },
      ] satisfies LevelDialogueBeat[],
      lowScore: [
        {
          kind: "event",
          text: "QuantyQuant Bounty Settlement posted to BankyBank.",
          recordQuantRewardBefore: true,
        },
        {
          kind: "message",
          speaker: "hacker",
          text: "Oof — consider that tuition paid to the Variance Gods. Good thing your uncle left you a million-dollar cushion! Replay in Task Manager whenever you want a rematch.",
        },
        {
          kind: "thought",
          speaker: "student",
          text: "At least losing simulated bounty cash taught me why negative EV and overbetting hurt. Better here than with the whole inheritance.",
        },
      ] satisfies LevelDialogueBeat[],
    },
  },
} as const;

export type LevelAnswer = (typeof story.firstLevel.answers)[number]["id"];
