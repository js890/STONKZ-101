# Stonkz 101

A Million-Dollar Education: a linear, math-minded financial adventure
played entirely on the desktop of a first-year Mathematics student.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `npm run typecheck` and `npm run build` to validate the app.

## Opening experience

- **`app/`** contains the App Router entry point, global visual system, and page metadata.
- **`components/Desktop.tsx`** manages the title screen, desktop, notifications, window state, and linear level progression.
- **`components/Applications.tsx`** provides the reusable window shell and the BankyBank, Corddis, and Task Manager views.
- **`game/story.ts`** holds the inheritance monologue and first probability level.
- **`game/progression.ts`** controls the inheritance, level, and replay states.

Start the system and open the BankyBank inheritance notification. The
student's inner monologue establishes the premise. Once it is complete,
open Corddis to start Level 1, a dialogue-driven Monty Hall problem about
conditional probability and expected value. The choice changes the
simulated BankyBank balance; Task Manager replays completed levels
without changing the original outcome. Application windows can be
minimized and closed.

System Update appears after two minutes without level progress, closes
after 30 seconds, and points to Task Manager on the first completion.
