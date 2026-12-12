export type LevelDialogueBeat =
  | { kind: "message"; speaker: "hacker" | "student"; text: string }
  | { kind: "thought"; speaker: "hacker" | "student"; text: string };

export const story = {
  inheritance: [
    "One million dollars?",
    "This has to be some kind of prank.",
    "Who on earth could have given me ONE MILLION DOLLARS?!",
    "Let me see who this so-called sender is...",
    "Hm. R. Vale?",
    "Who exactly is that?",
    "Wait. I think I know him. He's my uncle, isn't he?",
    "I've met him twice, I believe. Both times, he asked me to fix his printer.",
    "Could this man really have been sitting on that kind of money?",
    "I suppose he did seem rather well-off.",
    "But never mind that!",
    "This CAN'T possibly be real. It has to be a prank.",
    "It MUST be!",
    "I'd better forget about the whole thing before I get my hopes up...",
    "Huh?",
    "A hundred dollars has already disappeared?!",
    "What's this about an \"Unrecognized transfer\"?",
    "Oh, I've just received a message on Corddis.",
    "Perhaps I should check it. Maybe it'll shed some light on this rather dubious prank.",
  ],
  theftAfterInheritanceLine: 13,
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
    bankyBankVipInstallLine: 4,
    contact: "Unknown Contact",
    hackerNameRevealLine: 4,
    dialogue: [
      {
        kind: "message",
        speaker: "hacker",
        text: "Wazzup, nepo bby? Enjoying your STONKZ?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Ah. I finally get it! I must be dreaming. No real person texts like this anymore.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Sowwy to inform you, bud, but this is as real as it gets! So buckle up and prepare to listen to what I have to say!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Do you seriously expect me to believe this is real when you LITERALLY just read my thoughts?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "They ain't that hard to read, buckaroo. They're right there on your screen, after all. And a Hackerville hackity-hacker like me has all the tools I need to access your computer!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "I should really fix my sleep schedule. Still, I might as well play along and try to have some fun. I'll wake up soon enough, I'm sure.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Thank ya kindly, pal! Now, let's cut straight to the chase. As you've probably noticed, I've helped myself to $100 from your bank account. If you want it back, you'll have to put those mathematical skills you've supposedly learned at university to good use!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "How do you know what I'm studying at university?",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Actually, never mind. Just tell me what I have to do. This might make a nice substitute for the homework I haven't done.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "That's the spirit! You'll have to solve the Monty Hall problem. Heard of it?",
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
        text: "Whoa. Did he just access my inner monologue?!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Whoopsie-daisy! Didn't mean to do that! Anyway, here's the deal. There are three doors.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Where?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "IN YOUR HEAD, GODDAMMIT! Just pay attention!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Geez...",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "As I was saying, there are three doors. Two of them are empty. Behind the third one are your missing $100.",
      },
      {
        kind: "message",
        speaker: "student",
        text: "And how am I supposed to know which door has my money?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "You don't. I do! But since I'm such a generous fellow, I'll give you a little help. First, you'll pick one of the three doors. Then, I'll open one of the remaining doors. Naturally, it'll be empty. If both remaining doors are empty, I'll pick one at random. After that, I'll give you the opportunity to change your original choice. You can stick with your first pick or switch to the other unopened door. Simple enough, right?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Hm. Why would I switch to another door? There are only three to begin with. Surely picking one is just a matter of luck.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Well, what are you waiting for? Pick a door already!",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Let's see... I think I'll go with door number 1.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Door number 1 it is!",
      },
      {
        kind: "message",
        speaker: "student",
        text: "Wait. How did you know I was going to pick that one?",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Oh, buckaroo. Did you forget who you're dealing with? I told you, I've got access to your whole computer! And that includes your precious little inner monologue.",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Oh, come on! Can't a person have a private thought around here?!",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "Nope! Anyway, let's get on with it. I'll open door number 3.",
      },
      {
        kind: "message",
        speaker: "hacker",
        text: "There we go! Nothing behind that one. So, what'll it be? Stick with door 1, or switch to door 2?",
      },
      {
        kind: "thought",
        speaker: "student",
        text: "Huh. This seems rather similar to those conditional probability problems we studied in class. What were those about again? Something about using new information to update what you believe is likely. The important detail here is that the Hacker knows which door contains my money. He deliberately opened door 3, knowing it was empty. But what does that tell me?",
      },
    ] satisfies LevelDialogueBeat[],
    hint:
      "The Hacker knows where the money is and must open an empty door. If your first pick was wrong, which unopened door would be left?",
    prompt: "Do you stay with Door 1 or switch to Door 2?",
    answers: [
      { id: "stay" as const, label: "Stay with Door 1" },
      { id: "switch" as const, label: "Switch to Door 2" },
    ],
    correctAnswer: "switch",
    explanation: [
      "When you first picked Door 1, each door had a 1-in-3 chance of hiding the $100. If the money was behind Door 1, the Hacker could open Door 2 or Door 3. He says he picks randomly when either door is empty, so he had a 1-in-2 chance of opening Door 3.",
      "If the money was behind Door 2, Door 3 was the only empty door he could open, so the chance of him opening Door 3 was 1. We can compare the two possibilities: Door 1: 1/3 × 1/2 = 1/6. Door 2: 1/3 × 1 = 1/3. After accounting for the door he opened, Door 1 has a 1-in-3 chance and Door 2 has a 2-in-3 chance.",
      "Switching doubles your chance of finding the money; it does not guarantee a win. Across many rounds with these same rules, switching on a $100 prize averages about $67 per round, while staying averages about $33. The extra bonus is not included.",
    ],
    outcome:
      "The Hacker knew where the money was and deliberately opened an empty door. That new information changes the odds; the two unopened doors are not equally likely.",
    endings: {
      switch: {
        hackerReply:
          "WHAT?! Well, look at that! You actually got it right! There's no way a dim-witted student such as yourself figured that out fair and square. You just got lucky!",
        studentReply: null,
        hackerClosing:
          "And, as you've just discovered, your $100 was indeed behind Door 2! Since I'm such a generous fellow, I'll even throw in an extra hundred for your troubles. That's right: you get your stolen $100 back, plus another $100! Just remember: you were probably only lucky.",
        innerMonologue: [
          "I wasn't lucky. I was mathematically correct. ...I think.",
          "Well, that was certainly... strange. But I suppose that's to be expected from a dream.",
          "I wonder if I go on adventures like this every single night, only to forget all about them when I wake up. That would be a shame, wouldn't it?",
          "What if this problem shows up on my test tomorrow? I'd better remember the whole switching business.",
          "Oh? A new app just appeared.",
          "BankyBankVIP? Well, that's an interesting name.",
          "Perhaps I should take a look.",
        ],
      },
      stay: {
        hackerReply: "HA! Empty! Oh, you poor, unfortunate fool!",
        studentReply:
          "Well, how was I supposed to know?! You gave me practically no information! It was a 50/50 chance!",
        hackerClosing: "And that's that! Goodbye, $100!",
        innerMonologue: [
          "So the trick is that the two remaining doors aren't equally likely after all. The Hacker's choice gave me information, and I completely ignored it. Wonderful.",
          "Well, that was certainly... strange. But I suppose that's to be expected from a dream.",
          "I wonder if I go on adventures like this every single night, only to forget all about them when I wake up. That would be a shame, wouldn't it?",
          "What if this problem shows up on my test tomorrow? I'd better remember the whole switching business.",
          "Oh? A new app just appeared.",
          "BankyBankVIP? Well, that's an interesting name.",
          "Perhaps I should take a look.",
        ],
      },
    },
  },
};

export type LevelAnswer = (typeof story.firstLevel.answers)[number]["id"];
