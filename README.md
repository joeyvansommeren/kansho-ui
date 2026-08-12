# Kanshō

> The component kit for what comes after the chat.
> Tool calls, traces, plans, permission gates, memory, cost, failures, and human review.

[![Demo](https://img.shields.io/badge/demo-usekansho.com-111)](https://usekansho.com) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![GitHub stars](https://img.shields.io/github/stars/joeyvansommeren/kansho-ui?style=social)](https://github.com/joeyvansommeren/kansho-ui)

## What this is

Most AI UI kits give you a chat box and stop there. Kanshō is everything that happens after the model replies: the tool calls, the reasoning traces, the plans, the permission gates, the memory, the cost, the failures, and the human-in-the-loop review. It is the operational layer for agent products, shipped as real React components you copy into your own codebase and own outright.

214 public components across 230 source files. Built code-first with React 19, Tailwind v4, and shadcn/ui, and mirrored in a paid Figma template.

## Works with anything

Kanshō components take plain prop shapes, not framework objects. A tool-call card wants a `toolCall` prop that you shape, not a Vercel AI SDK response. So the same components drop into a Vercel AI SDK app, a LangGraph app, CopilotKit, or your own hand-rolled loop, with no adapter layer. SDK-agnostic on purpose.

## What's free, what's paid

The code is open source. The Figma template is paid.

Use the code if you're building. Buy the Figma template if you want the polished design system: variables, workflows, file structure, component naming, dark mode, and documentation.

## The components

The complete library ships as one pack. Its agent-facing families cover the parts most kits skip:

1. **Tool calls.** Call cards (collapsed and expanded), status pills, cost and token chips.
2. **Reasoning and traces.** Trace blocks, thinking process, streaming indicators, step status rows.
3. **Plans and tasks.** Plan and todo blocks, task lifecycle, mission board, the full task family.
4. **Permissions and trust.** Permission requests, human approval, scope maps, scope escalation, audit log.
5. **Memory and context.** Memory viewer, provenance, fact cards, the memory family.
6. **Monitoring and orchestration.** Agent cards, fleet rows, activity feed, process inspector.
7. **Sandbox and code.** File tree, diff view, terminal, test results, browser preview.
8. **Distinctive loaders.** The braille and technical loaders. Zero npm dependencies, and a genuine signature.

Under those sits a primitives and app-frame tier: shadcn primitives, app shell and navigation, inputs, data tables, charts, kanban, a workflow canvas, modals, and the session and chat scaffolding the agent components are built on.

The full catalogue, with every file and its exports, is in [COMPONENTS.md](COMPONENTS.md).

## Requirements

- React 19
- Next.js 16 (App Router)
- Tailwind v4
- shadcn/ui (Radix baseline)

The components are written for Tailwind v4's CSS-first config. They expect the `--kit-*` theme layer (see [Customise the look](#customise-the-look)). The install commands pin shadcn CLI 4.16.2, the version used for the release proof.

## Install

### Add the complete pack

The fastest path is the shadcn registry. It copies all 214 public components, their supporting source files, npm dependencies, and the complete light and dark theme into your project.

If your project does not have `components.json`, initialise shadcn with the Radix baseline first:

```bash
npx shadcn@4.16.2 init --base radix --preset nova
```

Then install Kanshō in one command:

```bash
npx shadcn@4.16.2 add https://components.getkansho.com/r/kansho.json
```

The registry installs one complete pack. Kanshō does not advertise separate component or concept-pack install targets.

### Run the examples locally

```bash
git clone https://github.com/joeyvansommeren/kansho-ui
cd kansho-ui
bun install
bun run dev
```

Open `http://localhost:3000`. The realistic, running-agent examples live under `/samples` (a dashboard, a code agent, a conversational agent). Every individual component also has its own page under `/components`.

Bun is the package manager here. Do not use npm.

### Customise the look

The whole system is driven by `--kit-*` CSS variables in `app/globals.css`, exposed to Tailwind v4 through an `@theme inline` block. Change the variables, not the components. Light and dark are the same variables under a `.dark` class. Full guide in [docs/theming.md](docs/theming.md).

## Using it in your app

1. Add the complete pack, or copy the files by hand.
2. The shadcn CLI installs the declared npm dependencies and writes the component source into your configured aliases.
3. The theme ships with the pack, so components render styled immediately. Override the `--kit-*` variables to match your brand.

## Contributing

Kanshō is solo-maintained. The deal is simple: you get code you own, not a dependency you are owed stability on. Issues and pull requests are welcome, with no promise of a fast turnaround. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening one.

## License

MIT. Copyright (c) 2026 Joey van Sommeren. See [LICENSE](LICENSE) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## The paid Figma template

The same system as a Figma design system: variables, workflows, file structure, component naming, dark mode, and documentation, kept in sync with this code. There is a free preview, so you can look before you buy. [See the Figma template](https://usekansho.com).
