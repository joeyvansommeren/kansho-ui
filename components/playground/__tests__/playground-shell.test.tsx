import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/playground/component-docs-nav", () => ({
  ComponentDocsNav: () => <nav aria-label="Component documentation" />,
}));
vi.mock("@/components/shell/theme-toggle", () => ({
  ThemeToggle: () => <button type="button">Theme</button>,
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/components/atoms",
}));

import {
  PlaygroundShell,
  StateGrid,
} from "@/components/playground/playground-shell";

describe("PlaygroundShell documentation contract", () => {
  it("renders the shared full-pack, source, and dependency reference", () => {
    render(
      <PlaygroundShell
        title="Example"
        documentation={{
          sourcePaths: ["components/ui/example.tsx"],
          dependencies: ["React"],
        }}
      >
        Example body
      </PlaygroundShell>,
    );

    expect(screen.getByText("kansho").closest("p")).toHaveTextContent(
      /single kansho full pack/i,
    );
    expect(screen.getByText("components/ui/example.tsx")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("states explicitly when there are no meaningful component states", () => {
    render(
      <StateGrid
        items={[]}
        emptyMessage="Not applicable. This component has no interactive states."
      />,
    );

    expect(
      screen.getByText(
        "Not applicable. This component has no interactive states.",
      ),
    ).toBeInTheDocument();
  });
});
