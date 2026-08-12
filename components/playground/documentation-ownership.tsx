"use client";

import { usePathname } from "next/navigation";

import {
  DOCUMENTATION_FIELD_DECLARATIONS,
  GROUPED_DOCUMENTATION,
  groupedDocumentationForRoute,
  supportingDocumentationForRoute,
  visibleDocumentationFieldsForRoute,
  type ComponentFieldDeclarations,
  type DocumentationField,
  type VisibleDocumentationField,
} from "@/lib/documentation-manifest";

const FIELD_LABELS: Record<DocumentationField, string> = {
  purpose: "Purpose",
  appropriateUse: "Appropriate use",
  example: "Example",
  states: "States",
  api: "API and props",
  dependencies: "Dependencies",
  accessibility: "Accessibility",
  limitations: "Limitations",
  source: "Source",
  fullPack: "Full pack",
};

function componentLabel(sourcePath: string): string {
  const grouped = GROUPED_DOCUMENTATION[
    sourcePath as keyof typeof GROUPED_DOCUMENTATION
  ];
  if (grouped) return grouped.label;

  const stem = sourcePath.split("/").at(-1)?.replace(/\.tsx?$/, "") ?? "";
  return stem
    .split("-")
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

export function DocumentationOwnershipSections({ route }: { route?: string }) {
  const pathname = usePathname();
  const currentRoute = route ?? pathname;
  const entries = groupedDocumentationForRoute(currentRoute);
  const supportingEntries = supportingDocumentationForRoute(currentRoute);
  const fieldEntries = visibleDocumentationFieldsForRoute(currentRoute);

  if (
    entries.length === 0 &&
    supportingEntries.length === 0 &&
    fieldEntries.length === 0
  ) {
    return null;
  }

  return (
    <div className="mt-8 space-y-5 border-t border-border-soft pt-4">
      {entries.length > 0 && (
        <section aria-labelledby="grouped-component-owners">
          <h2
            id="grouped-component-owners"
            className="text-[13px] font-semibold uppercase tracking-[0.04em] text-tertiary"
          >
            Included components
          </h2>
          <p className="mt-1 max-w-[68ch] text-[12px] leading-[18px] text-secondary">
            This page is the canonical destination for these components. All
            ship in the single Kansho pack.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {entries.map((entry) => (
              <section
                key={entry.sourcePath}
                id={entry.anchor}
                className="min-w-0 max-w-full scroll-mt-20 rounded-md border border-border-soft bg-surface px-2.5 py-1.5"
              >
                <h3 className="text-[12px] font-medium leading-4 text-primary">
                  {entry.label}
                </h3>
                <code
                  className="block max-w-full truncate font-mono text-[10px] leading-4 text-tertiary"
                  title={entry.sourcePath}
                >
                  {entry.sourcePath}
                </code>
              </section>
            ))}
          </div>
        </section>
      )}

      {supportingEntries.length > 0 && (
        <section aria-labelledby="supporting-source-owners">
          <h2
            id="supporting-source-owners"
            className="text-[13px] font-semibold uppercase tracking-[0.04em] text-tertiary"
          >
            Supporting sources
          </h2>
          <p className="mt-1 max-w-[68ch] text-[12px] leading-[18px] text-secondary">
            These installed helpers belong to components documented on this
            page. They do not increase the public component count.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {supportingEntries.map((entry) => (
              <section
                key={entry.sourcePath}
                id={entry.anchor}
                className="min-w-0 scroll-mt-20 rounded-md border border-border-soft bg-surface px-2.5 py-2"
              >
                <code className="block truncate font-mono text-[10px] leading-4 text-primary">
                  {entry.sourcePath}
                </code>
                <p className="mt-0.5 text-[11px] leading-4 text-secondary">
                  {entry.reason}
                </p>
              </section>
            ))}
          </div>
        </section>
      )}

      <DocumentationFieldSections
        route={currentRoute}
        declarations={DOCUMENTATION_FIELD_DECLARATIONS}
      />
    </div>
  );
}

export function DocumentationFieldSections({
  route,
  declarations = DOCUMENTATION_FIELD_DECLARATIONS,
}: {
  route: string;
  declarations?: Record<string, ComponentFieldDeclarations>;
}) {
  const entries = visibleDocumentationFieldsForRoute(route, declarations);
  if (entries.length === 0) return null;
  const components = new Map<string, VisibleDocumentationField[]>();
  for (const entry of entries) {
    const componentEntries = components.get(entry.sourcePath) ?? [];
    componentEntries.push(entry);
    components.set(entry.sourcePath, componentEntries);
  }

  return (
    <section aria-labelledby="documented-component-fields">
      <h2
        id="documented-component-fields"
        className="text-[13px] font-semibold uppercase tracking-[0.04em] text-tertiary"
      >
        Component documentation
      </h2>
      <div className="mt-3 space-y-5">
        {[...components].map(([sourcePath, componentEntries]) => {
          const headingId = `${componentEntries[0].declaration.anchor}-component`;
          return (
            <section key={sourcePath} aria-labelledby={headingId}>
              <h3
                id={headingId}
                className="text-[13px] font-semibold leading-5 text-primary"
              >
                {componentLabel(sourcePath)}
              </h3>
              <code className="block font-mono text-[10px] leading-4 text-tertiary">
                {sourcePath}
              </code>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {componentEntries.map((entry) => (
                  <DocumentationFieldSection
                    key={`${entry.sourcePath}:${entry.field}`}
                    entry={entry}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function DocumentationFieldSection({
  entry,
}: {
  entry: VisibleDocumentationField;
}) {
  const evidence = entry.declaration.evidence.trim();
  if (!evidence) {
    throw new Error(
      `${entry.sourcePath}: ${entry.field} needs non-empty visible evidence`,
    );
  }

  return (
    <section
      id={entry.declaration.anchor}
      className="scroll-mt-20 rounded-md border border-border-soft bg-surface px-3 py-2.5"
    >
      <h4 className="text-[12px] font-medium leading-4 text-primary">
        {FIELD_LABELS[entry.field]}
      </h4>
      <p className="mt-1 text-[11px] leading-4 text-secondary">{evidence}</p>
      {entry.declaration.status === "not-applicable" && (
        <p className="mt-1 text-[10px] uppercase tracking-[0.04em] text-tertiary">
          Not applicable
        </p>
      )}
    </section>
  );
}
