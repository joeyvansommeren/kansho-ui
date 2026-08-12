import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TestResultCard, type TestCase } from "@/components/sandbox/test-result-card";

const TESTS: TestCase[] = [
  { name: "adds numbers", status: "pass" },
  { name: "throws on null", status: "fail", failureDetail: "TypeError: cannot read x" },
];

describe("TestResultCard recovery", () => {
  it("re-runs the whole suite from the header", () => {
    const onRerun = vi.fn();
    render(<TestResultCard suiteName="math.test.ts" tests={TESTS} onRerun={onRerun} />);
    fireEvent.click(screen.getByRole("button", { name: "Re-run" }));
    expect(onRerun).toHaveBeenCalledTimes(1);
    // The suite-level re-run passes no test name.
    expect(onRerun.mock.calls[0][0]).toBeUndefined();
  });

  it("re-runs a single failing test from its detail", () => {
    const onRerun = vi.fn();
    render(<TestResultCard suiteName="math.test.ts" tests={TESTS} onRerun={onRerun} />);
    // Expand the failing row to reveal its recovery actions.
    fireEvent.click(screen.getByRole("button", { name: /throws on null/ }));
    const detail = screen.getByRole("region", { name: /throws on null/ });
    fireEvent.click(within(detail).getByRole("button", { name: "Re-run" }));
    expect(onRerun).toHaveBeenCalledWith("throws on null");
  });

  it("copies a failure stack and confirms with a tick", () => {
    render(<TestResultCard suiteName="math.test.ts" tests={TESTS} />);
    fireEvent.click(screen.getByRole("button", { name: /throws on null/ }));
    const detail = screen.getByRole("region", { name: /throws on null/ });
    fireEvent.click(within(detail).getByRole("button", { name: "Copy" }));
    expect(within(detail).getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("renders no header re-run when onRerun is absent", () => {
    render(<TestResultCard suiteName="math.test.ts" tests={TESTS} />);
    expect(screen.queryByRole("button", { name: "Re-run" })).not.toBeInTheDocument();
  });
});
