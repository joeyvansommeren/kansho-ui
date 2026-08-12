import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AutomationTriggerRow,
  buildCronExpression,
  describeCronExpression,
  parseScheduleShape,
  type AutomationTriggerValue,
} from "@/components/workflow/automation-trigger-row";

const cron = (expression: string): AutomationTriggerValue => ({ kind: "cron", expression });

describe("parseScheduleShape / buildCronExpression", () => {
  it("classifies the builder's own shapes and round-trips them", () => {
    const cases: Array<[string, ReturnType<typeof parseScheduleShape>]> = [
      ["*/15 * * * *", { freq: "minutes", n: 15 }],
      ["* * * * *", { freq: "minutes", n: 1 }],
      ["45 * * * *", { freq: "hourly", minute: 45 }],
      ["0 9 * * *", { freq: "daily", hour: 9, minute: 0 }],
      ["30 17 * * 1,3", { freq: "weekly", days: [1, 3], hour: 17, minute: 30 }],
      ["0 9 * * 1-5", { freq: "weekly", days: [1, 2, 3, 4, 5], hour: 9, minute: 0 }],
      ["0 9 * * 7", { freq: "weekly", days: [0], hour: 9, minute: 0 }],
      ["0 9 15 * *", { freq: "monthly", dom: 15, hour: 9, minute: 0 }],
    ];
    for (const [expression, shape] of cases) {
      expect(parseScheduleShape(expression)).toEqual(shape);
    }
    // Round-trip everything except the two normalised spellings (* and 1-5).
    expect(buildCronExpression({ freq: "weekly", days: [3, 1], hour: 17, minute: 30 })).toBe(
      "30 17 * * 1,3",
    );
    expect(buildCronExpression({ freq: "minutes", n: 15 })).toBe("*/15 * * * *");
    expect(buildCronExpression({ freq: "monthly", dom: 15, hour: 9, minute: 0 })).toBe(
      "0 9 15 * *",
    );
  });

  it("falls back to custom for anything it can't represent", () => {
    for (const expression of [
      "*/7 3 * * *", // step minute with a fixed hour
      "0 9 1 6 *", // month constraint
      "0 9 1 * 1", // both dom and dow
      "0 25 * * *", // out-of-range hour
      "not a cron",
      "0 9 * *", // four fields
    ]) {
      expect(parseScheduleShape(expression)).toEqual({ freq: "custom" });
    }
  });

  it("describes common shapes in plain language", () => {
    expect(describeCronExpression("* * * * *")).toBe("Every minute");
    expect(describeCronExpression("*/15 * * * *")).toBe("Every 15 minutes");
    expect(describeCronExpression("45 * * * *")).toBe("Hourly at :45");
    expect(describeCronExpression("0 9 * * *")).toBe("Daily at 09:00");
    expect(describeCronExpression("0 9 * * 1-5")).toBe("Weekdays at 09:00");
    expect(describeCronExpression("0 9 * * 0,6")).toBe("Weekends at 09:00");
    expect(describeCronExpression("30 17 * * 1,3")).toBe("Monday, Wednesday at 17:30");
    expect(describeCronExpression("0 9 15 * *")).toBe("Monthly on day 15 at 09:00");
    expect(describeCronExpression("garbage")).toBe("Custom schedule");
  });
});

describe("AutomationTriggerRow", () => {
  it("switching kind emits that kind's default trigger", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow trigger={cron("0 9 * * *")} onChange={onChange} onRemove={() => {}} />,
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Trigger kind" }), {
      target: { value: "run_finished" },
    });
    expect(onChange).toHaveBeenCalledWith({ kind: "run_finished" });
  });

  it("derives the weekly builder from the expression", () => {
    render(
      <AutomationTriggerRow
        trigger={cron("30 17 * * 1,3")}
        onChange={() => {}}
        onRemove={() => {}}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("weekly");
    expect(screen.getByRole("button", { name: "Monday" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Wednesday" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Friday" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByLabelText("Time")).toHaveValue("17:30");
    expect(screen.getByText("Monday, Wednesday at 17:30")).toBeInTheDocument();
    expect(screen.getByText("30 17 * * 1,3")).toBeInTheDocument();
  });

  it("toggling a day rebuilds the expression", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow
        trigger={cron("30 17 * * 1,3")}
        onChange={onChange}
        onRemove={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Friday" }));
    expect(onChange).toHaveBeenCalledWith({ kind: "cron", expression: "30 17 * * 1,3,5" });
  });

  it("the last selected day cannot be toggled off", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow trigger={cron("0 9 * * 1")} onChange={onChange} onRemove={() => {}} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Monday" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("switching frequency carries the chosen time across", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow
        trigger={cron("30 17 * * *")}
        onChange={onChange}
        onRemove={() => {}}
      />,
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Frequency" }), {
      target: { value: "weekly" },
    });
    expect(onChange).toHaveBeenCalledWith({ kind: "cron", expression: "30 17 * * 1" });
  });

  it("changing the time input rebuilds the expression", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow trigger={cron("0 9 * * *")} onChange={onChange} onRemove={() => {}} />,
    );
    fireEvent.change(screen.getByLabelText("Time"), { target: { value: "07:45" } });
    expect(onChange).toHaveBeenCalledWith({ kind: "cron", expression: "45 7 * * *" });
  });

  it("an unrepresentable expression opens the custom editor verbatim", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow
        trigger={cron("*/7 3 * * *")}
        onChange={onChange}
        onRemove={() => {}}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("custom");
    const input = screen.getByRole("textbox", { name: "Cron expression" });
    expect(input).toHaveValue("*/7 3 * * *");
    fireEvent.change(input, { target: { value: "*/7 4 * * *" } });
    expect(onChange).toHaveBeenCalledWith({ kind: "cron", expression: "*/7 4 * * *" });
  });

  it("choosing Custom keeps the current expression and stays open while it parses friendly", () => {
    const Wrapper = () => {
      const [trigger, setTrigger] = React.useState<AutomationTriggerValue>(cron("0 9 * * 1"));
      return <AutomationTriggerRow trigger={trigger} onChange={setTrigger} onRemove={() => {}} />;
    };
    render(<Wrapper />);
    fireEvent.change(screen.getByRole("combobox", { name: "Frequency" }), {
      target: { value: "custom" },
    });
    const input = screen.getByRole("textbox", { name: "Cron expression" });
    expect(input).toHaveValue("0 9 * * 1");
    // Type a friendly-parsable expression — the escape hatch must not snap shut.
    fireEvent.change(input, { target: { value: "0 8 * * 1" } });
    expect(screen.getByRole("textbox", { name: "Cron expression" })).toHaveValue("0 8 * * 1");
    expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("custom");
  });

  it("minutes frequency edits via the step select", () => {
    const onChange = vi.fn();
    render(
      <AutomationTriggerRow
        trigger={cron("*/15 * * * *")}
        onChange={onChange}
        onRemove={() => {}}
      />,
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Every" }), {
      target: { value: "30" },
    });
    expect(onChange).toHaveBeenCalledWith({ kind: "cron", expression: "*/30 * * * *" });
  });

  it("non-cron kinds render no schedule controls; remove fires onRemove", () => {
    const onRemove = vi.fn();
    render(
      <AutomationTriggerRow
        trigger={{ kind: "run_failed" }}
        onChange={() => {}}
        onRemove={onRemove}
      />,
    );
    expect(screen.queryByRole("combobox", { name: "Frequency" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove trigger" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
