# Agent context

This file is auto-loaded by coding agents (Claude Code, Codex, Gemini CLI, and others).

## what this repo is

Hands-on web scraping lessons. Each numbered folder is one lesson that stands on its own:
its own `package.json`, a few TypeScript files under `src/`, and a `README.md`. A folder
without a number holds the full code of a blog post, built the same way. Start with
`README.md`.

## working in a lesson

- Run a lesson with `pnpm install` and `pnpm scrape` (a blog post folder names its own
  commands in its readme); check it with `pnpm typecheck`.
- Node.js 22.18+ runs the `.ts` files directly, so only erasable syntax: no enums, no
  namespaces, `import type` for types, and relative imports end in `.ts`.
- Lessons share no code: each folder must keep working on its own.

## crawlbrulee ecosystem

This repository is one component of the broader crawlbrulee ecosystem of related projects.
The authoritative `crawlbrulee-ecosystem` skill — the full map of related projects,
shared-code locations, and the cross-project conventions — lives one level up, in the
maintainer's umbrella checkout:

    ../.agents/skills/crawlbrulee-ecosystem/SKILL.md

Read it from there when you need the bigger picture. It may be absent if this repository
was cloned on its own. It is also exposed locally as the `crawlbrulee-ecosystem` skill
(`.agents/skills/crawlbrulee-ecosystem/`), which agents discover via the
`.claude/skills` symlink.

## before a commit or release

this repository is public, and it has its own maintainer skill. reading that skill is part of
the pre-commit checks, and of every release. find it through the umbrella `crawlbrulee-ecosystem`
skill (path above), which names the skill for each repository, then check the change against it
before you run the tests. it may be absent if this repository was cloned on its own.
