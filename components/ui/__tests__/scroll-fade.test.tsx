import * as React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ScrollFade } from "@/components/ui/scroll-fade";

/**
 * jsdom reports every element's scrollWidth/clientWidth as 0, so overflow is
 * simulated by stubbing those getters on the prototype for the overflow case.
 */
function stubOverflow(scrollWidth: number, clientWidth: number) {
  const scroll = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "scrollWidth",
  );
  const client = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "clientWidth",
  );
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get: () => scrollWidth,
  });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get: () => clientWidth,
  });
  return () => {
    if (scroll) Object.defineProperty(HTMLElement.prototype, "scrollWidth", scroll);
    if (client) Object.defineProperty(HTMLElement.prototype, "clientWidth", client);
  };
}

describe("ScrollFade", () => {
  afterEach(() => vi.restoreAllMocks());

  it("is not a landmark and takes no tab stop when content fits", () => {
    // Default jsdom sizes (0 × 0) — nothing overflows.
    render(
      <ScrollFade label="Ledger rows">
        <div>fits</div>
      </ScrollFade>,
    );
    expect(screen.queryByRole("region", { name: "Ledger rows" })).not.toBeInTheDocument();
    expect(screen.getByText("fits").parentElement).not.toHaveAttribute("tabindex");
  });

  it("becomes a keyboard-reachable named region once it overflows", () => {
    const restore = stubOverflow(400, 200);
    try {
      render(
        <ScrollFade label="Ledger rows">
          <div>overflowing</div>
        </ScrollFade>,
      );
      const region = screen.getByRole("region", { name: "Ledger rows" });
      expect(region).toHaveAttribute("tabindex", "0");
    } finally {
      restore();
    }
  });
});
