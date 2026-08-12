import * as fs from "node:fs";
import * as path from "node:path";
import * as ts from "typescript";
import { describe, expect, it } from "vitest";

import {
  FOUNDATION_DOCUMENTATION_FACTS,
  FOUNDATION_EXAMPLE_SECTIONS,
} from "@/lib/foundation-documentation";
import {
  PRODUCTION_DOCUMENTATION_CONTRACT,
  REQUIRED_DOCUMENTATION_FIELDS,
  getDocumentationCoverage,
} from "@/lib/documentation-contract";
import { documentationRouteForSourcePath } from "@/lib/documentation-manifest";

describe("foundation documentation facts", () => {
  const readSource = (sourcePath: string) =>
    fs.readFileSync(path.join(process.cwd(), sourcePath), "utf8");

  it("matches source literals for the reviewed primitive contracts", () => {
    const buttonSource = readSource("components/ui/button.tsx");
    for (const literal of [
      "primary:",
      "secondary:",
      "ghost:",
      "destructive:",
      'xs: "',
      'sm: "',
      'md: "',
      'lg: "',
    ]) {
      expect(buttonSource, literal).toContain(literal);
    }
    const button = FOUNDATION_DOCUMENTATION_FACTS["components/ui/button.tsx"];
    expect(button.states).toContain("destructive");
    expect(button.states).toContain("xs");
    expect(button.states).not.toContain("outline");
    expect(button.states).not.toContain("danger");

    const iconButton =
      FOUNDATION_DOCUMENTATION_FACTS["components/ui/icon-button.tsx"];
    expect(readSource("components/ui/icon-button.tsx")).not.toMatch(
      /(?:size|variant)\?:/,
    );
    expect(iconButton.api).not.toMatch(/\b(?:size|variant)\b/);

    for (const sourcePath of [
      "components/ui/input.tsx",
      "components/ui/textarea.tsx",
    ] as const) {
      expect(readSource(sourcePath)).not.toContain("status?:");
      expect(FOUNDATION_DOCUMENTATION_FACTS[sourcePath].api).not.toContain(
        "status",
      );
    }

    for (const sourcePath of [
      "components/ui/checkbox.tsx",
      "components/ui/radio.tsx",
    ] as const) {
      expect(readSource(sourcePath)).toContain(
        'status?: "default" | "error"',
      );
      expect(FOUNDATION_DOCUMENTATION_FACTS[sourcePath].states).not.toMatch(
        /success|warning/,
      );
    }

    expect(
      FOUNDATION_DOCUMENTATION_FACTS["components/ui/tag.tsx"].states,
    ).not.toContain("info");
    expect(readSource("components/ui/tag.tsx")).not.toMatch(/\binfo:/);
    expect(
      FOUNDATION_DOCUMENTATION_FACTS["components/inputs/token-input.tsx"]
        .states,
    ).not.toContain("disabled");
    expect(readSource("components/inputs/token-input.tsx")).not.toContain(
      "disabled?:",
    );
    expect(
      FOUNDATION_DOCUMENTATION_FACTS["components/shell/theme-toggle.tsx"]
        .limitations,
    ).not.toContain("provider");
    expect(readSource("components/shell/theme-toggle.tsx")).toContain(
      "useSyncExternalStore",
    );
    expect(readSource("components/shell/theme-toggle.tsx")).not.toContain(
      "createContext",
    );

    const choiceCard =
      FOUNDATION_DOCUMENTATION_FACTS["components/ui/choice-card.tsx"];
    expect(readSource("components/ui/choice-card.tsx")).toContain(
      "React.HTMLAttributes<HTMLDivElement>",
    );
    expect(choiceCard.api).toContain("native div props");
    expect(choiceCard.api).not.toContain("fieldset props");

    const searchInput =
      FOUNDATION_DOCUMENTATION_FACTS["components/inputs/search-input.tsx"];
    expect(readSource("components/inputs/search-input.tsx")).toContain(
      'type = "text"',
    );
    expect(readSource("components/inputs/search-input.tsx")).toContain(
      'label="Loading results"',
    );
    expect(searchInput.accessibility).toContain("text input by default");
    expect(searchInput.accessibility).toContain("Loading results");

    expect(
      FOUNDATION_DOCUMENTATION_FACTS["components/ui/time.tsx"].example,
    ).not.toContain("future");
    expect(
      FOUNDATION_DOCUMENTATION_FACTS["components/shell/theme-toggle.tsx"]
        .example,
    ).not.toContain("provider");

    const multiSelect =
      FOUNDATION_DOCUMENTATION_FACTS["components/inputs/multi-select.tsx"];
    const multiSelectPage = readSource("app/components/multi-select/page.tsx");
    expect(multiSelectPage).not.toContain("maxVisibleTokens");
    expect(multiSelect.states).not.toContain("inline chips");

    const logTablePage = readSource("app/components/log-table/page.tsx");
    expect(logTablePage).not.toContain("icon and text twin");

    const alert = FOUNDATION_DOCUMENTATION_FACTS["components/ui/alert.tsx"];
    const alertSource = readSource("components/ui/alert.tsx");
    expect(alert.states).toContain("accent");
    expect(alert.states).not.toContain("info");
    expect(alert.accessibility).toMatch(
      /warning and danger[^.]*alert semantics/i,
    );
    expect(alertSource).toContain(
      'tone === "danger" || tone === "warning" ? "alert" : "status"',
    );
  });

  it("points every fact to a real section on its canonical owner page", () => {
    expect(Object.keys(FOUNDATION_EXAMPLE_SECTIONS).sort()).toEqual(
      Object.keys(FOUNDATION_DOCUMENTATION_FACTS).sort(),
    );

    for (const [sourcePath, sectionTitle] of Object.entries(
      FOUNDATION_EXAMPLE_SECTIONS,
    )) {
      expect(sectionTitle.trim(), sourcePath).not.toBe("");
      const route = documentationRouteForSourcePath(sourcePath);
      const page = fs.readFileSync(
        path.join(process.cwd(), "app", route.slice(1), "page.tsx"),
        "utf8",
      );
      const escapedTitle = sectionTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      expect(page, `${sourcePath} -> ${route}#${sectionTitle}`).toMatch(
        new RegExp(`<Section\\s+title=["']${escapedTitle}["']`),
      );
    }
  });

  it("renders each component directly or through an explicit live example owner", () => {
    const indirectRenderers = {
      "components/ui/disclosure.tsx": "components/agent/thinking-process.tsx",
      "components/ui/inline-confirm-button.tsx":
        "components/agent/permission-history-row.tsx",
      "components/ui/interactive-container.tsx":
        "components/surfaces/session-row.tsx",
      "components/ui/scope-chip.tsx":
        "components/control-plane/scope-escalation-request.tsx",
      "components/surfaces/mini-chart.tsx":
        "components/surfaces/metric-card.tsx",
    } as const satisfies Partial<
      Record<keyof typeof FOUNDATION_DOCUMENTATION_FACTS, string>
    >;
    const directAliases = {
      "components/inputs/field.tsx": "components/ui/field.tsx",
    } as const satisfies Partial<
      Record<keyof typeof FOUNDATION_DOCUMENTATION_FACTS, string>
    >;
    const pageLevelExamples = {
      "components/surfaces/modal.tsx":
        "The Sizes section owns the buttons that open the sibling portal-backed Modal examples.",
      "components/shell/command-palette.tsx":
        "The Launcher section owns the button that opens the sibling portal-backed CommandPalette example.",
    } as const satisfies Partial<
      Record<keyof typeof FOUNDATION_DOCUMENTATION_FACTS, string>
    >;

    for (const [sourcePath, sectionTitle] of Object.entries(
      FOUNDATION_EXAMPLE_SECTIONS,
    )) {
      const route = documentationRouteForSourcePath(sourcePath);
      const pagePath = path.join(
        process.cwd(),
        "app",
        route.slice(1),
        "page.tsx",
      );
      const page = parseTsx(pagePath);
      const section = findSection(page, sectionTitle);
      expect(section, `${sourcePath} -> ${route}#${sectionTitle}`).toBeDefined();

      const sourceKey = sourcePath as keyof typeof FOUNDATION_DOCUMENTATION_FACTS;
      const rendererPath = indirectRenderers[
        sourceKey as keyof typeof indirectRenderers
      ];
      const exampleModulePath =
        rendererPath ??
        directAliases[sourceKey as keyof typeof directAliases] ??
        sourcePath;
      const pageImports = importedNames(
        page,
        `@/${exampleModulePath.replace(/\.tsx?$/, "")}`,
      );
      const sectionTags = jsxTagNames(
        page,
        pageLevelExamples[sourceKey as keyof typeof pageLevelExamples]
          ? page
          : section!,
      );
      expect(
        [...pageImports].some((name) => sectionTags.has(name)),
        `${sourcePath} is not rendered in ${route}#${sectionTitle}`,
      ).toBe(true);

      if (rendererPath) {
        const renderer = parseTsx(path.join(process.cwd(), rendererPath));
        const sourceImports = new Set([
          ...importedNames(
            renderer,
            `@/${sourcePath.replace(/\.tsx?$/, "")}`,
          ),
          ...importedNames(
            renderer,
            moduleSpecifierBetween(rendererPath, sourcePath),
          ),
        ]);
        const rendererTags = jsxTagNames(renderer, renderer);
        expect(
          [...sourceImports].some((name) => rendererTags.has(name)),
          `${rendererPath} does not render ${sourcePath}`,
        ).toBe(true);
      } else if (directAliases[sourceKey as keyof typeof directAliases]) {
        const aliasPath = directAliases[
          sourceKey as keyof typeof directAliases
        ];
        expect(moduleReferences(parseTsx(path.join(process.cwd(), aliasPath)))).toContain(
          `@/${sourcePath.replace(/\.tsx?$/, "")}`,
        );
      }
    }
  });

  it("makes full-pack evidence specific to the component and owner route", () => {
    const components = getDocumentationCoverage(process.cwd(), {
      ...PRODUCTION_DOCUMENTATION_CONTRACT,
      payloadFilePaths: [],
    }).records.filter(
      (record) =>
        record.classification === "component" &&
        record.sourcePath in FOUNDATION_DOCUMENTATION_FACTS,
    );
    expect(components).toHaveLength(66);

    for (const component of components) {
      if (component.classification !== "component") continue;
      const fullPack = component.fields.fullPack;
      expect(fullPack.status, component.sourcePath).toBe("complete");
      expect(fullPack.evidence, component.sourcePath).toContain(
        component.sourcePath,
      );
      expect(fullPack.evidence, component.sourcePath).toContain(
        component.destination.route,
      );
      expect(Object.keys(component.fields)).toHaveLength(
        REQUIRED_DOCUMENTATION_FIELDS.length,
      );
    }
  });

  it("owns Button on the page that renders its representative example", () => {
    expect(documentationRouteForSourcePath("components/ui/button.tsx")).toBe(
      "/components/atoms",
    );
  });

  it("labels the Input and Textarea examples without stealing page focus", () => {
    const pagePath = path.join(
      process.cwd(),
      "app/components/atoms/page.tsx",
    );
    const page = parseTsx(pagePath);
    const section = findSection(page, "Input & textarea");
    expect(section).toBeDefined();

    const examples: Array<ts.JsxOpeningElement | ts.JsxSelfClosingElement> = [];
    const visit = (node: ts.Node) => {
      if (
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        ["Input", "Textarea"].includes(node.tagName.getText(page))
      ) {
        examples.push(node);
      }
      ts.forEachChild(node, visit);
    };
    visit(section!);

    expect(examples).toHaveLength(4);
    for (const example of examples) {
      const attributes = example.attributes.properties;
      expect(
        attributes.some(
          (attribute) =>
            ts.isJsxAttribute(attribute) &&
            attribute.name.getText(page) === "aria-label" &&
            attribute.initializer &&
            ts.isStringLiteral(attribute.initializer) &&
            attribute.initializer.text.trim() !== "",
        ),
      ).toBe(true);
      expect(
        attributes.some(
          (attribute) =>
            ts.isJsxAttribute(attribute) &&
            attribute.name.getText(page) === "autoFocus",
        ),
      ).toBe(false);
    }
  });

  it("renders AppShellContent in the representative AppShell example", () => {
    const page = fs.readFileSync(
      path.join(process.cwd(), "app/components/app-shell/page.tsx"),
      "utf8",
    );
    expect(page).toContain("AppShellContent");
    expect(page).toContain("<AppShellContent");
  });

  it("documents LogTable's actual compact default", () => {
    const page = fs.readFileSync(
      path.join(process.cwd(), "app/components/log-table/page.tsx"),
      "utf8",
    );
    expect(page).toMatch(/prop: "density"[\s\S]*default: "'compact'"/);
  });
});

function parseTsx(filePath: string) {
  return ts.createSourceFile(
    filePath,
    fs.readFileSync(filePath, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
}

function findSection(file: ts.SourceFile, title: string) {
  let match: ts.JsxElement | undefined;
  const visit = (node: ts.Node) => {
    if (match) return;
    if (
      ts.isJsxElement(node) &&
      node.openingElement.tagName.getText(file) === "Section"
    ) {
      const titleAttribute = node.openingElement.attributes.properties.find(
        (property): property is ts.JsxAttribute =>
          ts.isJsxAttribute(property) && property.name.getText(file) === "title",
      );
      if (
        titleAttribute?.initializer &&
        ts.isStringLiteral(titleAttribute.initializer) &&
        titleAttribute.initializer.text === title
      ) {
        match = node;
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return match;
}

function importedNames(file: ts.SourceFile, moduleSpecifier: string) {
  const names = new Set<string>();
  for (const statement of file.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      !ts.isStringLiteral(statement.moduleSpecifier) ||
      statement.moduleSpecifier.text !== moduleSpecifier
    ) {
      continue;
    }
    const clause = statement.importClause;
    if (clause?.name) names.add(clause.name.text);
    if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      for (const element of clause.namedBindings.elements) {
        names.add(element.name.text);
      }
    } else if (
      clause?.namedBindings &&
      ts.isNamespaceImport(clause.namedBindings)
    ) {
      names.add(clause.namedBindings.name.text);
    }
  }
  return names;
}

function jsxTagNames(file: ts.SourceFile, root: ts.Node) {
  const names = new Set<string>();
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      names.add(node.tagName.getText(file).split(".")[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(root);
  return names;
}

function moduleSpecifierBetween(fromPath: string, toPath: string) {
  let relative = path
    .relative(path.dirname(fromPath), toPath)
    .replace(/\.tsx?$/, "")
    .replaceAll(path.sep, "/");
  if (!relative.startsWith(".")) relative = `./${relative}`;
  return relative;
}

function moduleReferences(file: ts.SourceFile) {
  return file.statements.flatMap((statement) => {
    if (
      (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      return [statement.moduleSpecifier.text];
    }
    return [];
  });
}
