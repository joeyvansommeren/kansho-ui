import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PermissionHistoryRow } from "@/components/agent/permission-history-row";

const baseProps = {
  title: "Write to /repo/app",
  scope: "filesystem:write",
  timestamp: "2 min ago",
};

describe("PermissionHistoryRow revoke confirmation", () => {
  it("requires two clicks to revoke a grant", () => {
    const onRevoke = vi.fn();
    render(
      <PermissionHistoryRow
        {...baseProps}
        decision="granted"
        onRevoke={onRevoke}
      />,
    );

    const revoke = screen.getByRole("button", { name: "Revoke" });
    fireEvent.click(revoke);
    expect(onRevoke).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Confirm revoke?" }));
    expect(onRevoke).toHaveBeenCalled();
  });

  it("does not offer revoke on already-revoked or denied rows", () => {
    render(
      <PermissionHistoryRow
        {...baseProps}
        decision="revoked"
        onRevoke={() => {}}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Revoke" }),
    ).not.toBeInTheDocument();
  });
});

describe("PermissionHistoryRow re-request", () => {
  it("offers re-request on a denied row and fires it", () => {
    const onReRequest = vi.fn();
    render(
      <PermissionHistoryRow
        {...baseProps}
        decision="denied"
        onReRequest={onReRequest}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Re-request" }));
    expect(onReRequest).toHaveBeenCalledTimes(1);
  });

  it("does not offer re-request on a granted row", () => {
    render(
      <PermissionHistoryRow
        {...baseProps}
        decision="granted"
        onReRequest={() => {}}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Re-request" }),
    ).not.toBeInTheDocument();
  });
});
