# Changelog

All notable changes to Kanshō are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html) — staying in `v0.x` until stability is promised.

**Token versioning note:** `--kit-*` CSS token renames and removals are breaking
changes, governed by the same `v0.x` signal as component changes. They break
every prior `npx shadcn add` install and every Figma buyer at once. Token
changes are called out explicitly in each release.

---

## [0.3.0] — 2026-08-12

### Added

- One complete registry pack with 214 public components across 230 installed
  source and asset files.
- Static latest and immutable versioned registry artifacts with SHA-256
  checksums.
- Complete public documentation for purpose, usage, examples, states, API,
  dependencies, accessibility, limitations, source, and installation.

### Changed

- Replaced the retired concept-pack distribution with one full-pack install.
- Refreshed component behavior, accessibility, examples, and registry safety
  against a fresh Radix-based shadcn consumer project.
- Pinned the documented install flow to shadcn CLI 4.16.2.

### Removed

- Runtime filesystem registry routes and handwritten registry machinery.
- Private fixtures, internal tooling, and release-harness material from the
  public tree.

## [0.1.0] — 2026-06-16

### Added

**8 agent-concept packs** via shadcn registry (`npx shadcn add <url>`):

- `kansho-loaders` — Braille-character animated spinner (zero dependencies,
  reduced-motion safe) and skeleton placeholder.
- `kansho-tool-calls` — Collapsible tool execution card, status pill, cost chip.
- `kansho-reasoning` — Trace block, thinking process, streaming indicator,
  step status rows, reasoning activity.
- `kansho-plans` — Plan/todo block, task lifecycle stepper, mission board card,
  and the full tasks family (artifacts, dependencies, proofs, rerouting).
- `kansho-permissions` — Permission request card, human approval gate, scope
  map, scope escalation request, audit log.
- `kansho-memory` — Memory fact cards, provenance drawer, conflict resolver,
  layer overview, timeline, promotion queue, shared memory matrix.
- `kansho-monitor` — Activity feed, agent status tiles, fleet rows, agent
  communication graph, and key control-plane oversight components.
- `kansho-sandbox` — File tree, diff view, terminal, code editor pane, browser
  preview, test results, run summary.

**Theme and utilities:**

- `kansho-theme` — Two-tier design token system. 101 light-mode and 94
  dark-mode `--kit-*` CSS custom properties aliased into 91 Tailwind v4
  utilities via `@theme inline`. Installing any pack installs the theme.
- `kansho-utils` — `cn()`, `formatDurationShort`, `formatCompactNumber`.

**~200 components** across 18 families in total (see README for the full list).

**Figma token alignment:** `--kit-*` variable set matches the paid Figma
template shipped alongside this release.

### Infrastructure

- shadcn registry served dynamically at `/r/[name]` — CSS vars parsed live
  from `globals.css`, file content embedded at request time.
- `registry.json` validates clean against the shadcn registry schema.
