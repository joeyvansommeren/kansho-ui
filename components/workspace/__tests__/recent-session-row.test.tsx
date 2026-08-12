import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RecentSessionRow } from "@/components/workspace/recent-session-row";
import type { AgentSession, SessionLifecycle } from "@/components/workspace/workspace-types";

describe("RecentSessionRow", () => {
  it.each([
    ["recent", "Recent"],
    ["running", "Running"],
    ["failed", "Failed"],
    ["archived", "Archived"],
  ] satisfies Array<[SessionLifecycle, string]>) (
    "exposes the %s lifecycle as text to assistive technology",
    (status, label) => {
      const session: AgentSession = {
        id: status,
        title: `${label} session`,
        workspace: "platform",
        status,
      };
      render(<RecentSessionRow session={session} />);
      expect(screen.getByText(label, { selector: ".sr-only" })).toBeInTheDocument();
    },
  );

  it("announces pinned as the replacement for lifecycle status", () => {
    render(
      <RecentSessionRow
        session={{
          id: "pinned",
          title: "Pinned session",
          workspace: "platform",
          status: "failed",
          pinned: true,
        }}
        draggable
      />,
    );
    expect(screen.getByText("Pinned", { selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.queryByText("Failed", { selector: ".sr-only" })).not.toBeInTheDocument();
  });
});
