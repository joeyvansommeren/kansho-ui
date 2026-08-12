import * as fs from "node:fs";
import * as path from "node:path";

import {
  GROUPED_DOCUMENTATION,
  SUPPORTING_SOURCE_OWNERS,
} from "@/lib/documentation-manifest";

/**
 * Build-time parser for the component directory page.
 *
 * COMPONENTS.md is the canonical catalogue: every
 * component change updates it), so the directory is generated from it
 * rather than from a second hand-maintained list that would drift.
 * Dedicated demo links resolve by file stem. Grouped destinations come only
 * from the explicit typed documentation manifest; imports are never treated
 * as proof that a page owns a component.
 *
 * Server-only: uses `fs`, import it from server components alone.
 */

export interface CatalogEntry {
  /** Canonical installable path from COMPONENTS.md. */
  sourcePath: string;
  /** File stem, e.g. "agent-dot". */
  stem: string;
  /** Humanised display name, e.g. "Agent dot". */
  name: string;
  exports: string[];
  description: string;
  /** Demo route when one exists, e.g. "/components/agent-dot". */
  href: string | null;
  /** Set when the demo lives on a bundle page rather than a dedicated route. */
  demoSlug: string | null;
  /** Supporting aliases, tokens, and helpers inherit another entry's docs. */
  classification: "component" | "supporting";
  /** Canonical owner for supporting source. */
  ownerSourcePath: string | null;
}

export interface CatalogFamily {
  /** Directory key, e.g. "ui". */
  key: string;
  /** One-line theme from the families table, e.g. "Atomic primitives — …". */
  theme: string;
  entries: CatalogEntry[];
}

export interface ComponentCatalog {
  families: CatalogFamily[];
  /** All installable product-source rows, including supporting source. */
  sourceCount: number;
  /** Reusable public components only. */
  componentCount: number;
  supportingSourceCount: number;
  familyCount: number;
}

function humanise(stem: string): string {
  const words = stem.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function getComponentCatalog(root = process.cwd()): ComponentCatalog {
  const md = fs.readFileSync(path.join(root, "COMPONENTS.md"), "utf8");
  const appDir = path.join(root, "app", "components");
  const routeSlugs = new Set(
    fs
      .readdirSync(appDir, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() &&
          fs.existsSync(path.join(appDir, entry.name, "page.tsx")),
      )
      .map((entry) => entry.name),
  );

  // "Families at a glance" table: | `ui/` | Atomic primitives — … |
  const themes = new Map<string, string>();
  for (const match of md.matchAll(/^\| `([a-z-]+)\/` \| (.+?) \|$/gm)) {
    themes.set(match[1], match[2]);
  }

  const families: CatalogFamily[] = [];
  let current: CatalogFamily | null = null;

  for (const line of md.split("\n")) {
    const familyHeader = line.match(/^## components\/([a-z-]+)\/$/);
    if (familyHeader) {
      current = {
        key: familyHeader[1],
        theme: themes.get(familyHeader[1]) ?? "",
        entries: [],
      };
      families.push(current);
      continue;
    }
    if (!current) continue;

    const row = line.match(
      /^\| `([a-z0-9-]+)\.(tsx?)` \| (.+?) \| (.+?) \|$/,
    );
    if (!row) continue;
    const [, stem, extension, exportsCell, description] = row;
    const sourcePath = `components/${current.key}/${stem}.${extension}`;
    const exports = [...exportsCell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    const supporting = SUPPORTING_SOURCE_OWNERS[sourcePath as keyof typeof SUPPORTING_SOURCE_OWNERS];
    const grouped = GROUPED_DOCUMENTATION[sourcePath as keyof typeof GROUPED_DOCUMENTATION];

    let href: string | null = null;
    let demoSlug: string | null = null;
    if (!supporting && routeSlugs.has(stem)) {
      href = `/components/${stem}`;
    } else if (!supporting && grouped) {
      href = `${grouped.route}#${grouped.anchor}`;
      demoSlug = grouped.route.split("/").at(-1) ?? null;
    }

    current.entries.push({
      sourcePath,
      stem,
      name: humanise(stem),
      exports,
      description,
      href,
      demoSlug,
      classification: supporting ? "supporting" : "component",
      ownerSourcePath: supporting?.ownerSourcePath ?? null,
    });
  }

  const nonEmpty = families.filter(
    (family) => family.key !== "playground" && family.entries.length > 0,
  );
  const productEntries = nonEmpty.flatMap((family) => family.entries);
  const entriesByPath = new Map(
    productEntries.map((entry) => [entry.sourcePath, entry]),
  );

  for (const entry of productEntries) {
    if (entry.classification !== "supporting" || !entry.ownerSourcePath) continue;
    const owner = entriesByPath.get(entry.ownerSourcePath);
    if (!owner) continue;
    const support =
      SUPPORTING_SOURCE_OWNERS[
        entry.sourcePath as keyof typeof SUPPORTING_SOURCE_OWNERS
      ];
    entry.href = owner.href
      ? `${owner.href.split("#")[0]}#${support.anchor}`
      : null;
    entry.demoSlug = owner.demoSlug;
  }

  const componentCount = productEntries.filter(
    (entry) => entry.classification === "component",
  ).length;
  const supportingSourceCount = productEntries.length - componentCount;
  return {
    families: nonEmpty,
    sourceCount: productEntries.length,
    componentCount,
    supportingSourceCount,
    familyCount: nonEmpty.length,
  };
}
