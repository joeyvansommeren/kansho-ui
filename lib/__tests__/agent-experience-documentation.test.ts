import * as fs from "node:fs";
import * as path from "node:path";
import * as ts from "typescript";
import { describe, expect, it } from "vitest";

import {
  AGENT_EXPERIENCE_DOCUMENTATION_FACTS,
  AGENT_EXPERIENCE_EXAMPLE_SECTIONS,
  AGENT_EXPERIENCE_STATIC_PREVIEW_SECTIONS,
} from "@/lib/agent-experience-documentation";

import {
  PRODUCTION_DOCUMENTATION_CONTRACT,
  REQUIRED_DOCUMENTATION_FIELDS,
  getDocumentationCoverage,
  type ComponentDocumentationRecord,
} from "@/lib/documentation-contract";
import {
  SUPPORTING_SOURCE_OWNERS,
  documentationRouteForSourcePath,
} from "@/lib/documentation-manifest";

const AGENT_EXPERIENCE_FAMILIES = new Set([
  "agent",
  "agent-setup",
  "workspace",
  "action-modals",
]);

describe("agent-experience documentation", () => {
  it("completes every R5 field for the 77 public U7 components", () => {
    const records = getDocumentationCoverage(process.cwd(), {
      ...PRODUCTION_DOCUMENTATION_CONTRACT,
      payloadFilePaths: [],
    }).records.filter(
      (record): record is ComponentDocumentationRecord =>
        record.classification === "component" &&
        AGENT_EXPERIENCE_FAMILIES.has(record.family),
    );

    expect(records).toHaveLength(77);
    expect(
      records.flatMap((record) =>
        Object.entries(record.fields)
          .filter(([, field]) => field.status === "pending")
          .map(([field]) => `${record.sourcePath}:${field}`),
      ),
    ).toEqual([]);
  });

  it("keeps the reviewed family inventory and every fact field explicit", () => {
    const sources = Object.keys(AGENT_EXPERIENCE_DOCUMENTATION_FACTS);
    expect(sources).toHaveLength(77);
    expect(Object.keys(AGENT_EXPERIENCE_EXAMPLE_SECTIONS).sort()).toEqual(
      [...sources].sort(),
    );
    expect(
      Object.groupBy(sources, (sourcePath) => sourcePath.split("/")[1]),
    ).toMatchObject({
      agent: expect.arrayContaining(new Array(41).fill(expect.any(String))),
      "agent-setup": expect.arrayContaining(
        new Array(14).fill(expect.any(String)),
      ),
      workspace: expect.arrayContaining(new Array(14).fill(expect.any(String))),
      "action-modals": expect.arrayContaining(
        new Array(8).fill(expect.any(String)),
      ),
    });

    for (const [sourcePath, fact] of Object.entries(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS,
    )) {
      expect(Object.keys(fact), sourcePath).toEqual([
        "purpose",
        "appropriateUse",
        "example",
        "states",
        "api",
        "dependencies",
        "accessibility",
        "limitations",
      ]);
      for (const [field, evidence] of Object.entries(fact)) {
        expect(evidence.trim(), `${sourcePath}:${field}`).not.toBe("");
        expect(evidence, `${sourcePath}:${field}`).not.toMatch(
          /shadcn\s+add|bunx\s+shadcn|npx\s+shadcn|yarn\s+dlx/i,
        );
      }
    }
  });

  it("points every fact to a named example on its canonical owner page", () => {
    for (const [sourcePath, sectionTitle] of Object.entries(
      AGENT_EXPERIENCE_EXAMPLE_SECTIONS,
    )) {
      expect(sectionTitle.trim(), sourcePath).not.toBe("");
      const route = documentationRouteForSourcePath(sourcePath);
      const pagePath = path.join(
        process.cwd(),
        "app",
        route.slice(1),
        "page.tsx",
      );
      const page = fs.readFileSync(pagePath, "utf8");

      if (route === "/components/action-modals") {
        expect(page, `${sourcePath} -> ${route}#${sectionTitle}`).toContain(
          `title: "${sectionTitle}"`,
        );
      } else {
        const escapedTitle = sectionTitle.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&",
        );
        expect(page, `${sourcePath} -> ${route}#${sectionTitle}`).toMatch(
          new RegExp(`<Section\\s+title=["']${escapedTitle}["']`),
        );
      }
    }
  });

  it("renders each reviewed component directly or through an explicit live owner", () => {
    const indirectRenderers = {
      "components/agent/approval-actions.tsx":
        "components/agent/permission-request.tsx",
      "components/agent/approval-card-base.tsx":
        "components/agent/permission-request.tsx",
      "components/agent/status-glyph.tsx":
        "components/agent/thinking-process.tsx",
      "components/agent/status-dot.tsx":
        "components/monitor/status-legend.tsx",
      "components/agent/url-favicon.tsx":
        "components/agent/conversation-rich.tsx",
      "components/workspace/runtime-section.tsx":
        "components/workspace/runtime-process-list.tsx",
      "components/action-modals/action-modal.tsx":
        "components/action-modals/knowledge-attach-modal.tsx",
      "components/action-modals/document-glyph.tsx":
        "components/action-modals/knowledge-attach-modal.tsx",
      "components/action-modals/file-icon.tsx":
        "components/action-modals/upload-documents-modal.tsx",
      "components/action-modals/tabs-bar.tsx":
        "components/action-modals/knowledge-attach-modal.tsx",
    } as const satisfies Partial<
      Record<keyof typeof AGENT_EXPERIENCE_DOCUMENTATION_FACTS, string>
    >;
    const localRenderers = {
      "components/agent/question-options-card.tsx": "SingleWithReadout",
      "components/agent/software-connect-card.tsx": "InteractiveDemo",
      "components/workspace/runtime-terminal-panel.tsx": "StopDemo",
    } as const satisfies Partial<
      Record<keyof typeof AGENT_EXPERIENCE_DOCUMENTATION_FACTS, string>
    >;

    for (const [sourcePath, sectionTitle] of Object.entries(
      AGENT_EXPERIENCE_EXAMPLE_SECTIONS,
    )) {
      const sourceKey =
        sourcePath as keyof typeof AGENT_EXPERIENCE_DOCUMENTATION_FACTS;
      const route = documentationRouteForSourcePath(sourcePath);
      const pagePath = path.join(
        process.cwd(),
        "app",
        route.slice(1),
        "page.tsx",
      );
      const page = parseTsx(pagePath);
      const section =
        route === "/components/action-modals"
          ? page
          : findSection(page, sectionTitle);
      expect(section, `${sourcePath} -> ${route}#${sectionTitle}`).toBeDefined();

      const rendererPath =
        indirectRenderers[sourceKey as keyof typeof indirectRenderers];
      const localRenderer =
        localRenderers[sourceKey as keyof typeof localRenderers];
      const examplePath = rendererPath ?? sourcePath;
      const pageImports = importedNames(
        page,
        `@/${examplePath.replace(/\.tsx?$/, "")}`,
      );
      const exampleTags = jsxTagNames(page, section!);
      if (localRenderer) {
        expect(exampleTags, `${sourcePath} -> ${route}#${sectionTitle}`).toContain(
          localRenderer,
        );
        const renderer = findFunction(page, localRenderer);
        expect(renderer, `${localRenderer} is missing from ${route}`).toBeDefined();
        expect(
          [...pageImports].some((name) => jsxTagNames(page, renderer!).has(name)),
          `${localRenderer} does not render ${sourcePath}`,
        ).toBe(true);
      } else {
        expect(
          [...pageImports].some((name) => exampleTags.has(name)),
          `${sourcePath} is not rendered in ${route}#${sectionTitle}`,
        ).toBe(true);
      }

      if (!rendererPath) continue;
      const renderer = parseTsx(path.join(process.cwd(), rendererPath));
      const sourceImports = new Set([
        ...importedNames(renderer, `@/${sourcePath.replace(/\.tsx?$/, "")}`),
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
    }
  });

  it("matches sensitive source contracts instead of inferring behavior from names", () => {
    const readSource = (sourcePath: string) =>
      fs.readFileSync(path.join(process.cwd(), sourcePath), "utf8");

    expect(readSource("components/agent/compose-box.tsx")).toContain(
      'export type ComposeState = "idle" | "typing" | "submitting" | "streaming" | "disabled"',
    );
    const runControlSource = readSource("components/agent/run-control-bar.tsx");
    for (const state of [
      '"idle"',
      '"running"',
      '"paused"',
      '"needs_input"',
      '"failed"',
      '"complete"',
    ]) {
      expect(runControlSource).toContain(state);
    }
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent/run-control-bar.tsx"
      ].states,
    ).toContain("needs_input");
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent-setup/role-instruction-editor.tsx"
      ].limitations,
    ).toContain("does not edit");
    expect(
      readSource("components/agent-setup/role-instruction-editor.tsx"),
    ).not.toContain("onChange");
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/action-modals/upload-documents-modal.tsx"
      ].limitations,
    ).toContain("does not upload files");
    expect(readSource("components/action-modals/upload-documents-modal.tsx")).not.toMatch(
      /progress\??:/,
    );

    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent/message-bubble.tsx"
      ].accessibility,
    ).toMatch(/sending.+polite.+streaming.+not announced/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent-setup/agent-health-row.tsx"
      ].accessibility,
    ).toMatch(/context.+progressbar.+error.+text/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/workspace/session-search.tsx"
      ].states,
    ).toMatch(/fixing size to md/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/workspace/runtime-section.tsx"
      ].api,
    ).toMatch(/title, count, children/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/workspace/session-status-glyph.tsx"
      ].states,
    ).toMatch(/pinned replaces the lifecycle/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent/streaming-indicator.tsx"
      ].accessibility,
    ).toMatch(/wrapper.+no.+accessible name.+glyph/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent-setup/agent-team-builder.tsx"
      ].accessibility,
    ).toMatch(/kind.+role.+lead.+responsibilit/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/agent-setup/agent-team-builder.tsx"
      ].accessibility,
    ).not.toMatch(/status.+colour/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/workspace/session-status-glyph.tsx"
      ].example,
    ).toMatch(/pinned.+replaces.+lifecycle/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/action-modals/cloud-empty-state-modal.tsx"
      ].example,
    ).toMatch(/fixed source tab.+static/i);
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/action-modals/file-icon.tsx"
      ].example,
    ).toMatch(/upload.+md.+update project.+sm/i);

    const recentSessionPage = parseTsx(
      path.join(process.cwd(), "app/components/recent-session-row/page.tsx"),
    );
    const dragHandle = findSection(recentSessionPage, "Drag handle");
    expect(dragHandle).toBeDefined();
    expect(visibleJsxText(dragHandle!, recentSessionPage)).toMatch(
      /static preview.+visual affordance.+host.+drag.+reorder/i,
    );
    expect(
      AGENT_EXPERIENCE_DOCUMENTATION_FACTS[
        "components/workspace/recent-session-row.tsx"
      ].example,
    ).toMatch(/drag handle.+static preview/i);
  });

  it("keeps host-owned controls wired in canonical U7 examples or source-gated", () => {
    const readSource = (sourcePath: string) =>
      fs.readFileSync(path.join(process.cwd(), sourcePath), "utf8");

    const composeSource = readSource("components/agent/compose-box.tsx");
    expect(composeSource).toMatch(/const canSubmit =[\s\S]+onSubmit[\s\S]+;/);
    expect(composeSource).toMatch(/\{onStop\s*&&\s*\(/);

    const overviewSource = readSource("components/workspace/session-overview.tsx");
    expect(overviewSource).toMatch(/\{onNewSession\s*&&\s*\([\s\S]+<NewSessionButton/);
    expect(overviewSource).toMatch(/primary=\{\s*onNewSession\s*\?/);

    const liveSections = [
      ["app/components/compose-box/page.tsx", "Typing — with content", "ComposeBox", "onSubmit"],
      ["app/components/compose-box/page.tsx", "Streaming — Stop replaces Send", "ComposeBox", "onStop"],
      ["app/components/session-overview/page.tsx", "Launcher", "SessionOverview", "onNewSession"],
      ["app/components/session-overview/page.tsx", "No results", "SessionOverview", "onNewSession"],
      ["app/components/plan-todo/page.tsx", "Active plan", "PlanTodo", "onToggle"],
    ] as const;
    for (const [pagePath, title, tagName, propName] of liveSections) {
      const page = parseTsx(path.join(process.cwd(), pagePath));
      const section = findSection(page, title);
      expect(section, `${pagePath}#${title}`).toBeDefined();
      const specimens = jsxSelfClosingElements(page, section!).filter(
        (node) => node.tagName.getText(page) === tagName,
      );
      expect(specimens, `${pagePath}#${title}:${tagName}`).toHaveLength(1);
      expect(
        jsxAttributeNames(specimens[0], page),
        `${pagePath}#${title}:${tagName}.${propName}`,
      ).toContain(propName);
    }

    const newSessionPage = parseTsx(
      path.join(process.cwd(), "app/components/new-session-button/page.tsx"),
    );
    const variants = findSection(newSessionPage, "Variants");
    const buttons = jsxSelfClosingElements(newSessionPage, variants!).filter(
      (node) => node.tagName.getText(newSessionPage) === "NewSessionButton",
    );
    expect(buttons).toHaveLength(4);
    for (const button of buttons) {
      const attributes = jsxAttributeNames(button, newSessionPage);
      if (!attributes.includes("disabled")) {
        expect(attributes, button.getText(newSessionPage)).toContain("onClick");
      }
    }
  });

  it("documents RuntimeTerminalPanel actions as callback-gated", () => {
    const source = fs.readFileSync(
      path.join(
        process.cwd(),
        "components/workspace/runtime-terminal-panel.tsx",
      ),
      "utf8",
    );
    const page = fs.readFileSync(
      path.join(
        process.cwd(),
        "app/components/runtime-terminal-panel/page.tsx",
      ),
      "utf8",
    );

    expect(source).toMatch(
      /running[\s\S]+selects[\s\S]+Stop[\s\S]+onStop[\s\S]+supplied[\s\S]+Retry[\s\S]+onRetry[\s\S]+supplied/i,
    );
    expect(page).toMatch(
      /prop:\s*["']running["'][\s\S]+matching callback.+Stop.+Retry/i,
    );
  });

  it("owns setup-states where every exported vocabulary is visibly demonstrated", () => {
    const owner =
      SUPPORTING_SOURCE_OWNERS["components/agent-setup/setup-states.ts"];
    const route = documentationRouteForSourcePath(owner.ownerSourcePath);
    const page = fs.readFileSync(
      path.join(process.cwd(), "app", route.slice(1), "page.tsx"),
      "utf8",
    );

    expect(route).toBe("/components/agent-card-detail");
    expect(page).toMatch(/<Section\s+title=["']Shared setup state vocabulary["']/);
    for (const exportedName of [
      "CONNECTION_META",
      "LIFECYCLE_META",
      "HANDOFF_META",
      "PERMISSION_TONE_CLASS",
    ]) {
      expect(page, exportedName).toMatch(
        new RegExp(`\\b${exportedName}\\b[\\s\\S]+\\b${exportedName}\\b`),
      );
      expect(owner.reason).toContain(exportedName);
    }
  });

  it("distinguishes live outcomes from static-preview controls", () => {
    const facts = AGENT_EXPERIENCE_DOCUMENTATION_FACTS;
    expect(
      facts["components/agent/human-approval-card.tsx"].example,
    ).toMatch(/live|visible outcome/i);
    expect(
      facts["components/agent/human-approval-card.tsx"].example,
    ).not.toMatch(/disabled static-preview/i);
    expect(
      facts["components/agent/permission-request.tsx"].example,
    ).toMatch(/live|visible outcome/i);
    expect(
      facts["components/agent/reasoning-activity.tsx"].example,
    ).not.toMatch(/wired stop/i);

    const terminalPage = fs.readFileSync(
      path.join(
        process.cwd(),
        "app/components/runtime-terminal-panel/page.tsx",
      ),
      "utf8",
    );
    expect(terminalPage).toContain("onStop=");
    expect(terminalPage).toContain("onRetry=");
    expect(terminalPage).toMatch(/Demo state:/);
  });

  it("maps every explicit no-op owner-page action to a visible static-preview disclosure", () => {
    const routes = new Set(
      Object.keys(AGENT_EXPERIENCE_EXAMPLE_SECTIONS).map(
        documentationRouteForSourcePath,
      ),
    );
    const observed = new Map<string, Set<string>>();
    const orphanCallbacks: string[] = [];
    const embeddedStaticRoutes = new Set<string>();

    for (const route of routes) {
      if (route === "/components/action-modals") continue;
      const filePath = path.join(
        process.cwd(),
        "app",
        route.slice(1),
        "page.tsx",
      );
      const page = parseTsx(filePath);

      const recordStaticNode = (node: ts.Node) => {
        const section = enclosingSection(node, page);
        if (!section) {
          orphanCallbacks.push(
            `${route}:${page.getLineAndCharacterOfPosition(node.getStart(page)).line + 1}`,
          );
          return;
        }
        const title = sectionTitle(section, page);
        if (!title) {
          orphanCallbacks.push(`${route}:untitled-section`);
          return;
        }
        const entries = observed.get(route) ?? new Set<string>();
        entries.add(title);
        observed.set(route, entries);
      };

      const visit = (node: ts.Node) => {
        if (
          ts.isPropertyAssignment(node) &&
          /^on[A-Z]/.test(node.name.getText(page)) &&
          isNoopArrow(node.initializer)
        ) {
          embeddedStaticRoutes.add(route);
        }
        if (
          ts.isJsxAttribute(node) &&
          /^on[A-Z]/.test(node.name.getText(page)) &&
          node.initializer &&
          ts.isJsxExpression(node.initializer) &&
          node.initializer.expression &&
          isNoopArrow(node.initializer.expression)
        ) {
          recordStaticNode(node);
        }
        if (ts.isJsxSelfClosingElement(node)) {
          const tagName = node.tagName.getText(page);
          if (tagName === "MessageActionToolbar") {
            const actions = jsxExpressionAttribute(node, "actions", page);
            if (!actions || containsCallNamed(actions, "makeActions")) {
              recordStaticNode(node);
            }
          }
          if (tagName === "SourcePillGroup") {
            const sources = jsxExpressionAttribute(node, "sources", page);
            if (
              sources &&
              ts.isArrayLiteralExpression(sources) &&
              sources.elements.some(
                (element) =>
                  ts.isObjectLiteralExpression(element) &&
                  !element.properties.some(
                    (property) => property.name?.getText(page) === "href",
                  ),
              )
            ) {
              recordStaticNode(node);
            }
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(page);
    }

    expect(orphanCallbacks).toEqual([]);
    expect([...embeddedStaticRoutes].sort()).toEqual([
      "/components/agent-plan-activity",
      "/components/thinking-process",
    ]);
    for (const route of embeddedStaticRoutes) {
      expect(
        AGENT_EXPERIENCE_STATIC_PREVIEW_SECTIONS[
          route as keyof typeof AGENT_EXPERIENCE_STATIC_PREVIEW_SECTIONS
        ]?.length,
        `${route} has embedded static callbacks without a manifest disclosure`,
      ).toBeGreaterThan(0);
    }
    expect(
      Object.fromEntries(
        [...observed].map(([route, sections]) => [
          route,
          [...sections].sort(),
        ]),
      ),
    ).toEqual(
      Object.fromEntries(
        Object.entries(AGENT_EXPERIENCE_STATIC_PREVIEW_SECTIONS).map(
          ([route, sections]) => [route, [...sections].sort()],
        ),
      ),
    );

    for (const [route, titles] of Object.entries(
      AGENT_EXPERIENCE_STATIC_PREVIEW_SECTIONS,
    )) {
      const page = parseTsx(
        path.join(process.cwd(), "app", route.slice(1), "page.tsx"),
      );
      for (const title of titles) {
        const section = findSection(page, title);
        expect(section, `${route}#${title}`).toBeDefined();
        expect(visibleJsxText(section!, page), `${route}#${title}`).toMatch(
          /static[- ]preview|preview callbacks|showcase-only preview/i,
        );
      }
    }
  });

  it("describes the semantics actually rendered by setup and workspace sources", () => {
    const facts = AGENT_EXPERIENCE_DOCUMENTATION_FACTS;
    expect(
      facts["components/agent-setup/agent-capability-matrix.tsx"]
        .accessibility,
    ).toMatch(/native table/i);
    expect(
      facts["components/agent-setup/agent-capability-matrix.tsx"]
        .accessibility,
    ).not.toMatch(/does not render native table/i);
    expect(
      facts["components/agent-setup/agent-card-detail.tsx"].accessibility,
    ).toMatch(/definition list/i);
    expect(
      facts["components/agent-setup/agent-communication-lane.tsx"]
        .accessibility,
    ).toMatch(/ordered list/i);
    expect(
      facts["components/agent-setup/role-instruction-editor.tsx"]
        .accessibility,
    ).not.toMatch(/native fields/i);
    expect(
      facts["components/agent-setup/team-template-card.tsx"].accessibility,
    ).toMatch(/sibling/i);
    expect(
      facts["components/workspace/runtime-panel-tabs.tsx"].accessibility,
    ).not.toMatch(/rail is labelled/i);
    expect(
      facts["components/agent/status-dot.tsx"].example,
    ).not.toMatch(/independently named/i);
  });

  it("makes full-pack evidence specific to the component and owner route", () => {
    const components = getDocumentationCoverage(process.cwd(), {
      ...PRODUCTION_DOCUMENTATION_CONTRACT,
      payloadFilePaths: [],
    }).records.filter(
      (record) =>
        record.classification === "component" &&
        record.sourcePath in AGENT_EXPERIENCE_DOCUMENTATION_FACTS,
    );
    expect(components).toHaveLength(77);

    for (const component of components) {
      if (component.classification !== "component") continue;
      expect(component.fields.fullPack.status, component.sourcePath).toBe(
        "complete",
      );
      expect(component.fields.fullPack.evidence, component.sourcePath).toContain(
        component.sourcePath,
      );
      expect(component.fields.fullPack.evidence, component.sourcePath).toContain(
        component.destination.route,
      );
      expect(Object.keys(component.fields)).toHaveLength(
        REQUIRED_DOCUMENTATION_FIELDS.length,
      );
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
  const visit = (node: ts.Node) => {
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
  };
  visit(root);
  return values.join(" ");
}

function jsxExpressionAttribute(
  node: ts.JsxSelfClosingElement,
  name: string,
  file: ts.SourceFile,
) {
  const attribute = node.attributes.properties.find(
    (property): property is ts.JsxAttribute =>
      ts.isJsxAttribute(property) && property.name.getText(file) === name,
  );
  return attribute?.initializer &&
    ts.isJsxExpression(attribute.initializer) &&
    attribute.initializer.expression
    ? attribute.initializer.expression
    : undefined;
}

function jsxSelfClosingElements(
  file: ts.SourceFile,
  root: ts.Node,
): ts.JsxSelfClosingElement[] {
  const elements: ts.JsxSelfClosingElement[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxSelfClosingElement(node)) elements.push(node);
    ts.forEachChild(node, visit);
  };
  visit(root);
  return elements;
}

function jsxAttributeNames(
  node: ts.JsxSelfClosingElement,
  file: ts.SourceFile,
) {
  return node.attributes.properties
    .filter(ts.isJsxAttribute)
    .map((attribute) => attribute.name.getText(file));
}

function containsCallNamed(root: ts.Node, name: string) {
  let found = false;
  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === name
    ) {
      found = true;
      return;
    }
    if (!found) ts.forEachChild(node, visit);
  };
  visit(root);
  return found;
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

function findFunction(file: ts.SourceFile, name: string) {
  let match: ts.FunctionDeclaration | ts.VariableDeclaration | undefined;
  const visit = (node: ts.Node) => {
    if (match) return;
    if (
      ts.isFunctionDeclaration(node) &&
      node.name?.text === name
    ) {
      match = node;
      return;
    }
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === name
    ) {
      match = node;
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return match;
}

function moduleSpecifierBetween(fromPath: string, toPath: string) {
  let relative = path
    .relative(path.dirname(fromPath), toPath)
    .replace(/\.tsx?$/, "")
    .replaceAll(path.sep, "/");
  if (!relative.startsWith(".")) relative = `./${relative}`;
  return relative;
}
