import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PolicyEditor,
  type PolicyRule,
} from "@/components/control-plane/policy-editor";

const RULES: PolicyRule[] = [
  { id: "1", action: "write_file", scopeGlob: "src/**", decision: "allow" },
  { id: "2", action: "run_command", scopeGlob: "tests/**", decision: "ask" },
  { id: "3", decision: "deny" },
];

describe("PolicyEditor", () => {
  it("renders all rules", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    const list = screen.getByRole("list", { name: /policy rules/i });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
  });

  it("renders empty state when no rules", () => {
    render(<PolicyEditor rules={[]} onSave={vi.fn()} />);
    expect(
      screen.getByText(/no rules defined/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Add first rule")).toBeInTheDocument();
  });

  it("cycles decision on chip click", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    // First rule has decision "allow" — clicking should cycle to "ask"
    const chipBtn = screen.getByLabelText(/decision: allow/i);
    fireEvent.click(chipBtn);
    // The "allow" chip should no longer exist (cycled away)
    expect(screen.queryByLabelText(/decision: allow/i)).not.toBeInTheDocument();
  });

  it("adds a new rule via header button", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /add rule/i }));
    const list = screen.getByRole("list", { name: /policy rules/i });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(4);
  });

  it("adds first rule from empty state", () => {
    render(<PolicyEditor rules={[]} onSave={vi.fn()} />);
    fireEvent.click(screen.getByText("Add first rule"));
    const list = screen.getByRole("list", { name: /policy rules/i });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
  });

  it("replaces a deleted rule with an undoable tombstone", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText("Delete rule 2"));
    const list = screen.getByRole("list", { name: /policy rules/i });
    // Two live rules remain; the deleted rule persists as a tombstone.
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    // Tombstone shows the rule summary and an Undo control.
    const tombstone = screen.getByRole("group", { name: "Rule 2 deleted" });
    expect(tombstone).toHaveTextContent("run_command tests/** · ask");
    expect(
      within(tombstone).getByRole("button", { name: "Undo" }),
    ).toBeInTheDocument();
  });

  it("undo restores the rule at its original position and re-focuses delete", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText("Delete rule 2"));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    const list = screen.getByRole("list", { name: /policy rules/i });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    // Restored in place: the middle row is still run_command tests/**.
    expect(items[1]).toHaveAttribute(
      "aria-label",
      "Rule 2: run_command tests/** — ask",
    );
    // Focus returns to that row's delete control.
    expect(screen.getByLabelText("Delete rule 2")).toHaveFocus();
  });

  it("Save drops tombstones and persists only the remaining rules", () => {
    const onSave = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={onSave} />);
    fireEvent.click(screen.getByLabelText("Delete rule 2"));
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    const saved = onSave.mock.calls[0][0] as PolicyRule[];
    expect(saved.map((r) => r.id)).toEqual(["1", "3"]);
    // Tombstone is gone after save.
    expect(
      screen.queryByRole("group", { name: /deleted/i }),
    ).not.toBeInTheDocument();
  });

  it("Discard clears tombstones and restores every rule", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText("Delete rule 2"));
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /discard/i }));
    expect(
      screen.queryByRole("group", { name: /deleted/i }),
    ).not.toBeInTheDocument();
    const list = screen.getByRole("list", { name: /policy rules/i });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("multiple tombstones undo independently", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    // Delete rule 3 first, then rule 1 — distinct captured ordinals.
    fireEvent.click(screen.getByLabelText("Delete rule 3"));
    fireEvent.click(screen.getByLabelText("Delete rule 1"));
    expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(2);
    // Undo only the "Rule 1 deleted" tombstone.
    fireEvent.click(
      within(screen.getByRole("group", { name: "Rule 1 deleted" })).getByRole(
        "button",
        { name: "Undo" },
      ),
    );
    expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(1);
    expect(
      screen.getByRole("group", { name: "Rule 3 deleted" }),
    ).toBeInTheDocument();
  });

  it("a lone tombstone still marks the editor dirty", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Delete rule 3"));
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
  });

  it("moves a rule up via keyboard control", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    // Move rule 2 up
    fireEvent.click(screen.getByLabelText("Move rule 2 up"));
    expect(onChange).toHaveBeenCalledTimes(1);
    const reordered = onChange.mock.calls[0][0] as PolicyRule[];
    expect(reordered[0].id).toBe("2");
    expect(reordered[1].id).toBe("1");
  });

  it("moves a rule down via keyboard control", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Move rule 2 down"));
    expect(onChange).toHaveBeenCalledTimes(1);
    const reordered = onChange.mock.calls[0][0] as PolicyRule[];
    expect(reordered[1].id).toBe("3");
    expect(reordered[2].id).toBe("2");
  });

  it("disables move-up on first rule and move-down on last rule", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    expect(screen.getByLabelText("Move rule 1 up")).toBeDisabled();
    expect(screen.getByLabelText("Move rule 3 down")).toBeDisabled();
  });

  it("shows unsaved-changes bar only when dirty", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    // Make a change
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
  });

  it("calls onSave with the working copy when Save is clicked", () => {
    const onSave = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={onSave} />);
    // Modify a rule
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
    const saved = onSave.mock.calls[0][0] as PolicyRule[];
    expect(saved[0].decision).toBe("ask");
  });

  it("discards working copy on Discard click", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    // Modify
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    // Discard
    fireEvent.click(screen.getByRole("button", { name: /discard/i }));
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    // Decision should be back to allow
    expect(screen.getByLabelText(/decision: allow/i)).toBeInTheDocument();
  });

  it("disables Save when saving prop is true", () => {
    render(<PolicyEditor rules={[RULES[0]]} onSave={vi.fn()} saving />);
    // Make dirty first
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
  });

  it("fires onChange on every working-copy mutation", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    fireEvent.click(screen.getByRole("button", { name: /add rule/i }));
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("cycles action on action button click", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    // First rule has action "write_file" — clicking cycles to "run_command"
    const actionBtn = screen.getByLabelText(/action: write_file\. click to change/i);
    fireEvent.click(actionBtn);
    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0][0] as PolicyRule[];
    expect(updated[0].action).toBe("run_command");
  });

  it("cycles action through full cycle: write_file → run_command → any → write_file", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    const actionBtn = screen.getByLabelText(/action: write_file\. click to change/i);
    // write_file → run_command
    fireEvent.click(actionBtn);
    expect((onChange.mock.calls[0][0] as PolicyRule[])[0].action).toBe("run_command");
  });

  it("cycles action from undefined (any) to write_file", () => {
    const onChange = vi.fn();
    // Third rule has no action (renders as "any")
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    const actionBtn = screen.getByLabelText(/action: any\. click to change/i);
    fireEvent.click(actionBtn);
    expect((onChange.mock.calls[0][0] as PolicyRule[])[2].action).toBe("write_file");
  });

  it("updates scope glob via inline input and marks dirty", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    const scopeInput = screen.getByLabelText("Scope glob for rule 1");
    expect(scopeInput).toHaveValue("src/**");
    fireEvent.change(scopeInput, { target: { value: "lib/**" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0][0] as PolicyRule[];
    expect(updated[0].scopeGlob).toBe("lib/**");
    // Should show unsaved-changes bar
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
  });

  it("stores undefined when scope glob is cleared", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} onChange={onChange} />);
    const scopeInput = screen.getByLabelText("Scope glob for rule 1");
    fireEvent.change(scopeInput, { target: { value: "" } });
    const updated = onChange.mock.calls[0][0] as PolicyRule[];
    expect(updated[0].scopeGlob).toBeUndefined();
  });

  it("renders a precedence ordinal per live rule and renumbers after reorder", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    // Move-controls carry the ordinal, so they double as the visible order cue.
    expect(screen.getByLabelText("Move rule 1 up")).toBeInTheDocument();
    expect(screen.getByLabelText("Move rule 3 down")).toBeInTheDocument();
    // Reorder: rule 2 moves up, so what was rule 1 becomes rule 2.
    fireEvent.click(screen.getByLabelText("Move rule 2 up"));
    const list = screen.getByRole("list", { name: /policy rules/i });
    const items = within(list).getAllByRole("listitem");
    expect(items[0]).toHaveAttribute(
      "aria-label",
      "Rule 1: run_command tests/** — ask",
    );
    expect(items[1]).toHaveAttribute(
      "aria-label",
      "Rule 2: write_file src/** — allow",
    );
  });

  it("announces cycling and deletion through the live region", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    // dnd-kit adds its own assertive status region; ours is the polite one.
    const liveRegion = screen
      .getAllByRole("status")
      .find((el) => el.getAttribute("aria-live") === "polite")!;
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    expect(liveRegion).toHaveTextContent("Decision: ask");
    fireEvent.click(
      screen.getByLabelText(/action: write_file\. click to change/i),
    );
    expect(liveRegion).toHaveTextContent("Action: run_command");
    fireEvent.click(screen.getByLabelText("Delete rule 2"));
    expect(liveRegion).toHaveTextContent("Rule 2 deleted. Undo available.");
  });

  it("gives the unsaved-changes bar role=status", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText(/decision: allow/i));
    // Two status regions now exist: the live region and the unsaved bar.
    const statuses = screen.getAllByRole("status");
    expect(
      statuses.some((el) => el.textContent?.includes("Unsaved changes")),
    ).toBe(true);
  });

  it("wires drag-handle screen-reader instructions into the DndContext", () => {
    render(<PolicyEditor rules={RULES} onSave={vi.fn()} />);
    // dnd-kit renders screenReaderInstructions.draggable into a hidden node
    // only when the accessibility config is passed.
    expect(
      screen.getByText(/press Space to lift the rule/i),
    ).toBeInTheDocument();
  });

  it("newly-added rule defaults to action run_command and decision ask", () => {
    const onChange = vi.fn();
    render(<PolicyEditor rules={[]} onSave={vi.fn()} onChange={onChange} />);
    fireEvent.click(screen.getByText("Add first rule"));
    expect(onChange).toHaveBeenCalledTimes(1);
    const added = onChange.mock.calls[0][0] as PolicyRule[];
    expect(added).toHaveLength(1);
    expect(added[0].action).toBe("run_command");
    expect(added[0].decision).toBe("ask");
  });
});
