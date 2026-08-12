import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PanelShell } from "@/components/shell/panel-shell";

describe("PanelShell", () => {
  it("renders the title as the panel's h1 and shows its children", () => {
    render(
      <PanelShell title="Activity">
        <p>Body content</p>
      </PanelShell>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Activity" })).toBeInTheDocument();
    expect(screen.getByText("Body content")).toBeInTheDocument();
  });

  it("renders a back button named by backLabel and calls onBack when clicked", () => {
    const onBack = vi.fn();
    render(
      <PanelShell title="Git" backLabel="Back to session" onBack={onBack}>
        <p>x</p>
      </PanelShell>,
    );
    const back = screen.getByRole("button", { name: "Back to session" });
    fireEvent.click(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("omits the back button when onBack is not provided", () => {
    render(
      <PanelShell title="Approvals">
        <p>x</p>
      </PanelShell>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders the meta and actions slots", () => {
    render(
      <PanelShell
        title="Analytics"
        meta="as of 14:32 UTC"
        actions={<button type="button">Refresh</button>}
      >
        <p>x</p>
      </PanelShell>,
    );
    expect(screen.getByText("as of 14:32 UTC")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
  });

  it("forwards data-testid to the outer container", () => {
    render(
      <PanelShell title="Fleet" data-testid="fleet-dashboard">
        <p>x</p>
      </PanelShell>,
    );
    expect(screen.getByTestId("fleet-dashboard")).toBeInTheDocument();
  });
});
