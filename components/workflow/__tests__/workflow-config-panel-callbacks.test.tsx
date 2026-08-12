import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WorkflowConfigPanel } from "@/components/workflow/workflow-config-panel";

describe("WorkflowConfigPanel callback gating", () => {
  it("disables tabs when the host cannot change the active tab", () => {
    render(
      <WorkflowConfigPanel
        open
        onClose={() => {}}
        nodeTitle="Review node"
        description="Review one workflow node"
        tabs={["Input", "Output"]}
        activeTab="Input"
      >
        <p>Configuration</p>
      </WorkflowConfigPanel>,
    );

    expect(screen.getByRole("tab", { name: "Input" })).toBeDisabled();
    expect(screen.getByRole("tab", { name: "Output" })).toBeDisabled();
  });
});
