import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MCPServerList, type MCPServer } from "@/components/control-plane/mcp-server-list";

const ERROR_SERVER: MCPServer = {
  id: "s1",
  name: "Postgres",
  transport: "stdio",
  status: "error",
  reason: "Connection refused",
};

const OK_SERVER: MCPServer = {
  id: "s2",
  name: "Filesystem",
  transport: "stdio",
  status: "connected",
  toolCount: 4,
};

describe("MCPServerList inline reconnect", () => {
  it("surfaces an inline reconnect on an errored row and fires onReconnect", () => {
    const onReconnect = vi.fn();
    render(<MCPServerList servers={[ERROR_SERVER]} onReconnect={onReconnect} />);
    fireEvent.click(screen.getByRole("button", { name: "Reconnect" }));
    expect(onReconnect).toHaveBeenCalledWith("s1");
  });

  it("shows no inline reconnect on a healthy row", () => {
    render(<MCPServerList servers={[OK_SERVER]} onReconnect={() => {}} />);
    expect(screen.queryByRole("button", { name: "Reconnect" })).not.toBeInTheDocument();
  });

  it("does not expose enabled management controls without host callbacks", () => {
    render(<MCPServerList servers={[OK_SERVER]} />);

    expect(
      screen.getByRole("switch", { name: "Disable Filesystem" }),
    ).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: "Actions for Filesystem" }),
    ).not.toBeInTheDocument();
  });
});
