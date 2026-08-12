# Contributing to Kanshō

Thanks for your interest. Kanshō is a copy-paste component kit — you own the
code once you install it — so the contribution bar is about keeping the source
clean and honest, not maintaining a dependency.

## Before you open a PR

Open an issue first for anything larger than a one-line fix. A merged PR
that nobody wanted is worse than a declined PR — issues let us align cheaply
before you spend time writing code.

## What gets merged

- Bug fixes with a clear reproduction case.
- Accessibility improvements (ARIA, keyboard nav, reduced-motion).
- Token or dark-mode fixes (a `--kit-*` value that's wrong, a missing dark
  variant).
- Documentation corrections and typo fixes.
- New states or variants for an **existing** component (e.g. an extra status
  value on `StatusPill`).

## What gets declined

- New frameworks (Vue, Svelte, Solid, etc.) — out of scope by design.
- New components added without prior discussion — open an issue first and add
  it to the roadmap Discussion.
- New npm dependencies — the kit ships lean on purpose.
- Sweeping refactors or style rewrites — surgical changes only.
- "Improve" commits that change code without fixing a real problem.

## How to submit a PR

1. Fork the repo and work on a branch.
2. Keep the diff small. One problem, one fix.
3. Run `bun run lint`, `bunx tsc --noEmit`, `bun run test`, and `bun run build`
   before pushing. CI runs the same checks.
4. Describe *what* and *why* in the PR description, not just *what*.
5. Reference the issue number if one exists (`Fixes #123`).

## Code style

- Match the conventions in the file you're editing.
- No new comments unless the *why* is genuinely non-obvious.
- No unused imports, dead code, or console.log.

## Licence

By contributing you agree that your changes are released under the project's
[MIT licence](LICENSE).
