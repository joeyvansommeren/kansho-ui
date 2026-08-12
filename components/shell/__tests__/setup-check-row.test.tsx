import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SetupCheckRow, type SetupCheckStatus } from "@/components/shell/setup-check-row";

describe("SetupCheckRow", () => {
  it("exposes each status via data-status and an sr-only word", () => {
    const words: Record<SetupCheckStatus, string> = {
      pending: "Pending",
      checking: "Checking",
      ok: "OK",
      fail: "Failed",
      skipped: "Skipped",
    };
    for (const status of Object.keys(words) as SetupCheckStatus[]) {
      const { container, unmount } = render(
        <SetupCheckRow status={status} title={`Row ${status}`} />,
      );
      expect(container.querySelector(`[data-status="${status}"]`)).not.toBeNull();
      expect(screen.getByText(`— ${words[status]}`)).toBeInTheDocument();
      unmount();
    }
  });

  it("renders title, description, and the trailing action slot", () => {
    render(
      <SetupCheckRow
        status="fail"
        title="Agent CLI"
        description="Not found on PATH."
        action={<button type="button">Re-check</button>}
      />,
    );
    expect(screen.getByText("Agent CLI")).toBeInTheDocument();
    expect(screen.getByText("Not found on PATH.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Re-check" })).toBeInTheDocument();
  });
});
