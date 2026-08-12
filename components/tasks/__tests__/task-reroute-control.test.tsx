import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TaskRerouteControl } from "@/components/tasks/task-reroute-control";

describe("TaskRerouteControl", () => {
  it("disables every apparent action when the host callback is absent", () => {
    render(<TaskRerouteControl />);

    for (const name of ["Reassign", "Split", "Duplicate", "Mark blocked"]) {
      expect(screen.getByRole("button", { name: new RegExp(name, "i") })).toBeDisabled();
    }
  });

  it("emits enabled non-destructive actions when a callback is provided", () => {
    const onAction = vi.fn();
    render(<TaskRerouteControl actions={["reassign"]} onAction={onAction} />);

    fireEvent.click(screen.getByRole("button", { name: /reassign/i }));
    expect(onAction).toHaveBeenCalledWith("reassign");
  });
});
