import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ComposeBoxPage from "@/app/components/compose-box/page";
import { ComposeBox } from "@/components/agent/compose-box";

describe("ComposeBox mode slot", () => {
  it("renders callback-less picker values as text, not inert buttons", () => {
    render(<ComposeBox mode="Build" model="opus-4.7" skill="research" />);
    for (const label of ["Build", "opus-4.7", "research"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: label })).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "Attach" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mention" })).not.toBeInTheDocument();
  });

  it("calls onPickMode when the mode pill is clicked", () => {
    const onPickMode = vi.fn();
    render(<ComposeBox mode="Build" onPickMode={onPickMode} />);
    fireEvent.click(screen.getByRole("button", { name: "Build" }));
    expect(onPickMode).toHaveBeenCalledTimes(1);
  });

  it("omits the mode pill when neither mode nor onPickMode is set (non-breaking)", () => {
    render(<ComposeBox model="opus-4.7" skill="research" />);
    expect(screen.queryByText("Mode")).not.toBeInTheDocument();
    // Existing model and skill slots keep working unchanged.
    expect(screen.getByText("opus-4.7")).toBeInTheDocument();
    expect(screen.getByText("research")).toBeInTheDocument();
  });
});

describe("ComposeBox submit key", () => {
  it("makes the owner page Mod-Enter example visibly submit", () => {
    render(<ComposeBoxPage />);
    const heading = screen.getByRole("heading", {
      name: "Mod-Enter to send",
    });
    const section = heading.closest("section");
    expect(section).not.toBeNull();
    const field = within(section!).getByRole("textbox", { name: "Message" });
    fireEvent.change(field, { target: { value: "Ship the release" } });
    fireEvent.keyDown(field, {
      key: "Enter",
      metaKey: true,
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Demo event: Mod-Enter message submitted",
    );
  });

  it("disables Send when the host omits onSubmit", () => {
    render(<ComposeBox value="hello" />);
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("sends on plain Enter by default", () => {
    const onSubmit = vi.fn();
    render(<ComposeBox value="hello" onSubmit={onSubmit} />);
    fireEvent.keyDown(screen.getByLabelText("Message"), { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("inserts a newline (does not send) on Shift+Enter", () => {
    const onSubmit = vi.fn();
    render(<ComposeBox value="hello" onSubmit={onSubmit} />);
    fireEvent.keyDown(screen.getByLabelText("Message"), {
      key: "Enter",
      shiftKey: true,
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("does not send while an IME composition is in flight", () => {
    const onSubmit = vi.fn();
    render(<ComposeBox value="hello" onSubmit={onSubmit} />);
    fireEvent.keyDown(screen.getByLabelText("Message"), {
      key: "Enter",
      isComposing: true,
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("in mod-enter mode, plain Enter does not send but ⌘/Ctrl+Enter does", () => {
    const onSubmit = vi.fn();
    render(
      <ComposeBox value="hello" submitKey="mod-enter" onSubmit={onSubmit} />,
    );
    const field = screen.getByLabelText("Message");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Enter", metaKey: true });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("⌘/Ctrl+Enter still sends in the default enter mode", () => {
    const onSubmit = vi.fn();
    render(<ComposeBox value="hello" onSubmit={onSubmit} />);
    fireEvent.keyDown(screen.getByLabelText("Message"), {
      key: "Enter",
      ctrlKey: true,
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("does not send an empty message on Enter", () => {
    const onSubmit = vi.fn();
    render(<ComposeBox value="   " onSubmit={onSubmit} />);
    fireEvent.keyDown(screen.getByLabelText("Message"), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("ComposeBox compose-while-streaming queue", () => {
  it("queues instead of sending while streaming when onQueue is provided", () => {
    const onQueue = vi.fn();
    const onSubmit = vi.fn();
    render(
      <ComposeBox
        value="hello"
        state="streaming"
        onQueue={onQueue}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.keyDown(screen.getByLabelText("Message"), { key: "Enter" });
    expect(onQueue).toHaveBeenCalledWith("hello");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Queued:")).toBeInTheDocument();
  });

  it("shows a Queue message button alongside Stop while streaming with onQueue", () => {
    render(
      <ComposeBox
        value="hello"
        state="streaming"
        onQueue={vi.fn()}
        onStop={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Queue message" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
  });

  it("dismissing the queued chip calls onDequeue and removes it", () => {
    const onDequeue = vi.fn();
    render(
      <ComposeBox
        value="hello"
        state="streaming"
        onQueue={vi.fn()}
        onDequeue={onDequeue}
      />,
    );
    fireEvent.keyDown(screen.getByLabelText("Message"), { key: "Enter" });
    expect(screen.getByText("Queued:")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onDequeue).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Queued:")).not.toBeInTheDocument();
  });

  it("without onQueue, streaming Enter neither sends nor queues (unchanged)", () => {
    const onSubmit = vi.fn();
    render(
      <ComposeBox
        value="hello"
        state="streaming"
        onSubmit={onSubmit}
        onStop={vi.fn()}
      />,
    );
    fireEvent.keyDown(screen.getByLabelText("Message"), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByText("Queued:")).not.toBeInTheDocument();
    // Only Stop is offered — no send/queue affordance.
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Queue message" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();
  });

  it("omits Stop while streaming when the host omits onStop", () => {
    render(<ComposeBox value="hello" state="streaming" />);
    expect(screen.queryByRole("button", { name: "Stop" })).not.toBeInTheDocument();
  });
});
