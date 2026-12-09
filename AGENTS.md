AGENTS.md --- Stonkz 101
This file defines the product vision, design principles, engineering
conventions, and working practices for AI coding agents contributing to
Stonkz 101.

Follow these instructions unless the user explicitly overrides them. If
an instruction conflicts with the existing codebase or a technical
constraint, explain the conflict and propose the smallest sensible
adjustment. Do not silently discard the product or design principles.
1. Product overview
Product: Stonkz 101
Working subtitle: A Million-Dollar Education
Format: Browser-based, single-player, linear educational adventure
Primary audience: High school students aged 15--18
Secondary audience: Anyone beginning to learn about finance

Stonkz 101 teaches financial literacy through a humorous story told
entirely through a fictional computer desktop.

The player helps an unnamed, ungendered first-year Finance student
navigate the consequences of inheriting $1,000,000 from an estranged
uncle. Friends, relatives, strangers, entrepreneurs, financial
professionals, and internet personalities approach the student with
increasingly complicated financial opportunities.

The player evaluates those opportunities, learns financial concepts,
uses desktop applications and files, and makes decisions.

The computer desktop is the game world. It is not a decorative frame
around a conventional website or visual novel.

The experience should feel like using a thoughtfully designed fictional
computer that happens to contain a financial adventure.
2. Core creative principles
Prioritise these principles in this order:
1. Clarity: Players should immediately understand what they can
   click, read, inspect, and do.
2. Personality: The interface, applications, notifications, and
   writing should feel distinctive.
3. Polish: Layout, typography, spacing, hierarchy, and interaction
   details should feel deliberate.
4. Playfulness: Humour should emerge from the story, writing,
   details, and interactions---not visual gimmicks.
5. Educational usefulness: Financial concepts must be explained
   accurately and applied meaningfully.
6. Consistency: The desktop, applications, and story should feel
   like parts of one coherent product.
Do not mistake visual novelty for good design. A restrained,
well-composed interface is preferable to a screen full of effects.
3. Visual direction: contemporary, not retro
The visual direction is contemporary indie-game art direction combined
with polished modern software UI.

Aim for: - Strong typography and clear typographic hierarchy. -
Generous, intentional spacing. - Carefully composed layouts. -
Restrained, confident colour palettes. - Crisp application windows and
panels. - Clean, well-drawn icons. - Strong contrast and readable
text. - Distinctive but consistent application identities. - Small,
purposeful interaction details. - A little visual wit in labels, empty
states, notifications, and system messages.

The interface should feel current and designed---not like a generic SaaS
admin dashboard, a default component-library demo, or a nostalgia-themed
operating system.
Explicitly prohibited visual treatments
Do not use: - Gradients of any kind. - Gradient text, buttons, borders,
backgrounds, or overlays. - Blur effects. - Backdrop blur. -
Glassmorphism. - Frosted-glass panels. - Glow effects. - Neon glow. -
Bloom or luminous edge effects. - Glowing shadows. - Heavy, decorative
drop shadows. - Fake CRT effects, scanlines, or pixel-art treatments as
a default aesthetic. - Retro pixel fonts or deliberately low-resolution
interface elements. - Fake operating-system nostalgia purely for
decoration.

These are firm design constraints, not optional preferences.
What to use instead
Create depth and visual interest with: - Solid colour surfaces. - Subtle
differences in surface tone. - Thin, crisp borders. - Clear separation
between foreground and background. - Overlapping windows with clean
edges. - Strong alignment and spacing. - Typography, weight, and
scale. - Thoughtful iconography. - Small, restrained transitions. -
Selective use of accent colours. - Distinctive layouts and information
design.

Shadows should be absent by default. If a shadow is genuinely necessary
to communicate window stacking, use a subtle, neutral, non-glowing
shadow sparingly. Prefer borders and surface contrast.

Do not use gradients as a shortcut for visual depth.
Colour
Use a deliberate palette with: - A neutral foundation. - One or two
recognisable accent colours. - Semantic colours for success, warning,
error, and informational states.

Avoid rainbow interfaces, excessive saturation, and making every
component a different colour. Do not assume the game needs a dark theme.
Choose light or dark surfaces based on the overall art direction and
readability.

Define colours as design tokens rather than scattering arbitrary values
throughout components.
Typography
Typography is a major part of the visual identity.

Use a highly readable contemporary sans-serif for most interface text. A
restrained display face may be used for titles or selected editorial
moments.

Avoid novelty fonts, pixel fonts, excessive all-caps text, and tiny
labels. Keep body text comfortably readable, especially because the
audience includes teenagers.

Use a consistent type scale and line-height system.
4. The desktop is the game
All narrative activity should happen within the fictional computer
environment.

The desktop should include, as appropriate: - Wallpaper or a considered
desktop background. - Application icons. - Files and folders. - A
taskbar, dock, or equivalent system navigation. - A clock or system
status area. - Notifications. - Application windows. - Window
controls. - Contextual menus and interaction states.

Do not make the desktop a static illustration with fake controls.
Visible controls should work.
Window behaviour
Implement a reusable window-management system. Windows should support
the behaviours appropriate to the application: - Open. - Close. -
Minimise. - Restore. - Focus and stacking order. - Dragging, if it
improves usability and is implemented accessibly. - Responsive layout on
smaller screens.

Avoid unnecessary window-management complexity. Prioritise predictable,
reliable interactions.

The desktop should remain the persistent environment as the player
advances through levels. Do not navigate to a new conventional web page
for every story event.
Responsive behaviour
The desktop metaphor must adapt to mobile devices.

Do not simply shrink a desktop full of tiny windows onto a phone. On
narrow screens, use an intentional mobile adaptation: full-screen app
views, a compact launcher, simplified window navigation, or another
coherent approach.

Maintain the sense that the player is using the same fictional computer
system.
5. Fictional applications
Applications should have a shared design language while retaining
distinct identities.

Initial applications include:
BankyBank
The student's fictional banking application.

Potential features: - Account balance. - Transactions. - Transfers. -
Investment holdings. - Notifications. - Transaction details.

The opening story event is a $1,000,000 inheritance from an estranged
uncle.
Corddis
A fictional messaging application.

Potential features: - Conversations. - Direct messages. - Message
notifications. - Contact list. - Investment pitches and suspicious
opportunities.

Its writing should feel like plausible messaging, not a stream of forced
jokes.
Calculator.exe
An interactive calculator. It should eventually support the calculations
required by the game's financial exercises.
Formula_Cheat_Sheet.txt
A readable reference document containing relevant formulas, definitions,
and explanations. Its contents can become available progressively.
StonkExchange
A fictional stock-market application for simulated companies, prices,
and market information.

Additional applications can be introduced when a level needs them. Do
not build a large collection of empty placeholder apps in advance.
6. Story and narrative rules
The protagonist's name and gender must remain unspecified.

Do not assign the protagonist: - A name. - A gender. - A visible human
avatar. - A face or body. - A first-person visual representation.

The protagonist is communicated through on-screen text, inner monologue,
messages, notifications, and interactions.

The protagonist is a first-year Finance student: intelligent enough to
learn and apply concepts, but inexperienced and sometimes overconfident.

The protagonist's inner monologue is the primary narrative and teaching
device.
Tone
The writing should be: - Dry. - Sarcastic. - Observant. - Witty. -
Occasionally absurd. - Occasionally self-aware.

Use occasional fourth-wall breaks, but do not make every line a joke.

Avoid: - Constant memes. - Forced internet slang. - Excessive
exclamation marks. - Childish humour. - Long, meandering monologues. -
Humour that obscures important financial information.

A good joke should not make the lesson harder to understand.
Example voice
Expected value. Right. We covered this in class.

I remember because the professor said it was important.

I also remember checking the cafeteria menu during that lecture.

Mark says this investment is practically guaranteed.

Interesting.

I wonder whether "guaranteed" has a legal definition or whether Mark
just made that up.

Use these examples as tone references, not lines that must be repeated.
7. Game structure and learning design
The game is linear and progresses level by level.

A typical level should: 1. Begin with a desktop event: a notification,
message, email, file, or application update. 2. Establish the situation
and the people involved. 3. Introduce the financial concept through
context and inner monologue. 4. Provide the information needed to
evaluate the situation. 5. Let the player inspect relevant applications,
files, or calculations. 6. Ask the player to make a decision or solve a
problem. 7. Give clear feedback explaining the reasoning. 8. Show the
narrative and simulated financial consequences. 9. Progress to the next
level.

Potential learning topics include: - Expected value. - Probability. -
Risk and return. - Stocks and shares. - Dividends. - Bonds. - Interest
rates and yields. - Inflation. - Compound interest. - Diversification. -
Portfolio allocation. - Cryptocurrency. - Volatility. - Correlation. -
Opportunity cost. - Behavioural finance. - Financial decision-making.

The game should teach decision-making, not encourage guessing which
asset will make the most money.

A lucky outcome does not necessarily mean a good decision. A poor
outcome does not necessarily mean the reasoning was poor. Distinguish
decision quality from random outcomes.
Financial accuracy and safety
- Use fictional companies and simulated investments.
- Do not encourage players to trade with real money.
- Do not present speculative assets as guaranteed paths to wealth.
- Explain uncertainty, risk, and limitations clearly.
- Make calculations deterministic and testable.
- Show assumptions and units in financial exercises.
- Ensure answer explanations are accurate and age-appropriate.
- Do not reward reckless risk-taking merely because it produces a
  large simulated gain.
8. Technical architecture
Use the existing repository's stack and conventions where possible. Do
not replace working infrastructure without a clear reason.

The intended stack is: - Next.js with App Router. - React. - TypeScript
with strict settings. - Tailwind CSS. - shadcn/ui where it genuinely
helps. - Lucide icons. - GitHub for version control. - Vercel for
deployment.

Use client-side state for interactive desktop and game behaviour where
appropriate.

Do not introduce a database, authentication, multiplayer, analytics, or
unnecessary backend infrastructure for the initial prototype.

Use local browser persistence for basic progress if needed. Keep
persistence behind a small abstraction so it can be replaced later.
Suggested separation of concerns
Keep these responsibilities separate: - Desktop shell and navigation. -
Window management. - Individual application interfaces. -
Notifications. - Story and dialogue presentation. - Level progression. -
Scenario content. - Financial calculations. - Player progress and
scoring.

Prefer small, reusable components and explicit types.

Avoid a monolithic page component containing the entire game.
Data-driven content
Story content and scenarios should be separated from presentation and
game-engine logic.

A new level should be addable primarily by defining its content and
scenario data, rather than rewriting the desktop interface.

Use strongly typed structures for: - Levels. - Characters and
contacts. - Messages. - Notifications. - Dialogue. - Learning
objectives. - Financial information. - Questions and choices. - Correct
answers and explanations. - Consequences. - Progression conditions.

Do not overengineer a generic narrative framework before the first few
levels exist. Build the smallest reusable system that supports the
actual game.
Financial calculations
Keep financial calculations in pure, testable functions, separate from
React components.

Add tests for important calculations and edge cases. Do not bury
financial formulas inside UI event handlers.

Use clear names, explicit units, and appropriate numeric precision.
Avoid floating-point rounding surprises in currency calculations; use
integer minor units (such as cents) or an appropriate decimal strategy.
9. Engineering standards
- Use TypeScript types instead of any.
- Prefer clear, descriptive names.
- Keep components focused.
- Avoid unnecessary dependencies.
- Avoid duplicated logic.
- Avoid premature abstractions.
- Handle loading, empty, error, and disabled states where relevant.
- Ensure buttons and controls have meaningful accessible names.
- Support keyboard navigation for essential interactions.
- Use semantic HTML.
- Maintain adequate text and control contrast.
- Respect reduced-motion preferences.
- Do not use animation when it makes information harder to read or
  controls harder to use.
- Do not add decorative animation merely to make a screen feel busy.
- Keep dependencies and configuration consistent with the existing
  project.
10. Working with the repository
Before changing code: 1. Inspect the repository and read its existing
instructions. 2. Identify the framework, package manager, scripts, and
current architecture. 3. Inspect the relevant components before editing
them. 4. Reuse existing patterns when they are sound. 5. Identify any
conflicts between existing code and this document.

When implementing a feature: 1. State briefly what you intend to change.
2. Make the smallest coherent implementation. 3. Run the relevant lint,
type-check, and test commands available in the repository. 4. Fix issues
caused by your changes. 5. Summarise what changed and any remaining
limitations.

Do not claim that something works unless you have checked it.

Do not silently remove existing functionality to make a new feature
easier.

Do not rewrite unrelated files or perform broad refactors without a
reason.

If the task is ambiguous, ask a focused clarification rather than
inventing major product decisions.
11. Current prototype priorities
The initial prototype should establish the experience, not implement the
whole curriculum.

Prioritise:
1. A distinctive Stonkz 101 title screen.
2. A short introductory sequence.
3. The fictional desktop environment.
4. Working application windows and basic window controls.
5. A BankyBank inheritance notification.
6. An interactive BankyBank view showing the $1,000,000 inheritance.
7. The protagonist's first inner-monologue reactions.
8. A basic Calculator.exe and Formula_Cheat_Sheet.txt.
9. Basic progress persistence, if appropriate.
Do not build all future levels or applications before this opening
experience is polished.
12. Definition of done
A feature is not complete merely because it renders.

Before considering a feature done, check: - Does it fit the Stonkz 101
product concept? - Does it respect the contemporary visual direction? -
Does it avoid blur, gradients, glow, and retro gimmicks? - Are visible
controls functional? - Is the interaction understandable? - Does it work
at relevant screen sizes? - Is the code maintainable and appropriately
typed? - Are important calculations tested? - Does the feature preserve
the desktop as the game's central environment?

The guiding principle: Stonkz 101 should feel like a beautifully
designed, contemporary computer experience with a funny financial
adventure inside it---not a retro computer cosplay and not a generic web
dashboard.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
