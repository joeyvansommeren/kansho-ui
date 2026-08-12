import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import ActionModalsGallery from "@/app/components/action-modals/page";
import { CloudEmptyStateModal } from "@/components/action-modals/cloud-empty-state-modal";
import { KnowledgeAttachModal } from "@/components/action-modals/knowledge-attach-modal";
import { UploadDocumentsModal } from "@/components/action-modals/upload-documents-modal";

afterEach(cleanup);

describe("action modal documentation contracts", () => {
  it.each([
    ["cloud", <CloudEmptyStateModal key="cloud" />],
    ["knowledge", <KnowledgeAttachModal key="knowledge" />],
    ["upload", <UploadDocumentsModal key="upload" />],
  ])("connects the selected %s source tab to its real panel", (_, modal) => {
    render(modal);

    const tab = screen.getByRole("tab", { selected: true });
    const panel = screen.getByRole("tabpanel");
    expect(tab).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("aria-labelledby", tab.id);
  });

  it("marks every gallery's inert host action as a visible static preview", () => {
    render(<ActionModalsGallery />);

    expect(screen.getAllByText(/^Live:.*Static preview:/i)).toHaveLength(4);
  });

  it("keeps the knowledge panel named while source and search views change", () => {
    render(<KnowledgeAttachModal />);

    fireEvent.click(screen.getByRole("tab", { name: "Laptop" }));
    const activeTab = screen.getByRole("tab", { selected: true });
    const sourcePanel = screen.getByRole("tabpanel");
    expect(document.getElementById(sourcePanel.getAttribute("aria-labelledby")!)).toBe(
      activeTab,
    );

    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByRole("textbox", { name: "Search knowledge" })).toBeInTheDocument();
    const searchPanel = screen.getByRole("tabpanel");
    expect(searchPanel).toHaveAccessibleName("Knowledge search results");
    expect(searchPanel).not.toHaveAttribute("aria-labelledby");
  });

  it("discloses source tabs that only change active styling as static previews", () => {
    render(<ActionModalsGallery />);

    for (const title of ["Knowledge attach", "Upload documents"]) {
      const card = within(screen.getByRole("main"))
        .getByText(title, { selector: "p" })
        .closest("section");
      expect(card).not.toBeNull();
      expect(within(card!).getByText(/Static preview: source tabs/i)).toBeVisible();
      const behavior = within(card!).getByText(/^Live:/i).textContent ?? "";
      expect(behavior.split("Static preview:")[0]).not.toMatch(/\btabs\b/i);
    }
  });
});
