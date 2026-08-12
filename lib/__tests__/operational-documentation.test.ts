import * as fs from "node:fs";
import * as path from "node:path";
import * as ts from "typescript";
import { describe, expect, it } from "vitest";

import {
  OPERATIONAL_DOCUMENTATION_FACTS,
  OPERATIONAL_EXAMPLE_SECTIONS,
  OPERATIONAL_EXAMPLE_OWNERS,
  OPERATIONAL_STATIC_PREVIEW_SECTIONS,
} from "@/lib/operational-documentation";

import {
  PRODUCTION_DOCUMENTATION_CONTRACT,
  getDocumentationCoverage,
  type ComponentDocumentationRecord,
} from "@/lib/documentation-contract";
import {
  INSTALLED_ASSET_OWNERS,
  SUPPORTING_SOURCE_OWNERS,
  documentationRouteForSourcePath,
} from "@/lib/documentation-manifest";

const OPERATIONAL_FAMILIES = new Set([
  "control-plane",
  "tasks",
  "board",
  "memory",
  "sandbox",
  "monitor",
  "workflow",
]);

describe("operational documentation", () => {
  it("completes every R5 field for the 71 public U8 components", () => {
    const records = getDocumentationCoverage(process.cwd(), {
      ...PRODUCTION_DOCUMENTATION_CONTRACT,
      payloadFilePaths: [],
    }).records.filter(
      (record): record is ComponentDocumentationRecord =>
        record.classification === "component" &&
        OPERATIONAL_FAMILIES.has(record.family),
    );

    expect(records).toHaveLength(71);
    expect(
      records.flatMap((record) =>
        Object.entries(record.fields)
          .filter(([, field]) => field.status === "pending")
          .map(([field]) => `${record.sourcePath}:${field}`),
      ),
    ).toEqual([]);
  });

  it("keeps all 71 reviewed facts explicit and family-counted", () => {
    const sources = Object.keys(OPERATIONAL_DOCUMENTATION_FACTS);
    expect(sources).toHaveLength(71);
    expect(Object.keys(OPERATIONAL_EXAMPLE_SECTIONS).sort()).toEqual(
      [...sources].sort(),
    );
    expect(Object.groupBy(sources, (sourcePath) => sourcePath.split("/")[1])).toMatchObject({
      "control-plane": expect.arrayContaining(new Array(21).fill(expect.any(String))),
      tasks: expect.arrayContaining(new Array(12).fill(expect.any(String))),
      board: expect.arrayContaining(new Array(7).fill(expect.any(String))),
      memory: expect.arrayContaining(new Array(12).fill(expect.any(String))),
      sandbox: expect.arrayContaining(new Array(10).fill(expect.any(String))),
      monitor: expect.arrayContaining(new Array(4).fill(expect.any(String))),
      workflow: expect.arrayContaining(new Array(5).fill(expect.any(String))),
    });

    for (const [sourcePath, documentation] of Object.entries(
      OPERATIONAL_DOCUMENTATION_FACTS,
    )) {
      expect(Object.keys(documentation), sourcePath).toEqual([
        "purpose",
        "appropriateUse",
        "example",
        "states",
        "api",
        "dependencies",
        "accessibility",
        "limitations",
      ]);
      for (const [field, evidence] of Object.entries(documentation)) {
        expect(evidence.trim(), `${sourcePath}:${field}`).not.toBe("");
        expect(evidence, `${sourcePath}:${field}`).not.toMatch(
          /shadcn\s+add|bunx\s+shadcn|npx\s+shadcn|yarn\s+dlx/i,
        );
      }
    }
  });

  it("renders every reviewed component inside its named owner section", () => {
    for (const [sourcePath, sectionTitle] of Object.entries(
      OPERATIONAL_EXAMPLE_SECTIONS,
    )) {
      const route = documentationRouteForSourcePath(sourcePath);
      const pagePath = path.join(process.cwd(), "app", route.slice(1), "page.tsx");
      const page = parseTsx(pagePath);
      const section = findSection(page, sectionTitle);
      expect(section, `${sourcePath} -> ${route}#${sectionTitle}`).toBeDefined();

      const importNames = importedNames(
        page,
        `@/${sourcePath.replace(/\.tsx?$/, "")}`,
      );
      const tags = jsxTagNames(page, section!);
      const owner = OPERATIONAL_EXAMPLE_OWNERS[
        sourcePath as keyof typeof OPERATIONAL_EXAMPLE_OWNERS
      ];
      if (owner?.kind === "page-level") {
        expect(tags, `${sourcePath} section does not expose its live trigger`).toContain(
          owner.trigger,
        );
        expect(
          [...importNames].some((name) => jsxTagNames(page, page).has(name)),
          `${sourcePath} is not rendered at page level on ${route}`,
        ).toBe(true);
        continue;
      }
      if (owner?.kind === "local") {
        expect(tags, `${sourcePath} owner section`).toContain(owner.renderer);
        const renderer = findFunction(page, owner.renderer);
        expect(renderer, `${owner.renderer} is missing on ${route}`).toBeDefined();
        expect(
          [...importNames].some((name) => jsxTagNames(page, renderer!).has(name)),
          `${owner.renderer} does not render ${sourcePath}`,
        ).toBe(true);
        continue;
      }
      if (owner?.kind === "source") {
        const rendererImports = importedNames(
          page,
          `@/${owner.rendererPath.replace(/\.tsx?$/, "")}`,
        );
        expect(
          [...rendererImports].some((name) => tags.has(name)),
          `${owner.rendererPath} is not rendered in ${route}#${sectionTitle}`,
        ).toBe(true);
        const renderer = parseTsx(path.join(process.cwd(), owner.rendererPath));
        const nestedImports = importedNames(
          renderer,
          `@/${sourcePath.replace(/\.tsx?$/, "")}`,
        );
        expect(
          [...nestedImports].some((name) => jsxTagNames(renderer, renderer).has(name)),
          `${owner.rendererPath} does not render ${sourcePath}`,
        ).toBe(true);
        continue;
      }
      expect(
        [...importNames].some((name) => tags.has(name)),
        `${sourcePath} is not rendered in ${route}#${sectionTitle}`,
      ).toBe(true);
    }
  });

  it("accounts for explicit no-op actions with visible static-preview disclosures", () => {
    const routes = new Set(
      Object.keys(OPERATIONAL_EXAMPLE_SECTIONS).map(
        documentationRouteForSourcePath,
      ),
    );
    const directSections = new Map<string, Set<string>>();
    const routesWithNoops = new Set<string>();

    for (const route of routes) {
      const page = parseTsx(
        path.join(process.cwd(), "app", route.slice(1), "page.tsx"),
      );
      const visit = (node: ts.Node) => {
        if (
          ts.isJsxAttribute(node) &&
          /^on[A-Z]/.test(node.name.getText(page)) &&
          node.initializer &&
          ts.isJsxExpression(node.initializer) &&
          node.initializer.expression &&
          isNoopArrow(node.initializer.expression)
        ) {
          routesWithNoops.add(route);
          const section = enclosingSection(node, page);
          const title = section && sectionTitle(section, page);
          if (title) {
            const titles = directSections.get(route) ?? new Set<string>();
            titles.add(title);
            directSections.set(route, titles);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(page);
    }

    for (const route of routesWithNoops) {
      const sections = OPERATIONAL_STATIC_PREVIEW_SECTIONS[
        route as keyof typeof OPERATIONAL_STATIC_PREVIEW_SECTIONS
      ];
      expect(
        sections,
        `${route} contains an explicit no-op callback without typed accountability`,
      ).toBeDefined();
      expect(sections?.length, route).toBeGreaterThan(0);
    }
    for (const [route, titles] of directSections) {
      for (const title of titles) {
        expect(
          OPERATIONAL_STATIC_PREVIEW_SECTIONS[
            route as keyof typeof OPERATIONAL_STATIC_PREVIEW_SECTIONS
          ],
          `${route}#${title}`,
        ).toContain(title);
      }
    }

    for (const [route, titles] of Object.entries(
      OPERATIONAL_STATIC_PREVIEW_SECTIONS,
    )) {
      const page = parseTsx(
        path.join(process.cwd(), "app", route.slice(1), "page.tsx"),
      );
      for (const title of titles) {
        const section = findSection(page, title);
        expect(section, `${route}#${title}`).toBeDefined();
        expect(visibleJsxText(section!, page), `${route}#${title}`).toMatch(
          /static[- ]preview/i,
        );
      }
    }
  });

  it("keeps every U8 supporting source attached to its real consuming owner", () => {
    const support = {
      "components/board/board-priority.ts": {
        owner: "components/board/kanban-card.tsx",
        specifier: "@/components/board/board-priority",
      },
      "components/memory/memory-types.ts": {
        owner: "components/memory/memory-fact-card.tsx",
        specifier: "./memory-types",
      },
      "components/tasks/task-types.ts": {
        owner: "components/tasks/task-envelope-card.tsx",
        specifier: "./task-types",
      },
      "lib/edge-key.ts": {
        owner: "components/control-plane/agent-communication-graph.tsx",
        specifier: "@/lib/edge-key",
      },
    } as const;

    for (const [supportPath, expected] of Object.entries(support)) {
      const declaration = SUPPORTING_SOURCE_OWNERS[
        supportPath as keyof typeof SUPPORTING_SOURCE_OWNERS
      ];
      expect(declaration.ownerSourcePath, supportPath).toBe(expected.owner);
      expect(declaration.reason.trim(), supportPath).not.toBe("");
      const owner = fs.readFileSync(
        path.join(process.cwd(), expected.owner),
        "utf8",
      );
      expect(owner, `${expected.owner} -> ${supportPath}`).toContain(
        `from "${expected.specifier}"`,
      );
    }

    const grid = INSTALLED_ASSET_OWNERS["public/workflow-grid.svg"];
    expect(grid.ownerSourcePath).toBe("components/workflow/workflow-canvas.tsx");
    expect(grid.reason.trim()).not.toBe("");
    expect(
      fs.readFileSync(
        path.join(process.cwd(), grid.ownerSourcePath),
        "utf8",
      ),
    ).toContain("/workflow-grid.svg");
  });

  it("ties sensitive documentation claims to exported source contracts", () => {
    const source = (sourcePath: string) =>
      fs.readFileSync(path.join(process.cwd(), sourcePath), "utf8");

    expect(source("components/control-plane/agent-memory-drawer.tsx")).toContain(
      'aria-label="Search memory"',
    );
    expect(source("components/sandbox/browser-preview.tsx")).toMatch(
      /onReload\?: \(\) => void;[\s\S]+\{onReload \? \(/,
    );
    expect(source("components/tasks/linked-resource-tray.tsx")).toContain(
      "Display-only resources render as a <span>",
    );
    expect(source("components/board/assignee-stack.tsx")).not.toContain(
      "assignee.tone",
    );
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/board/assignee-stack.tsx"]
        .limitations,
    ).toMatch(/tone is not rendered/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/control-plane/session-branch-switcher.tsx"
      ].states,
    ).toMatch(/freeform status/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/terminal.tsx"].limitations,
    ).toMatch(/not an emulator|read-only/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/run-summary-card.tsx"]
        .states,
    ).toMatch(/passed, failed, warning, and running/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/run-summary-card.tsx"]
        .states,
    ).not.toMatch(/cancelled|timed-out/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/sandbox/code-relevance-annotation.tsx"
      ].states,
    ).toMatch(
      /agent-edit, failing-test, search-match, memory-reference, lint, and review-comment/i,
    );
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/sandbox/code-relevance-annotation.tsx"
      ].api,
    ).toMatch(/path, line, optional endLine, and optional snippet/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/file-tree.tsx"].states,
    ).toMatch(/ignored/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/diff-view.tsx"].api,
    ).toMatch(/path, optional stat, and lines/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/test-result-card.tsx"]
        .api,
    ).toMatch(/failureDetail, and optional suite/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/workflow/automation-trigger-row.tsx"
      ].states,
    ).toMatch(/cron, run_finished, and run_failed/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS["components/board/kanban-board.tsx"]
        .limitations,
    ).toMatch(/not consumed by KanbanBoard/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/control-plane/agent-communication-graph.tsx"
      ].api,
    ).toMatch(/legend, status, selectedId/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/control-plane/permission-scope-map.tsx"
      ].api,
    ).not.toMatch(/defaultOpen/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/control-plane/policy-editor.tsx"
      ].api,
    ).not.toMatch(/description/i);
    expect(
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/control-plane/token-budget-meter.tsx"
      ].limitations,
    ).toMatch(/per-segment cost/i);

    for (const [sourcePath, documentation] of Object.entries(
      OPERATIONAL_DOCUMENTATION_FACTS,
    )) {
      const route = documentationRouteForSourcePath(sourcePath);
      if (!(route in OPERATIONAL_STATIC_PREVIEW_SECTIONS)) continue;
      expect(
        `${documentation.example} ${documentation.limitations}`,
        sourcePath,
      ).toMatch(/static[- ]preview|host|callback/i);
    }
  });

  it("documents MemoryDiffRollback restoration as callback-gated", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS["components/memory/memory-diff-rollback.tsx"];

    expect(`${documentation.states} ${documentation.accessibility}`).toMatch(
      /restorable.*onRestore/i,
    );
  });

  it("documents FileTree leaf interaction as callback-gated", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS["components/sandbox/file-tree.tsx"];

    expect(`${documentation.states} ${documentation.accessibility}`).toMatch(
      /file.*onSelect.*button/i,
    );
  });

  it("documents the TaskProofChecklist failed example without imaginary actions", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS["components/tasks/task-proof-checklist.tsx"];

    expect(documentation.example).not.toMatch(/actions are static previews/i);
    expect(documentation.example).toMatch(/omits.*actions|read-only/i);
  });

  it("documents WorkflowEdge automatic and absent accessible names exactly", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS["components/workflow/workflow-edge.tsx"];

    expect(documentation.accessibility).toMatch(/non-idle.*automatic.*name/i);
    expect(`${documentation.accessibility} ${documentation.limitations}`).toMatch(
      /idle.*no.*accessible name/i,
    );
    expect(documentation.accessibility).not.toMatch(/hidden.*unless ariaLabel/i);
  });

  it("does not claim SessionBranchSwitcher provides search", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/control-plane/session-branch-switcher.tsx"
      ];

    expect(`${documentation.purpose} ${documentation.example}`).not.toMatch(/search/i);
    expect(documentation.limitations).toMatch(/does not.*search|does not.*filter/i);
  });

  it("distinguishes KanbanCard activation from keyboard dragging", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS["components/board/kanban-card.tsx"];

    expect(documentation.accessibility).toMatch(/Enter.*onClick/i);
    expect(documentation.accessibility).toMatch(/Space.*drag/i);
    expect(documentation.accessibility).not.toMatch(/Enter and Space/i);
  });

  it("does not expose or document an unsupported CodeRelevanceAnnotation disclosure", () => {
    const source = fs.readFileSync(
      path.join(process.cwd(), "components/sandbox/code-relevance-annotation.tsx"),
      "utf8",
    );
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/sandbox/code-relevance-annotation.tsx"
      ];

    expect(source).not.toMatch(/defaultOpen\??:/);
    expect(`${documentation.states} ${documentation.api} ${documentation.limitations}`).not.toMatch(
      /defaultOpen|default expansion|disclosure/i,
    );
  });

  it("keeps named personal handles out of U8 owner fixtures", () => {
    const routes = new Set(
      Object.keys(OPERATIONAL_EXAMPLE_SECTIONS).map(documentationRouteForSourcePath),
    );

    for (const route of routes) {
      const source = fs.readFileSync(
        path.join(process.cwd(), "app", route.slice(1), "page.tsx"),
        "utf8",
      );
      expect(source, route).not.toMatch(/@thomas\b/i);
    }
  });

  it("catalogues every intended runtime export from the 71 U8 sources", () => {
    const catalogue = catalogueExports(process.cwd());
    const missing = Object.keys(OPERATIONAL_DOCUMENTATION_FACTS).flatMap(
      (sourcePath) => {
        const documented = catalogue.get(sourcePath) ?? new Set<string>();
        return runtimeExportNames(
          parseTsx(path.join(process.cwd(), sourcePath)),
        )
          .filter((name) => !documented.has(name))
          .map((name) => `${sourcePath}#${name}`);
      },
    );

    expect(missing).toEqual([]);
  });

  it("labels the callback-less irreversible MemoryFactCard example as controls hidden", () => {
    const page = fs.readFileSync(
      path.join(process.cwd(), "app/components/memory-fact-card/page.tsx"),
      "utf8",
    );
    const source = fs.readFileSync(
      path.join(process.cwd(), "components/memory/memory-fact-card.tsx"),
      "utf8",
    );

    expect(page).toContain('title="Irreversible (controls hidden)"');
    expect(page).not.toContain('title="Irreversible (controls disabled)"');
    expect(source).toContain("{(onRollback || onDelete) && (");
  });

  it("documents ReplayFork compare availability for both supported states", () => {
    const documentation =
      OPERATIONAL_DOCUMENTATION_FACTS[
        "components/tasks/replay-fork-checkpoint-control.tsx"
      ];
    const source = fs.readFileSync(
      path.join(
        process.cwd(),
        "components/tasks/replay-fork-checkpoint-control.tsx",
      ),
      "utf8",
    );

    expect(documentation.states).toMatch(/compare.*forked.*branch-accepted/i);
    expect(documentation.states).not.toMatch(/only for forked branches/i);
    expect(source).toContain(
      '(state === "forked" || state === "branch-accepted")',
    );
  });

  it("names every exported component prop in its component-specific API evidence", () => {
    for (const [sourcePath, documentation] of Object.entries(
      OPERATIONAL_DOCUMENTATION_FACTS,
    )) {
      const sourceFile = parseTsx(path.join(process.cwd(), sourcePath));
      const exportedProps = sourceFile.statements.flatMap((statement) => {
        if (
          !ts.isInterfaceDeclaration(statement) ||
          !statement.name.text.endsWith("Props") ||
          !statement.modifiers?.some(
            (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
          )
        ) {
          return [];
        }
        return statement.members.flatMap((member) =>
          ts.isPropertySignature(member) && member.name
            ? [member.name.getText(sourceFile).replace(/["']/g, "")]
            : [],
        );
      });

      const apiTokens = new Set(
        documentation.api
          .match(/[A-Za-z_$][A-Za-z0-9_$]*/g)
          ?.map((token) => token.toLowerCase()) ?? [],
      );
      for (const prop of exportedProps) {
        expect(apiTokens, `${sourcePath}#${prop}`).toContain(prop.toLowerCase());
      }
    }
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

function catalogueExports(root: string) {
  const rows = new Map<string, Set<string>>();
  let family: string | undefined;
  for (const line of fs
    .readFileSync(path.join(root, "COMPONENTS.md"), "utf8")
    .split("\n")) {
    const heading = line.match(/^## components\/([^/]+)\/$/);
    if (heading) {
      family = heading[1];
      continue;
    }
    if (!family) continue;
    const row = line.match(/^\| `([^`]+)` \| ([^|]+) \|/);
    if (!row) continue;
    rows.set(
      `components/${family}/${row[1]}`,
      new Set([...row[2].matchAll(/`([^`]+)`/g)].map((match) => match[1])),
    );
  }
  return rows;
}

function runtimeExportNames(file: ts.SourceFile) {
  const names: string[] = [];
  const isExported = (node: ts.Node) =>
    ts.canHaveModifiers(node) &&
    ts.getModifiers(node)?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
    );
  for (const statement of file.statements) {
    if (!isExported(statement)) continue;
    if (
      (ts.isFunctionDeclaration(statement) ||
        ts.isClassDeclaration(statement) ||
        ts.isEnumDeclaration(statement)) &&
      statement.name
    ) {
      names.push(statement.name.text);
      continue;
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.push(declaration.name.text);
      }
    }
  }
  return names;
}

function findSection(file: ts.SourceFile, title: string): ts.JsxElement | undefined {
  let found: ts.JsxElement | undefined;
  function visit(node: ts.Node) {
    if (found) return;
    if (
      ts.isJsxElement(node) &&
      node.openingElement.tagName.getText(file) === "Section"
    ) {
      const titleAttribute = node.openingElement.attributes.properties.find(
        (attribute): attribute is ts.JsxAttribute =>
          ts.isJsxAttribute(attribute) && attribute.name.getText(file) === "title",
      );
      if (
        titleAttribute?.initializer &&
        ts.isStringLiteral(titleAttribute.initializer) &&
        titleAttribute.initializer.text === title
      ) {
        found = node;
        return;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return found;
}

function importedNames(file: ts.SourceFile, moduleSpecifier: string): Set<string> {
  const names = new Set<string>();
  for (const statement of file.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      !ts.isStringLiteral(statement.moduleSpecifier) ||
      statement.moduleSpecifier.text !== moduleSpecifier
    ) {
      continue;
    }
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const binding of bindings.elements) names.add(binding.name.text);
  }
  return names;
}

function jsxTagNames(file: ts.SourceFile, root: ts.Node): Set<string> {
  const names = new Set<string>();
  function visit(node: ts.Node) {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      names.add(node.tagName.getText(file));
    }
    ts.forEachChild(node, visit);
  }
  visit(root);
  return names;
}

function findFunction(
  file: ts.SourceFile,
  name: string,
): ts.FunctionDeclaration | ts.VariableDeclaration | undefined {
  let found: ts.FunctionDeclaration | ts.VariableDeclaration | undefined;
  function visit(node: ts.Node) {
    if (found) return;
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) {
      found = node;
      return;
    }
    if (ts.isVariableDeclaration(node) && node.name.getText(file) === name) {
      found = node;
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return found;
}

function isNoopArrow(node: ts.Expression) {
  return (
    ts.isArrowFunction(node) &&
    ((ts.isIdentifier(node.body) && node.body.text === "undefined") ||
      (ts.isBlock(node.body) && node.body.statements.length === 0))
  );
}

function enclosingSection(node: ts.Node, file: ts.SourceFile) {
  let current: ts.Node | undefined = node.parent;
  while (current) {
    if (
      ts.isJsxElement(current) &&
      current.openingElement.tagName.getText(file) === "Section"
    ) {
      return current;
    }
    current = current.parent;
  }
  return undefined;
}

function sectionTitle(section: ts.JsxElement, file: ts.SourceFile) {
  const title = section.openingElement.attributes.properties.find(
    (property): property is ts.JsxAttribute =>
      ts.isJsxAttribute(property) && property.name.getText(file) === "title",
  );
  return title?.initializer && ts.isStringLiteral(title.initializer)
    ? title.initializer.text
    : undefined;
}

function visibleJsxText(root: ts.Node, file: ts.SourceFile) {
  const values: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isJsxText(node)) values.push(node.text);
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(file) === "hint" &&
      node.initializer &&
      ts.isStringLiteral(node.initializer)
    ) {
      values.push(node.initializer.text);
    }
    if (
      ts.isStringLiteral(node) &&
      node.parent &&
      ts.isJsxExpression(node.parent)
    ) {
      values.push(node.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(root);
  return values.join(" ");
}
