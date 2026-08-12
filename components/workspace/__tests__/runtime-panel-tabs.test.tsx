import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  RuntimePanelTabs,
  type RuntimePanelTab,
} from "@/components/workspace/runtime-panel-tabs";
import { TooltipProvider } from "@/components/ui/tooltip";

function renderPanel(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

const CUSTOM: RuntimePanelTab[] = [
  { id: "review", label: "Review", content: <div>Review body</div> },
  { id: "files", label: "Files", content: <div>Files body</div> },
  { id: "run", label: "Run", content: <div>Run body</div> },
];

describe("RuntimePanelTabs", () => {
  it("renders the default Processes / Files / Terminal tabs (non-breaking)", () => {
    renderPanel(
      <RuntimePanelTabs
        processes={<div>Processes body</div>}
        files={<div>Files ctx body</div>}
        terminal={<div>Terminal body</div>}
      />,
    );
    expect(screen.getByRole("tab", { name: "Processes" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Files & context" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Terminal" })).toBeInTheDocument();
    // First tab is active by default.
    expect(screen.getByText("Processes body")).toBeInTheDocument();
  });

  it("renders a custom tab set with the first tab active", () => {
    renderPanel(<RuntimePanelTabs tabs={CUSTOM} />);
    expect(screen.getByRole("tab", { name: "Review" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Run" })).toBeInTheDocument();
    expect(screen.getByText("Review body")).toBeInTheDocument();
  });

  it("shows the content mapped to the controlled active tab", () => {
    renderPanel(
      <RuntimePanelTabs tabs={CUSTOM} value="files" onValueChange={() => {}} />,
    );
    expect(screen.getByText("Files body")).toBeInTheDocument();
    expect(screen.queryByText("Review body")).not.toBeInTheDocument();
  });

  it("renders labelled icon buttons for collapsed iconless custom tabs and expands on click", () => {
    const onExpand = vi.fn();
    renderPanel(<RuntimePanelTabs tabs={CUSTOM} collapsed onExpand={onExpand} />);
    // Iconless tabs fall back to a letter glyph, but the full label stays the
    // accessible name so both a user and an agent can target the control.
    const review = screen.getByRole("button", { name: "Review" });
    expect(review).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Files" })).toBeInTheDocument();
    fireEvent.click(review);
    expect(onExpand).toHaveBeenCalledWith("review");
  });
});
