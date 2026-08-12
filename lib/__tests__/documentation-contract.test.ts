import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { describe, expect, it } from "vitest";

import {
  PRODUCTION_DOCUMENTATION_CONTRACT,
  REQUIRED_DOCUMENTATION_FIELDS,
  createDocumentationFields,
  findInvalidInstallOffers,
  getDocumentationCoverage,
  scanDocumentationInstallOffers,
  validateDocumentationCoverage,
  validateGroupedDocumentationManifest,
  type ComponentDocumentationRecord,
  type DocumentationCoverage,
  type DocumentationContractManifest,
} from "@/lib/documentation-contract";
import { getComponentCatalog } from "@/lib/component-catalog";
import { GROUPED_DOCUMENTATION } from "@/lib/documentation-manifest";

function getReleaseCoverage(root = process.cwd()): DocumentationCoverage {
  const registryPayload = path.join(root, "public/r/kansho.json");
  if (fs.existsSync(registryPayload)) {
    return getDocumentationCoverage(root);
  }

  const cataloguePaths = getComponentCatalog(root).families.flatMap((family) =>
    family.entries.map((entry) => entry.sourcePath),
  );
  const closureSupportPaths = Object.entries(
    PRODUCTION_DOCUMENTATION_CONTRACT.supportingSourceOwners,
  )
    .filter(([, support]) => !support.catalogueSource)
    .map(([sourcePath]) => sourcePath);
  const assetPaths = Object.keys(
    PRODUCTION_DOCUMENTATION_CONTRACT.installedAssetOwners,
  );

  return getDocumentationCoverage(root, {
    ...PRODUCTION_DOCUMENTATION_CONTRACT,
    payloadFilePaths: [...cataloguePaths, ...closureSupportPaths, ...assetPaths],
  });
}

describe("documentation contract", () => {
  it("classifies every canonical product source without counting support as a component", () => {
    const coverage = getReleaseCoverage();

    expect(coverage.sourceCount).toBe(219);
    expect(coverage.publicComponentCount).toBe(214);
    expect(coverage.catalogueSupportingSourceCount).toBe(5);
    expect(coverage.supportingSourceCount).toBe(15);
    expect(coverage.installedSourceCount).toBe(229);
    expect(coverage.installedAssetCount).toBe(1);
    expect(coverage.payloadFileCount).toBe(230);
    expect(coverage.records).toHaveLength(219);
    expect(new Set(coverage.records.map((record) => record.sourcePath)).size).toBe(
      219,
    );
  });

  it("keeps alternate-root inventory classification isolated", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "kansho-coverage-"));

    try {
      fs.mkdirSync(path.join(root, "app/components/sample"), { recursive: true });
      fs.writeFileSync(
        path.join(root, "COMPONENTS.md"),
        [
          "| `ui/` | Fixture primitives |",
          "",
          "## components/ui/",
          "",
          "| `sample.tsx` | `Sample` | Fixture component. |",
        ].join("\n"),
      );
      fs.writeFileSync(
        path.join(root, "app/components/sample/page.tsx"),
        "export default function Page() { return null; }\n",
      );
      const fixtureContract: DocumentationContractManifest = {
        groupedDocumentation: {},
        supportingSourceOwners: {},
        installedAssetOwners: {},
        fieldDeclarations: {},
        payloadFilePaths: ["components/ui/sample.tsx"],
      };
      const coverage = getDocumentationCoverage(root, fixtureContract);

      expect(coverage.sourceCount).toBe(1);
      expect(coverage.publicComponentCount).toBe(1);
      expect(coverage.catalogueSupportingSourceCount).toBe(0);
      expect(coverage.supportingSourceCount).toBe(0);
      expect(coverage.installedAssetCount).toBe(0);
      expect(coverage.payloadFileCount).toBe(1);
      expect(
        validateDocumentationCoverage(
          coverage,
          root,
          fixtureContract.fieldDeclarations,
          fixtureContract,
        ),
      ).toEqual([]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("gives each component one reachable and explicit documentation owner", () => {
    const coverage = getReleaseCoverage();
    const catalogEntries = new Map(
      getComponentCatalog().families.flatMap((family) =>
        family.entries.map((entry) => [entry.sourcePath, entry] as const),
      ),
    );
    const components = coverage.records.filter(
      (record) => record.classification === "component",
    );

    for (const record of components) {
      expect(record.destination.route).toMatch(/^\/components\/[a-z0-9-]+$/);
      expect(
        fs.existsSync(
          path.join(
            process.cwd(),
            "app",
            record.destination.route.slice(1),
            "page.tsx",
          ),
        ),
        `${record.sourcePath} has a missing route owner`,
      ).toBe(true);
      expect(record.destination.owner).not.toBe("");
      if (record.destination.kind === "grouped") {
        expect(record.destination.anchor).toMatch(/^[a-z0-9-]+$/);
        expect(catalogEntries.get(record.sourcePath)?.href).toBe(
          `${record.destination.route}#${record.destination.anchor}`,
        );
      }
    }
  });

  it("inverse-validates every grouped manifest row and destination", () => {
    const coverage = getReleaseCoverage();
    const records = coverage.records;
    const groupedEntries = Object.entries(GROUPED_DOCUMENTATION);
    const [firstSource, firstOwner] = groupedEntries[0];
    const [secondSource] = groupedEntries[1];

    expect(validateGroupedDocumentationManifest(records)).toEqual([]);
    expect(
      validateGroupedDocumentationManifest(records, process.cwd(), {
        ...GROUPED_DOCUMENTATION,
        "components/ui/not-in-catalogue.tsx": {
          route: "/components/atoms",
          anchor: "component-ui-not-in-catalogue",
          label: "Missing component",
        },
      }),
    ).toContain(
      "components/ui/not-in-catalogue.tsx: grouped owner has no public component",
    );
    expect(
      validateGroupedDocumentationManifest(records, process.cwd(), {
        ...GROUPED_DOCUMENTATION,
        [firstSource]: { ...firstOwner, label: "" },
      }),
    ).toContain(`${firstSource}: grouped owner label is empty`);
    expect(
      validateGroupedDocumentationManifest(records, process.cwd(), {
        ...GROUPED_DOCUMENTATION,
        [firstSource]: { ...firstOwner, route: "/components/missing" },
      }),
    ).toContain(
      `${firstSource}: grouped owner route /components/missing is missing`,
    );
    expect(
      validateGroupedDocumentationManifest(records, process.cwd(), {
        ...GROUPED_DOCUMENTATION,
        [secondSource]: firstOwner,
      }),
    ).toContain(
      `Duplicate grouped documentation destination: ${firstOwner.route}#${firstOwner.anchor}`,
    );
  });

  it("maps supporting source to a public owner without R5 placeholders", () => {
    const coverage = getReleaseCoverage();
    const recordsByPath = new Map(
      coverage.records.map((record) => [record.sourcePath, record]),
    );
    const catalogueSupporting = coverage.records.filter(
      (record) => record.classification === "supporting",
    );

    expect(
      catalogueSupporting.map((record) => [record.sourcePath, record.ownerSourcePath]),
    ).toEqual([
      ["components/ui/field.tsx", "components/inputs/field.tsx"],
      ["components/ui/theme-toggle.tsx", "components/shell/theme-toggle.tsx"],
      [
        "components/loaders/braille-spinners.ts",
        "components/loaders/braille-loader.tsx",
      ],
      [
        "components/surfaces/metric-card-tokens.ts",
        "components/surfaces/metric-card.tsx",
      ],
      ["components/board/board-priority.ts", "components/board/kanban-card.tsx"],
    ]);

    expect(coverage.installedSupportingSources).toHaveLength(15);

    for (const record of catalogueSupporting) {
      const owner = recordsByPath.get(record.ownerSourcePath);

      expect(owner?.classification).toBe("component");
      expect(record.destination).toEqual(owner?.destination);
      expect(record.fields).toBeNull();
    }

    for (const support of coverage.installedSupportingSources) {
      expect(support.anchor).toMatch(/^[a-z0-9-]+$/);
      const supportSource = fs.readFileSync(
        path.join(process.cwd(), support.sourcePath),
        "utf8",
      );
      const ownerSource = fs.readFileSync(
        path.join(process.cwd(), support.ownerSourcePath),
        "utf8",
      );
      const supportModule = support.sourcePath.replace(/\.tsx?$/, "");
      const ownerModule = support.ownerSourcePath.replace(/\.tsx?$/, "");
      const supportStem = supportModule.split("/").at(-1) ?? supportModule;
      const ownerStem = ownerModule.split("/").at(-1) ?? ownerModule;

      expect(support.reason.trim()).not.toBe("");
      expect(
        support.sourcePath.endsWith(".ts") ||
          /export\s+\{[\s\S]+\}\s+from/.test(supportSource),
        `${support.sourcePath} must be a helper/token module or a re-export`,
      ).toBe(true);
      expect(
        supportSource.includes(ownerModule) ||
          supportSource.includes(ownerStem) ||
          ownerSource.includes(supportModule) ||
          ownerSource.includes(supportStem),
        `${support.sourcePath} must have source-level ownership evidence`,
      ).toBe(true);
    }

    const [firstSupport, secondSupport] = coverage.installedSupportingSources;
    expect(
      validateDocumentationCoverage({
        ...coverage,
        installedSupportingSources: coverage.installedSupportingSources.map(
          (support) =>
            support.sourcePath === firstSupport.sourcePath
              ? { ...support, anchor: "" }
              : support,
        ),
      }),
    ).toContain(`${firstSupport.sourcePath}: supporting-source anchor is empty`);
    expect(
      validateDocumentationCoverage({
        ...coverage,
        installedSupportingSources: coverage.installedSupportingSources.map(
          (support) =>
            support.sourcePath === secondSupport.sourcePath
              ? {
                  ...support,
                  destination: firstSupport.destination,
                  anchor: firstSupport.anchor,
                }
              : support,
        ),
      }),
    ).toContain(
      `Duplicate supporting-source destination: ${firstSupport.destination.route}#${firstSupport.anchor}`,
    );
  }, 45_000);

  it("represents every R5 field explicitly across the complete release", () => {
    const coverage = getReleaseCoverage();
    const components = coverage.records.filter(
      (record) => record.classification === "component",
    );
    for (const record of components) {
      expect(Object.keys(record.fields).sort()).toEqual(
        [...REQUIRED_DOCUMENTATION_FIELDS].sort(),
      );
      for (const field of REQUIRED_DOCUMENTATION_FIELDS) {
        expect(record.fields[field].status).toBe("complete");
        expect(record.fields[field].evidence.trim()).not.toBe("");
        expect(record.fields[field].anchor).toMatch(/^[a-z0-9-]+$/);
      }
    }

    expect(coverage.completeComponentCount).toBe(214);
    expect(coverage.pendingComponentCount).toBe(0);
    expect(coverage.pendingFieldCount).toBe(0);
    for (const field of REQUIRED_DOCUMENTATION_FIELDS) {
      expect(coverage.fields[field]).toEqual({
        complete: 214,
        pending: 0,
        notApplicable: 0,
      });
    }
  });

  it("completes every reviewed U6, U7, and U8 component field", () => {
    const components = getReleaseCoverage().records.filter(
      (record): record is ComponentDocumentationRecord =>
        record.classification === "component",
    );

    expect(components).toHaveLength(214);
    expect(
      components.map((component) => component.sourcePath).sort(),
    ).toEqual(
      Object.keys(PRODUCTION_DOCUMENTATION_CONTRACT.fieldDeclarations).sort(),
    );
    for (const component of components) {
      for (const field of REQUIRED_DOCUMENTATION_FIELDS) {
        expect(
          component.fields[field].status,
          `${component.sourcePath}: ${field}`,
        ).not.toBe("pending");
      }
    }
  });

  it("accepts complete and not-applicable fields only through component-specific declarations", () => {
    const sourcePath = "components/ui/agent-dot.tsx";
    const destination = {
      route: "/components/atoms",
      owner: sourcePath,
      kind: "grouped",
      anchor: "component-ui-agent-dot",
    } as const;
    const declarations = {
      [sourcePath]: {
        purpose: {
          status: "complete" as const,
          evidence: "Agent dot purpose documented for this component.",
          anchor: "component-ui-agent-dot-purpose",
        },
        limitations: {
          status: "not-applicable" as const,
          evidence: "No component-specific limitations apply.",
          anchor: "component-ui-agent-dot-limitations",
        },
      },
    };
    const fields = createDocumentationFields(
      sourcePath,
      destination,
      declarations,
    );

    expect(fields.purpose).toEqual({
      status: "complete",
      evidence: "Agent dot purpose documented for this component.",
      anchor: "component-ui-agent-dot-purpose",
    });
    expect(fields.limitations).toEqual({
      status: "not-applicable",
      evidence: "No component-specific limitations apply.",
      anchor: "component-ui-agent-dot-limitations",
    });
    expect(fields.example.status).toBe("pending");
    expect(fields.example.anchor).toBeNull();

    const coverage = getReleaseCoverage();
    const component = coverage.records.find(
      (record) => record.sourcePath === sourcePath,
    );
    if (!component || component.classification !== "component") {
      throw new Error(`Expected ${sourcePath} to be a public component.`);
    }
    const errors = validateDocumentationCoverage(
      replaceRecord(coverage, sourcePath, { ...component, fields }),
      process.cwd(),
      declarations,
    );

    expect(
      errors.filter(
        (error) =>
          error.startsWith(`${sourcePath}: purpose`) ||
          error.startsWith(`${sourcePath}: limitations`),
      ),
    ).toEqual([]);
  });

  it("does not accept hidden or commented anchors as field evidence", () => {
    const coverage = getReleaseCoverage();
    const sourcePath = "components/ui/agent-dot.tsx";
    const component = coverage.records.find(
      (record) => record.sourcePath === sourcePath,
    );
    if (!component || component.classification !== "component") {
      throw new Error(`Expected ${sourcePath} to be a public component.`);
    }
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "kansho-docs-contract-"));

    try {
      const declarations = {
        [sourcePath]: {
          purpose: {
            status: "complete" as const,
            evidence: "Visible purpose evidence is required.",
            anchor: "component-ui-agent-dot-purpose",
          },
        },
      };
      const mutated = replaceRecord(coverage, sourcePath, {
        ...component,
        fields: createDocumentationFields(
          sourcePath,
          component.destination,
          declarations,
        ),
      });
      const routePath = path.join(root, "app/components/atoms/page.tsx");
      fs.mkdirSync(path.dirname(routePath), { recursive: true });

      for (const routeSource of [
        [
          'import { DocumentationOwnershipSections } from "@/components/playground/documentation-ownership";',
          "// <DocumentationOwnershipSections />",
          "export default function Page() { return null; }",
        ].join("\n"),
        [
          'import { DocumentationOwnershipSections } from "@/components/playground/documentation-ownership";',
          "export default function Page() {",
          '  return <div hidden><DocumentationOwnershipSections route="/components/atoms" /></div>;',
          "}",
        ].join("\n"),
      ]) {
        fs.writeFileSync(routePath, routeSource);

        expect(
          validateDocumentationCoverage(mutated, root, declarations),
        ).toContain(
          `${sourcePath}: /components/atoms does not render visible documentation fields`,
        );
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("fails structural regressions including duplicate rows, missing owners, broken routes, empty fields, and invalid anchors", () => {
    const coverage = getReleaseCoverage();
    expect(validateDocumentationCoverage(coverage)).toEqual([]);

    const first = coverage.records.find(
      (record) => record.classification === "component",
    );
    if (!first || first.classification !== "component") {
      throw new Error("Expected at least one public component record.");
    }

    expect(
      validateDocumentationCoverage({
        ...coverage,
        records: [...coverage.records, first],
      }),
    ).toContain(`Duplicate catalogue source: ${first.sourcePath}`);

    expect(
      validateDocumentationCoverage(
        replaceRecord(coverage, first.sourcePath, {
          ...first,
          destination: { ...first.destination, route: "/components/missing" },
        }),
      ),
    ).toContain(`${first.sourcePath}: missing route /components/missing`);

    expect(
      validateDocumentationCoverage(
        replaceRecord(coverage, first.sourcePath, {
          ...first,
          destination: { ...first.destination, owner: "" },
        }),
      ),
    ).toContain(`${first.sourcePath}: missing documentation owner`);

    expect(
      validateDocumentationCoverage(
        replaceRecord(coverage, first.sourcePath, {
          ...first,
          fields: {
            ...first.fields,
            purpose: { status: "pending", evidence: "", anchor: null },
          },
        }),
      ),
    ).toContain(`${first.sourcePath}: purpose has empty evidence`);

    expect(
      validateDocumentationCoverage(
        replaceRecord(coverage, first.sourcePath, {
          ...first,
          destination: {
            ...first.destination,
            kind: "grouped",
            anchor: "not-a-real-anchor",
          },
        }),
      ),
    ).toContain(
      `${first.sourcePath}: grouped destination does not match the typed owner`,
    );

    expect(
      validateDocumentationCoverage(
        replaceRecord(coverage, first.sourcePath, {
          ...first,
          fields: {
            ...first.fields,
            purpose: {
              status: "complete",
              evidence: "This must not point at an unrelated page section.",
              anchor: "grouped-component-owners",
            },
          },
        }),
      ),
    ).toContain(
      `${first.sourcePath}: purpose anchor #grouped-component-owners is not component-specific`,
    );

    expect(
      validateDocumentationCoverage({
        ...coverage,
        installedSourceCount: coverage.installedSourceCount + 1,
        payloadFileCount: coverage.payloadFileCount + 1,
        payloadFilePaths: [
          ...coverage.payloadFilePaths,
          "lib/unclassified-helper.ts",
        ],
      }),
    ).toContain(
      "lib/unclassified-helper.ts: installed registry source is unclassified",
    );
  }, 15_000);

  it("offers only the one full-pack install model across docs routes and primitives", () => {
    expect(scanDocumentationInstallOffers()).toEqual([]);
    expect(
      findInvalidInstallOffers([
        {
          filePath: "example.tsx",
          source: "bunx shadcn@latest add https://example.com/r/button.json",
        },
      ]),
    ).toEqual([
      "example.tsx: individual or concept-pack install target button.json",
    ]);
    expect(
      findInvalidInstallOffers([
        {
          filePath: "example.tsx",
          source:
            "bunx shadcn@latest add https://components.getkansho.com/r/v0.2.0/kansho.json",
        },
      ]),
    ).toEqual([]);
    expect(
      findInvalidInstallOffers([
        {
          filePath: "example.tsx",
          source: "Install this group from /r/agent-components.json.",
        },
      ]),
    ).toEqual([
      "example.tsx: individual or concept-pack install target agent-components.json",
    ]);
    for (const command of [
      "shadcn add button",
      "bun x shadcn add button",
      "yarn dlx shadcn add button",
    ]) {
      expect(
        findInvalidInstallOffers([
          { filePath: "example.tsx", source: command },
        ]),
      ).toEqual([
        "example.tsx: individual or concept-pack install target button",
      ]);
    }
    for (const command of [
      "shadcn add kansho",
      "bun x shadcn add https://example.com/r/kansho.json",
      "yarn dlx shadcn add https://example.com/r/v0.2.0/kansho.json",
      "shadcn add --yes kansho",
      "shadcn add --cwd ./consumer kansho",
      'shadcn add "kansho"',
      "shadcn add 'https://example.com/r/kansho.json'",
      "Run shadcn add kansho in your project.",
    ]) {
      expect(
        findInvalidInstallOffers([
          { filePath: "example.tsx", source: command },
        ]),
      ).toEqual([]);
    }

    expect(
      findInvalidInstallOffers([
        {
          filePath: "example.tsx",
          source: "shadcn add --yes kansho button",
        },
      ]),
    ).toEqual([
      "example.tsx: individual or concept-pack install target button",
    ]);

    for (const command of [
      'shadcn add "button"',
      "shadcn add 'button'",
      'shadcn add --yes "kansho" "button"',
      "Run shadcn add kansho button",
    ]) {
      expect(
        findInvalidInstallOffers([
          { filePath: "example.tsx", source: command },
        ]),
      ).toEqual([
        "example.tsx: individual or concept-pack install target button",
      ]);
    }
  });
});

function replaceRecord(
  coverage: DocumentationCoverage,
  sourcePath: string,
  replacement: DocumentationCoverage["records"][number],
): DocumentationCoverage {
  return {
    ...coverage,
    records: coverage.records.map((record) =>
      record.sourcePath === sourcePath ? replacement : record,
    ),
  };
}
