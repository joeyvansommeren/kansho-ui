import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TaskCard } from "@/components/board/task-card";

describe("TaskCard", () => {
  it("renders the title", () => {
    render(<TaskCard title="Write the spec" />);
    expect(screen.getByText("Write the spec")).toBeInTheDocument();
  });

  it("offers a hand-off action while unlinked and fires it on click", () => {
    const onStartAgent = vi.fn();
    const onClick = vi.fn();
    render(<TaskCard title="Wire it up" onStartAgent={onStartAgent} onClick={onClick} />);
    // Exact name: the card root is itself role="button" (it has onClick), and its
    // accessible name includes this button's text — match the inner button precisely.
    fireEvent.click(screen.getByRole("button", { name: "Start agent run" }));
    expect(onStartAgent).toHaveBeenCalledTimes(1);
    // The action stops propagation — the card's own onClick must not also fire.
    expect(onClick).not.toHaveBeenCalled();
  });

  it("shows the agent label and cost when linked, and hides the hand-off action", () => {
    render(
      <TaskCard
        title="Compact payloads"
        agentLabel="claude"
        tokens={12480}
        cost={0.04}
        onStartAgent={() => {}}
      />,
    );
    expect(screen.getByText("claude")).toBeInTheDocument();
    expect(screen.getByText("$0.04")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /start agent run/i })).not.toBeInTheDocument();
  });

  it("activates onClick with the keyboard when interactive", () => {
    const onClick = vi.fn();
    render(<TaskCard title="Open me" onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole("button", { name: /open me/i }), { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("deletes without triggering the card's onClick", () => {
    const onDelete = vi.fn();
    const onClick = vi.fn();
    render(<TaskCard title="Trash me" onDelete={onDelete} onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: /delete task/i }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });
});
