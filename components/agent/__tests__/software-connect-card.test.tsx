import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SoftwareConnectCard } from "@/components/agent/software-connect-card";

describe("SoftwareConnectCard", () => {
  it("renders the pending request line", () => {
    render(
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(
      screen.getByText("Profound wants to connect to Framer"),
    ).toBeInTheDocument();
  });

  it("shows a monogram when no logo is given", () => {
    render(<SoftwareConnectCard app="Profound" tool="Notion" />);
    expect(screen.getByText("N")).toBeInTheDocument();
  });

  it("renders the provided logo instead of a monogram", () => {
    render(
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        logo={<span data-testid="logo">brand</span>}
      />,
    );
    expect(screen.getByTestId("logo")).toBeInTheDocument();
  });

  it("defaults to the narrowest scope: primary reads 'Allow once' and grants 'once'", () => {
    const onApprove = vi.fn();
    render(
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        onApprove={onApprove}
        onDeny={() => {}}
      />,
    );
    // The safe default must be the prominent primary segment.
    expect(
      screen.queryByRole("button", { name: "Always allow" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Allow once" }));
    expect(onApprove).toHaveBeenCalledWith("once");
  });

  it("approves with the default scope on the primary click", () => {
    const onApprove = vi.fn();
    render(
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        defaultScope="always"
        onApprove={onApprove}
        onDeny={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Always allow" }));
    expect(onApprove).toHaveBeenCalledWith("always");
  });

  it("denies via the secondary button", () => {
    const onDeny = vi.fn();
    render(
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        onApprove={() => {}}
        onDeny={onDeny}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalled();
  });

  it("hides actions and shows a connected line when connected", () => {
    render(
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        status="connected"
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(
      screen.getByText("Profound is connected to Framer"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Always allow" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Deny" })).not.toBeInTheDocument();
  });

  it("shows a denied line when denied", () => {
    render(
      <SoftwareConnectCard app="Profound" tool="Framer" status="denied" />,
    );
    expect(screen.getByText("Connection to Framer denied")).toBeInTheDocument();
  });
});
