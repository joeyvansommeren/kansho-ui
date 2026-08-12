import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AgentMemoryDrawer } from "@/components/control-plane/agent-memory-drawer";

describe("AgentMemoryDrawer", () => {
  it("names its optional memory search", () => {
    render(
      <AgentMemoryDrawer
        open
        onClose={() => undefined}
        agent={{ name: "Planner", model: "example-model" }}
        entries={[]}
      />,
    );

    expect(screen.getByRole("textbox", { name: "Search memory" })).toBeVisible();
  });
});
