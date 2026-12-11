# CLAUDE.md — Claude Code Project Rules

@AGENTS.md
@MULTIAGENT.md

## Claude Code Specific Execution Rules
- **Startup sequence:** Read `STATE.md` and run `git status` first. Claim your target files under `In Progress` in `STATE.md` before writing or editing code.
- **Directory structure:** This repository uses a root-level `app/` directory (`app/`, `components/`, `lib/`, `types/`, `public/`). Never create a `src/` folder.
- **Primary role:** Own architectural scaffolding, `app/layout.tsx`, metadata (`metadata` / `generateMetadata`), shared TypeScript contracts in `types/`, and Server-first UI shells. Keep `'use client'` isolated to small interactive leaf components.
- **Parallel subagents:** When spawning subagents for independent tasks, assign each subagent strictly non-overlapping files and log all touched paths in `STATE.md`.
- **Completion check:** Run `npm run lint` and `npm run build` (must exit `0`), inspect `git diff` to ensure no unrelated files were modified, and move your task to `Completed` in `STATE.md` with exported types and props documented for the next agent.