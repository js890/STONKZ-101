# Stonkz 101

A Million-Dollar Education: a linear, math-minded financial adventure
played entirely on the desktop of a first-year Mathematics student.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `npm run typecheck` and `npm run build` to validate the app.

## Architecture

- **`app/`** contains the App Router entry point, global visual system, and page metadata.
- **`components/Desktop.tsx`** composes the boot screen and desktop workspace.
- **`components/desktop/`** contains the desktop app catalog, notification center, notification event copy, display formatters, and `useDesktopSession`, which owns window, notification, clock, and game-event coordination.
- **`components/Applications.tsx`** provides the shared draggable window shell and routes each app to its focused view.
- **`components/apps/`** contains the BankyBank, Corddis, and Task Manager interfaces.
- **`game/persistence.ts`** validates and stores versioned game saves in browser storage.
- **`game/story.ts`** contains the inheritance monologue, transaction details, and dialogue-driven first level.
- **`game/progression.ts`** controls the linear inheritance, level, and replay states.
- **`game/finance.ts`** contains the pure bank-balance calculation.

Add desktop apps through the typed catalog in `components/desktop/appRegistry.ts`
and route their view in `components/Applications.tsx`. Keep app-specific UI
inside `components/apps/`. Keep narrative content in `game/story.ts`, desktop
notification copy in `components/desktop/notificationEvents.ts`, and
progression and financial rules in their respective `game/` modules.

Start the system and open the BankyBank inheritance notification. The
student's inner monologue establishes the premise. Once it is complete,
open Corddis to start Level 1, a dialogue-driven Monty Hall problem about
conditional probability and expected value. The choice changes the
simulated BankyBank balance; Task Manager replays completed levels
without changing the original outcome. Application windows can be
minimized and closed.

Actionable notifications stay in the notification center until clicked
and open the relevant app. The first level completion adds a Task Manager
notification so completed levels are easy to replay. Game progress is saved
locally; returning players can continue from the title screen.
