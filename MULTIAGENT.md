# AGENTS.md — Next.js App Router Multi-Agent Protocol

## 1. Shared Memory & Coordination (`STATE.md`)
Before writing code, read `STATE.md` and run `git status`.
- Claim target files under `In Progress` in `STATE.md` before editing.
- Record every shared TypeScript interface, Server Action signature, and design token in `STATE.md`.
- Move completed work to `Completed` in `STATE.md` with changed files and verification results.

## 2. Next.js App Router Rules
- Default to **Server Components** (`src/app/`). Add `'use client'` only to leaf components that need browser state, event listeners, or browser APIs.
- Always `await` `params` and `searchParams` in pages, layouts, and route handlers.
- Fetch independent server data in parallel with `Promise.all` rather than sequential `await` chains.
- Use Server Actions (`'use server'`) for internal form mutations and Route Handlers (`src/app/api/`) only for external HTTP consumers, webhooks, or custom response headers/status codes.
- Never expose secrets or database credentials via `NEXT_PUBLIC_` environment variables.
- Use `next/image` and `next/font` where applicable, and export route metadata via `metadata` or `generateMetadata`.

## 3. Agent Specialisation
- **Claude Code (`claude`):** Architecture, Multi-File Refactoring & UI Polish
-Strengths: Structured planning before editing code, mapping cross-file dependencies across frontend routes, types, and backend logic, and iterating cleanly on UI components and styling. Planning new features, refactoring TypeScript/React/Next.js modules, debugging layout or state issues, and drafting clear technical specs or docs.
- **Antigravity CLI (`agy`):** Large Context, Multimodal Inputs & Sandbox Execution
Strengths: Massive context windows and native multimodal understanding across text, images, video, audio, and documents—useful when ingesting large codebases, design references, or media assets. Analysing large repositories or multi-file logs at once, turning visual/media references or research into implementation specs, and running isolated experiments or web checks without touching your main working tree directly.
- **Codex CLI (`codex`):** Parallel Execution, Bug Hunting & PR/Diff Verification
-Strengths: Tackling tough bugs, multi-step refactors, test generation, and code reviews with a focus on catching edge cases and backward-compatibility issues. Delegating bounded implementation tickets or test suites in parallel, auditing diffs/PRs for regressions, and hunting tricky logic or backend bugs.
 
## 4. Design & Copy Guardrails
- Use UK English spelling (`colour`, `optimise`, `centre`, `licence`) across all visible copy.
- Keep copy direct and grounded—no placeholder metrics, fake reviews, or emoji UI icons.
- Never edit files outside your claimed scope or revert uncommitted changes from another agent.
- Utilise GSAP animations, WebGL 3d/2d graphics, scrolling and text animations as well as TailwindCSS

## 5. Definition of Done
1. `npm run build` and `npm run lint` pass with exit code `0`.
2. Interactive forms and UI controls handle default, loading, error, and success/empty states.
3. `STATE.md` is updated with exact file paths, contracts, and any open issues.

## 8. Claude is in charge. Claude builds the website, gemini does the reading/reasoning/research and claude helps claude and does error checking/debugging