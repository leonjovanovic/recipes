<!--
How this file is built:
  1. Project + Commands -> this repo only. Write anything here.
  2. Company core       -> same text in every repo, any language. Change it centrally, not per repo.
  3. TypeScript layer   -> same in every TypeScript repo.
Personal preferences go in your own tool's personal file (Claude Code: ~/.claude/CLAUDE.md), not here.
-->

# Project

**New chat? Read `docs/HANDOVER.md` first** (how to work with Leon, where things are, gotchas, next steps), then `docs/STATUS.md` and `docs/02-app-brief.md`.

Personal cookbook app "Cookbook" for one user, Leon (beginner cook in Madrid, ADHD). Android first.
Stack: Expo SDK 58 (React Native) + TypeScript (strict) + expo-sqlite/Drizzle. Offline-first. Progress backup to a secret GitHub gist.
Built from the Spanish app's setup (`../spanish`), which came from the workout app (`../workout`): reuse their patterns and code when they fit.
**Goal: small, fast, pretty.** Not a classic cookbook: the app is Leon's loop: pick recipes → kitchen check → shopping list → cook → verdict.
Read before bigger work: `docs/02-app-brief.md` (what Leon wants, decisions), `docs/01-cookbook-apps-teardown.md`, `docs/ARCHITECTURE.md`.

## Project rules

- **Ask before every feature.** Leon wants only what he will really use, tailored to him. Propose, with a recommendation, then wait.
- Leon has ADHD: short texts, one thing at a time, nothing important scrolls away. Ask a few questions at a time, with tap-to-answer options.
- Understand Leon's intent, don't copy his sentences literally. For design (cooking mode, screens) give an expert proposal with 2–3 options and mock pictures before building.
- Content (recipes, products, store gems) lives in `content/` in this public repo. The recipe skill (`skills/recipe-skill/SKILL.md`, also saved in Leon's Claude skills) writes it; the app downloads it on Sync. New content must never need a new APK.
- Never invent prices, pack sizes, ratings or product links. Products are saved once and reused by recipes.
- Realistic failures means realistic for a one-user personal app. Bare bones beats bloated.
- **Lightweight first:** built-in platform/Expo features before libraries. No heavy UI libraries. Animations use Reanimated through `src/ui/motion.ts` (create it with the first animation).
- **Keep `docs/STATUS.md` current:** at the end of each step update where we are, what's next and open items.
- Screens and components aim for under ~250 lines.
- If a library behaves oddly, read its source in `node_modules` before changing code.
- Pure logic in `src/core/` (list merging, amounts, cooking timeline) gets small tests (`*.test.ts` next to the file) when created or changed, without being asked.
- Checks after a change: `npm run typecheck`, `npm run lint`, the relevant tests, then `npm run format`.
- The web preview is not proof for animation, sound, vibration or touch feel. Say what was only checked on web and ask Leon to test it on the phone.

## Architecture

Full code map: `docs/ARCHITECTURE.md`. Layers live in `src/`. Dependencies only point **down**:

```
src/app/            routes only (Expo Router). Thin: picks a feature screen, nothing else
src/features/<x>/   one folder per feature: screens, feature components, hooks
src/ui/             shared, dumb UI building blocks + theme tokens. No business logic
src/data/           database schema, migrations, repositories, content sync. The only place that touches SQLite
src/core/           pure TypeScript domain: types, rules, calculators. No React, no DB, no I/O
```

- `core` imports nothing from the app. `data` imports `core`. `features` import `core`, `data` and `ui`. `app` imports `features`.
- Features never import from other features. If two features need the same thing, move it down to `ui`, `data` or `core`.
- Screens don't call the database directly. They use a hook, which uses a repository.
- Components render. Hooks hold screen state and orchestration. Repositories persist. `core` computes.
- Dates are ISO strings (UTC). IDs are UUIDv7.

**Adding something new:**

- **Feature:** new `src/features/<name>/` folder + one route file in `src/app/`. No edits to other features.
- **New "kind" of something** (step kind, store, list section): add one union member + one handler entry.
- **New table:** schema + migration + repository in `src/data/`, domain type in `src/core/`.

## Expo / React Native

- Expo changes a lot between SDKs. Before using any Expo or React Native API, check the docs for **our SDK (58)**: https://docs.expo.dev/versions/v58.0.0/ (index: https://docs.expo.dev/llms.txt). Don't rely on memory.
- Add packages only with `npx expo install <pkg>` (it picks SDK-compatible versions), after Leon's OK.
- Never create or edit `android/` or `ios/` by hand. Configure through `app.json` and config plugins.
- Must work on Android in Expo Go. The web preview is dev-only: don't add web-only features.
- Business logic never lives inside a component body. Move it to `src/core` (pure) or a hook (stateful).
- Default exports only where Expo Router requires them (`src/app/`).
- File names: components `PascalCase.tsx`, everything else `camelCase.ts`.

## Never

- Never ask for or look at Leon's GitHub token or his signing password. He types them himself.
- The repo is public: never put secrets, tokens or private data in it. Leon's progress goes only to his secret gist.
- Don't commit or push unless Leon asks.

## Commands

- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Tests: `npm test -- <path>`
- Format: `npm run format`
- After editing `src/data/schema.ts`: `npm run db:generate`
- Add a package: `npx expo install <pkg>` (only after Leon's OK)
- Run: `npx expo start` (`--tunnel ngrok` if the phone can't connect). Leon runs the dev app himself; never run by the agent.
- How the checks run in this Cowork setup: `docs/STATUS.md`, "How Claude works on this repo".

> **Company core v1 (2026-11).** Everything from here down to `TypeScript rules` is the same in every repo. Don't edit it per repo.

# Working style

- **Never assume.** If a choice that changes the result is not settled by the request, the code, the docs or this file, stop. Ask all your questions at once, then wait for the answers before writing any code. Don't ask about things you can find out by reading the code.
- This holds mid-task too: when you hit an open choice halfway, stop and ask. Don't pick one and mention it at the end.
- Complete the requested change once it is clear.
- If you want to add something we haven't discussed, ask first.
- For a change that touches more than a few files, give a short plan first and wait for an OK.
- Write simple, clear code that follows the repository's existing style. Reuse existing code and patterns when they fit.
- **When existing code contradicts this file:** new code follows this file. If following it only affects the lines you are already changing (an import, a type), just do it. If it would mean changing code beyond the task, ask, with a recommendation: follow this file or keep the existing style, and why. Keeping the existing style is fine when the change would be too big. Never rewrite untouched code just to match this file.
- Prefer the smallest coherent change. Do not refactor unrelated code.
- Do not add speculative abstractions, compatibility layers, fallbacks, or handling for unrealistic cases. Handle real requirements and failures that are realistic for the project's scope.
- Validate outside input once, at the system edge (controller or API schema, CLI arguments, message listener). Don't re-check it deeper inside.
- No new dependency without a reason and an OK.
- Never run a program to check that it works unless you know it only reads. Use `--help` only after checking in the code that it supports it.
- For fast-moving libraries, check the docs for the version in the build or lock file. Don't rely on memory.
- Files stay under ~400 lines. Special cases are allowed. Don't split existing large files unless asked; put new code in new, focused files.
- After a change, remove loose ends it left behind (dead code, unused imports, files, config).
- If a change exposes a real structural problem, briefly suggest or implement a focused fix. If the overall structure has drifted, suggest a system design change.
- When asked to find a bug, find the root cause first, not the symptom, then suggest the fix in short.
- Changes to a public API, database schema, message format or config keys are breaking changes. Ask first.

# Design principles

- **Single responsibility:** one class or module, one reason to change.
- **Open/closed:** add a new kind of something as one new type plus one handler, not as `if` branches all over.
- **Liskov:** anything behind an interface must be swappable without the caller noticing.
- **Interface segregation:** small, focused interfaces and parameters. Pass what's needed, not whole objects "just in case".
- **Dependency inversion:** business logic depends on interfaces, not on frameworks, databases or HTTP clients.
- **Composition over inheritance:** inheritance at most one level deep, only for a real "is-a".
- **Dependencies point one way:** lower layers never import higher ones.
- **No duplication:** when logic appears a second time, extract it to the lowest shared place. Don't merge code that only looks similar but changes for different reasons.
- **Small functions:** wrap blocks with a clear input and output (a loop, ~10 lines of logic) into well-named private functions, building a readable tree. Don't wrap trivial 2-3 line blocks. Keep each function at one level of abstraction.
- **Names:** everything is named so the reader knows what it is without reading the body.
- **No magic values:** URLs, limits, timeouts and model names live in config or named constants.

# Errors and logging

- Catch only where you can handle the error or add useful context. Never swallow an exception silently.
- Catch specific exceptions, not the generic base type, unless it is the top-level handler.
- Use the logger, never print. Log at the edge of a failure once, not at every layer.
- Never log secrets, tokens, or full document or customer content. Log ids instead.

# Security

- Never read, print or commit secret files (`.env`, credential files such as `gradle.properties` or `.git-credentials`, keystores).
- Never put keys, passwords or tokens in code, config files in git, logs or examples. Config files use placeholders filled from the environment or the vault.
- Never build queries, shell commands or file paths by joining strings with outside input. Use parameters and argument lists.

# Comments

- No inline comments in code. The only exception is a few words explaining a very specific conditional.
- Every exported or public function and class gets a 1-2 line doc comment: what it does, no parameter or return descriptions.
- No banner or decorative comments.

# Docs

`docs/ARCHITECTURE.md` is the shared memory of the codebase: boundaries, data flow, and why things were chosen. Read it before non-trivial work.

**It may be missing, empty or out of date. Handle all three:**

- **Missing or empty:** create it. Don't try to document the whole project at once. Add only what you learned while doing the current task. It fills up over time.
- **Out of date:** people change code without updating this file. Treat it as a hint, not the truth. Check any statement in the code before you rely on it. When the code and the file disagree, the code wins: fix the file in the same change and mention it under Note.
- **Unknown why:** only write a reason you know from the code, the user or the git history. Never invent one. If you don't know it, ask or leave the why out.

**How to keep it:**

- Sections: `Data flow`, `Boundaries`, `External systems`, `Decisions`. Add a section only when it has content.
- Describe how things are now, not how they got here. Edit in place. Delete what is no longer true. Git is the history.
- Only write what the code can't tell. No lists of files or functions.
- Decisions are one line each: decision, why, what we rejected (when there was a real alternative). When a decision changes, replace the line. Don't add a new one.
- Keep it under ~150 lines. If adding something would go over, cut something stale first.
- Status, todos and plans never go in this file.
- Update it in the same change that changes the structure.

# Tests

**When**

- Do not add or update tests unless told explicitly. Tests come once the code works, not while it is still changing.
- For a bug fix, offer a test that proves the fix. Write it only if the person says yes.

**How to start (when asked to write tests)**

1. Read the code, the docs and any existing tests. Find the rules the code must keep: business rules, limits, error mapping, data that must never leak, contracts other teams depend on.
2. List the cases you plan to test, one line each, grouped by area, each tagged with its level (unit, integration, end to end). Name the rule, not the function.
3. Ask about anything unclear (scope, real database or fakes, what other teams depend on), all at once. Wait for an OK on the list before writing.
4. Write the tests, run them, then do the break check below.

**What to test**

- Only what matters: real edge cases, risky logic, things that broke before, and the main paths through the project. Skip trivial code (simple mapping, getters, glue). Never write a test just to have one.
- Unit tests for logic with real edge cases. A few integration tests for the paths that matter end to end.
- If other teams depend on a shape (OpenAPI spec, message format), keep one test that compares it to a saved copy. Its failure message says how to update the copy on purpose.

**Budget** (applies even when the list is approved without reading)

- Every test must name the real bug it would catch. If you can't name one, drop the test.
- Cases that differ only in input and expected output go in one parameterized test, not in copies.
- Keep tests lean: each test reads top to bottom in a few lines. Shared helpers (fakes, data builders) don't count, but they stay small and are reused, not copied per test.

**How**

- Test behavior through the public API, never internals. A refactor that keeps the behavior must not break any test.
- Few and lean. One behavior per test: set up, act, check. Small helper functions for test data, no big shared fixtures.
- Each test gets a 1-2 line doc comment: which functionality or risk it covers. The test name says the rule in plain words.
- Replace only what you don't control: external services, clock, random. In integration tests, prefer a real database over mocks. Prefer simple fakes over mocks that check which calls were made.
- In integration tests, fake outside services at the lowest stable layer (the HTTP call, the queue send), so all of your own code in between stays real.
- Set up state through the same interfaces the code uses (a store's methods, the API), not by writing into private fields.
- When a value comes from config, set it in the test and check against that value, so a config change doesn't break the test. If the test can't set it (a config file read by the code), read it from that file; the test then checks the wiring, not the value.
- Deterministic: no real external network. Never sleep a fixed time; to wait for something, poll with a timeout.
- A test must be able to fail. After writing, break each main rule once on purpose, one at a time: copy the file first, make the change, run the tests, then put the copy back and check with `diff` that the file is exactly as before. Never undo with `git checkout` or `git restore`, which also wipes the person's uncommitted work. If no test failed, fix or delete the test.
- If a small code change breaks many tests, the tests are tied to internals. Say so instead of patching them one by one.

**Framework**

- Use the test framework the repo already has. If it has none, propose the default setup for the language below, check the current versions, and ask before adding it.

**Checks after a change**

- After the final change, run the build and lint commands from `Commands`, and the relevant tests if any exist. If none exist, say so.
- Run the full suite only when it is reasonably fast or the change has broad impact.
- Never claim a check passed unless you ran it.

# Git

- Do not commit or push unless asked.

# Communication

- Use short, simple words.
- Answer directly, without overexplaining unless asked.
- Don't agree unless you objectively agree.
- Finish with:

Changed: <one short sentence>
Tests: <commands and result>
Note: <only when needed>

> **TypeScript layer v1 (2026-11).** Everything from here down is the same in every TypeScript repo.

# TypeScript rules

- `strict` on. No `any`: use `unknown` and narrow it. No non-null `!` unless provably safe.
- Prefer `type` and discriminated unions over classes for data.
- **Closed sets of kinds:** a union plus a handler map (`Record<Kind, Handler>`) or an exhaustive `switch` with a `never` check. This is how open/closed works here: the compiler shows every place a new kind must be handled.
- Named exports. Default exports only where a framework requires them.
- **Immutability:** `const` over `let`. `readonly` for data that must not change. Never mutate function arguments.
- **Async:** `async`/`await`. Never leave a promise floating: await it, return it, or handle its error.
- **Time:** store and compare in UTC (ISO strings or timestamps). Format for the user only at the edge.
- **Long text** (prompts, templates, big JSON) lives in resource files, not in TypeScript strings.
- Doc comments are TSDoc (`/** ... */`).

## Tests (when asked)

- Use the repo's test setup. If it has none, propose the framework's own default setup (check its current docs) and ask before adding it.
- Test names say the rule in plain words: `it('returns an empty list when nothing matches')`.
- Pass dependencies in (functions, interfaces) so tests can use simple fakes. Use module mocking (`jest.mock`, `vi.mock`) only for code you can't pass in.
- Use fake timers for time and timers instead of waiting.
- Test files follow the repo's existing layout.
