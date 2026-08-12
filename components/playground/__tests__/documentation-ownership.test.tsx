import * as React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/components/unused",
}));

import {
  DocumentationFieldSections,
  DocumentationOwnershipSections,
} from "@/components/playground/documentation-ownership";
import {
  GROUPED_DOCUMENTATION,
  SUPPORTING_SOURCE_OWNERS,
  documentationRouteForSourcePath,
  supportingDocumentationForRoute,
} from "@/lib/documentation-manifest";

afterEach(cleanup);

describe("DocumentationOwnershipSections", () => {
  it("renders a visible stable section for every grouped component", () => {
    const routes = new Set(
      Object.values(GROUPED_DOCUMENTATION).map((owner) => owner.route),
    );
    expect(routes.size).toBe(39);
    let renderedAnchors = 0;

    for (const route of routes) {
      const entries = Object.entries(GROUPED_DOCUMENTATION).filter(
        ([, owner]) => owner.route === route,
      );
      const { container, unmount } = render(
        <DocumentationOwnershipSections route={route} />,
      );

      expect(
        screen.getByRole("heading", { name: "Included components" }),
      ).toBeVisible();
      for (const [sourcePath, owner] of entries) {
        const section = container.querySelector(`#${owner.anchor}`);
        expect(section, `${sourcePath} needs a rendered anchor`).not.toBeNull();
        expect(
          within(section as HTMLElement).getByRole("heading", {
            name: owner.label,
          }),
        ).toBeVisible();
        renderedAnchors += 1;
      }
      unmount();
    }

    expect(renderedAnchors).toBe(61);
  });

  it("emits visible anchors in static markup", () => {
    const markup = renderToStaticMarkup(
      <DocumentationOwnershipSections route="/components/atoms" />,
    );

    expect(markup).toContain('id="component-ui-agent-dot"');
    expect(markup).toContain("Agent dot");
    expect(markup).toContain("components/ui/agent-dot.tsx");
  });

  it("renders every supporting source with its reason at the owner destination", () => {
    const routes = new Set(
      Object.values(SUPPORTING_SOURCE_OWNERS).map((support) =>
        documentationRouteForSourcePath(support.ownerSourcePath),
      ),
    );
    let renderedAnchors = 0;

    for (const route of routes) {
      const entries = supportingDocumentationForRoute(route);
      const { container, unmount } = render(
        <DocumentationOwnershipSections route={route} />,
      );

      expect(
        screen.getByRole("heading", { name: "Supporting sources" }),
      ).toBeVisible();
      for (const entry of entries) {
        expect(container.querySelector(`#${entry.anchor}`)).not.toBeNull();
        expect(screen.getByText(entry.sourcePath)).toBeVisible();
        expect(screen.getByText(entry.reason)).toBeVisible();
        renderedAnchors += 1;
      }
      unmount();
    }

    expect(renderedAnchors).toBe(15);
  });

  it("renders complete field evidence through a visible typed section", () => {
    const declarations = {
      "components/ui/agent-dot.tsx": {
        purpose: {
          status: "complete" as const,
          evidence: "Shows which agent owns the current status.",
          anchor: "component-ui-agent-dot-purpose",
        },
        limitations: {
          status: "not-applicable" as const,
          evidence: "This primitive has no component-specific limitations.",
          anchor: "component-ui-agent-dot-limitations",
        },
      },
    };
    const { container } = render(
      <DocumentationFieldSections
        route="/components/atoms"
        declarations={declarations}
      />,
    );

    const section = container.querySelector(
      "#component-ui-agent-dot-purpose",
    );
    expect(section).not.toBeNull();
    expect(section).not.toHaveAttribute("hidden");
    expect(screen.getByRole("heading", { name: "Purpose" })).toBeVisible();
    expect(
      screen.getByText("Shows which agent owns the current status."),
    ).toBeVisible();
    expect(
      screen.getByText("This primitive has no component-specific limitations."),
    ).toBeVisible();
    expect(screen.getByText("Not applicable")).toBeVisible();
    expect(container.innerHTML).not.toContain("<!--");

    expect(() =>
      renderToStaticMarkup(
        <DocumentationFieldSections
          route="/components/atoms"
          declarations={{
            "components/ui/agent-dot.tsx": {
              purpose: {
                status: "complete",
                evidence: " ",
                anchor: "component-ui-agent-dot-purpose",
              },
            },
          }}
        />,
      ),
    ).toThrow(/non-empty visible evidence/);
  });

  it("keeps grouped field evidence visibly tied to its component", () => {
    const declarations = {
      "components/ui/agent-dot.tsx": {
        purpose: {
          status: "complete" as const,
          evidence: "Identifies an agent with a secondary colour cue.",
          anchor: "component-ui-agent-dot-purpose",
        },
      },
      "components/ui/badge.tsx": {
        purpose: {
          status: "complete" as const,
          evidence: "Adds compact status or category metadata.",
          anchor: "component-ui-badge-purpose",
        },
      },
    };

    render(
      <DocumentationFieldSections
        route="/components/atoms"
        declarations={declarations}
      />,
    );

    const agentGroup = screen
      .getByRole("heading", { name: "Agent dot" })
      .closest("section");
    const badgeGroup = screen
      .getByRole("heading", { name: "Badge" })
      .closest("section");

    expect(agentGroup).not.toBeNull();
    expect(badgeGroup).not.toBeNull();
    expect(
      within(agentGroup as HTMLElement).getByText(
        "Identifies an agent with a secondary colour cue.",
      ),
    ).toBeVisible();
    expect(
      within(agentGroup as HTMLElement).queryByText(
        "Adds compact status or category metadata.",
      ),
    ).not.toBeInTheDocument();
    expect(
      within(badgeGroup as HTMLElement).getByText(
        "Adds compact status or category metadata.",
      ),
    ).toBeVisible();
  });
});
