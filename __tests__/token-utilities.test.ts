import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Token-drift guard.
 *
 * Tailwind v4 only generates a colour utility when its token is defined in
 * `@theme`. A class like `border-border-strong` that references an *undefined*
 * token silently produces no CSS — a dead style that looks fine in review and
 * ships broken (this is exactly how the skipped status dot and the inputs'
 * hover went missing before the July 2026 audit).
 *
 * This test derives the set of legitimate colour tokens straight from
 * `app/globals.css` and fails if any component references a colour utility
 * whose token isn't defined. It is intentionally conservative: it only checks
 * utilities whose token *root* (the first dash-segment) matches a real design
 * token, so Tailwind built-ins (`border-b`, `text-center`, `text-[13px]`) and
 * non-colour utilities are left alone.
 */

// Vitest runs from the project root; that's our anchor for reading source.
const repoRoot = process.cwd();

// Colour utility prefixes that consume a colour token.
const COLOUR_PREFIXES = [
  "bg",
  "text",
  "border",
  "ring",
  "ring-offset",
  "divide",
  "fill",
  "stroke",
  "outline",
  "decoration",
  "caret",
  "accent",
  "from",
  "via",
  "to",
];

function definedColourTokens(): Set<string> {
  const css = readFileSync(path.join(repoRoot, "app/globals.css"), "utf8");
  const tokens = new Set<string>();
  for (const match of css.matchAll(/--color-([a-z0-9-]+)\s*:/g)) {
    tokens.add(match[1]);
  }
  return tokens;
}

function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "__tests__" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...tsxFiles(full));
    else if (entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

// Matches `<prefix>-<token>` optionally with an `/opacity` modifier. Variant
// chains (`hover:`, `data-[…]:`) sit before the match and are not captured;
// arbitrary values (`text-[13px]`) don't match because `[` isn't `[a-z]`.
const UTILITY_RE = new RegExp(
  `\\b(${COLOUR_PREFIXES.join("|")})-([a-z][a-z0-9-]*)(?:/[0-9]+)?\\b`,
  "g",
);

describe("colour utilities reference only defined design tokens", () => {
  const tokens = definedColourTokens();
  // A utility's token root — the segment Tailwind keys on. If the root is a
  // real token root, the *full* token must be defined; otherwise it's a
  // built-in (border-b, text-center) and we skip it.
  const roots = new Set([...tokens].map((t) => t.split("-")[0]));
  const files = tsxFiles(path.join(repoRoot, "components"));

  it("scans the whole component library", () => {
    expect(files.length).toBeGreaterThan(150);
  });

  it("flags no undefined colour tokens", () => {
    const violations: string[] = [];

    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const match of src.matchAll(UTILITY_RE)) {
        const suffix = match[2];
        if (!roots.has(suffix.split("-")[0])) continue; // built-in / non-colour
        if (!tokens.has(suffix)) {
          violations.push(
            `${path.relative(repoRoot, file)} → "${match[0]}" (token "${suffix}" is not defined in app/globals.css)`,
          );
        }
      }
    }

    expect(
      violations,
      `Undefined colour tokens found:\n${[...new Set(violations)].join("\n")}`,
    ).toEqual([]);
  });
});

/**
 * Alpha-token convention guard (ratified 2026-06-02, design.md §4).
 *
 * Tint fills must come from alpha-encoded tokens (`accent-soft`,
 * `danger-soft`, …) — never from an opaque semantic token dimmed with a
 * Tailwind opacity modifier (`bg-accent/12`). The alpha lives in the token
 * value so dark mode can run its tints stronger; ad-hoc `/n` modifiers
 * silently disappear on `#111` surfaces.
 *
 * Scope is deliberately narrow: only `bg-` fills of the opaque semantic
 * colour tokens, and only at tint strength (≤ 50). Higher modifiers are the
 * different, legitimate idioms this rule must not catch — hairline markers
 * (`bg-danger-strong/75`) and solid-hover dimming (`hover:bg-danger-strong/90`).
 * Borders and rings are exempt per the convention.
 */
const TINT_FIX: Record<string, string> = {
  accent: "accent-soft",
  "accent-strong": "accent-soft",
  badge: "badge-soft",
  "danger-strong": "danger-soft",
  "danger-fg": "danger-soft",
  "success-strong": "success-soft",
  "warning-fg": "warning-bg",
};

const TINT_RE = new RegExp(
  `\\bbg-(${Object.keys(TINT_FIX)
    .sort((a, b) => b.length - a.length)
    .join("|")})/([0-9]+)\\b`,
  "g",
);

describe("tint fills use alpha-encoded tokens, not opacity modifiers", () => {
  const files = tsxFiles(path.join(repoRoot, "components"));

  it("flags no opaque-token tint fills", () => {
    const violations: string[] = [];

    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const match of src.matchAll(TINT_RE)) {
        const [utility, token, modifier] = match;
        if (Number(modifier) > 50) continue; // hairline / solid-hover idioms
        violations.push(
          `${path.relative(repoRoot, file)} → "${utility}" (use "bg-${TINT_FIX[token]}" — alpha belongs in the token, not the utility)`,
        );
      }
    }

    expect(
      violations,
      `Opaque-token tint fills found:\n${[...new Set(violations)].join("\n")}`,
    ).toEqual([]);
  });
});
