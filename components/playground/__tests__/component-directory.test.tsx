import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import { ComponentDirectory } from "@/components/playground/component-directory";
import type { ComponentCatalog } from "@/lib/component-catalog";

describe("ComponentDirectory", () => {
  it("renders the canonical source extension", () => {
    const catalog: ComponentCatalog = {
      sourceCount: 1,
      componentCount: 0,
      supportingSourceCount: 1,
      familyCount: 1,
      families: [
        {
          key: "loaders",
          theme: "Loading states",
          entries: [
            {
              sourcePath: "components/loaders/braille-spinners.ts",
              stem: "braille-spinners",
              name: "Braille spinners",
              exports: ["spinners"],
              description: "Frame data for BrailleLoader.",
              href: "/components/braille-loader",
              demoSlug: null,
              classification: "supporting",
              ownerSourcePath: "components/loaders/braille-loader.tsx",
            },
          ],
        },
      ],
    };

    render(<ComponentDirectory catalog={catalog} />);

    expect(screen.getByText("loaders/braille-spinners.ts")).toBeInTheDocument();
    expect(
      screen.queryByText("loaders/braille-spinners.tsx"),
    ).not.toBeInTheDocument();
  });
});
