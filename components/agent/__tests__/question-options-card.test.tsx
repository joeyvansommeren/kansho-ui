import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  QuestionOptionsCard,
  QuestionWizard,
} from "@/components/agent/question-options-card";

const OPTIONS = [
  { value: "a", label: "Motion", description: "Springs that feel alive" },
  { value: "b", label: "Craft", description: "Pixel-level polish" },
];

describe("QuestionOptionsCard", () => {
  it("renders the question and option labels", () => {
    render(<QuestionOptionsCard question="Pick one" options={OPTIONS} />);
    expect(screen.getByText("Pick one")).toBeInTheDocument();
    expect(screen.getByText("Motion")).toBeInTheDocument();
    expect(screen.getByText("Craft")).toBeInTheDocument();
  });

  it("selects (but does not auto-commit) a single-select pick", () => {
    vi.useFakeTimers();
    try {
      const onSubmit = vi.fn();
      render(
        <QuestionOptionsCard question="Pick" options={OPTIONS} onSubmit={onSubmit} />,
      );

      fireEvent.click(screen.getByRole("radio", { name: /Craft/ }));
      // Clicking selects visually…
      expect(screen.getByRole("radio", { name: /Craft/ })).toHaveAttribute(
        "aria-checked",
        "true",
      );

      // …and never commits on its own — a misclick is not an answer (no
      // auto-advance timer to flush).
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(onSubmit).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("disables Next until a row is selected, then a manual Next submits", () => {
    const onSubmit = vi.fn();
    render(
      <QuestionOptionsCard question="Pick" options={OPTIONS} onSubmit={onSubmit} />,
    );
    const next = screen.getByRole("button", { name: /next/i });
    expect(next).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: /Craft/ }));
    expect(next).toBeEnabled();

    // A manual Next cancels the pending auto-advance and submits exactly once.
    fireEvent.click(next);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ type: "option", value: "b" });
  });

  it("selects a row by number key", () => {
    render(<QuestionOptionsCard question="Pick" options={OPTIONS} />);
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "2" });
    expect(screen.getByRole("radio", { name: /Craft/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("submits the focused option on Enter", () => {
    const onSubmit = vi.fn();
    render(
      <QuestionOptionsCard question="Pick" options={OPTIONS} onSubmit={onSubmit} />,
    );
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "1" });
    fireEvent.keyDown(group, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith({ type: "option", value: "a" });
  });

  it("reveals an inline 'Other' field when picked and submits free text", () => {
    const onSubmit = vi.fn();
    render(
      <QuestionOptionsCard
        question="Pick"
        options={OPTIONS}
        allowOther
        onSubmit={onSubmit}
      />,
    );
    // The field is hidden until "Other" is chosen.
    expect(
      screen.queryByPlaceholderText("Type your own answer here"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Other/ }));
    const textarea = screen.getByPlaceholderText("Type your own answer here");
    expect(textarea).toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: "  my answer  " } });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onSubmit).toHaveBeenCalledWith({ type: "other", text: "my answer" });
  });

  it("does not auto-advance when 'Other' is picked; it waits for text", () => {
    vi.useFakeTimers();
    try {
      const onSubmit = vi.fn();
      render(
        <QuestionOptionsCard
          question="Pick"
          options={OPTIONS}
          allowOther
          onSubmit={onSubmit}
        />,
      );
      fireEvent.click(screen.getByRole("radio", { name: /Other/ }));
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(onSubmit).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("calls onSkip", () => {
    const onSkip = vi.fn();
    render(
      <QuestionOptionsCard question="Pick" options={OPTIONS} onSkip={onSkip} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /skip/i }));
    expect(onSkip).toHaveBeenCalled();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    render(
      <QuestionOptionsCard question="Pick" options={OPTIONS} onClose={onClose} />,
    );
    fireEvent.keyDown(screen.getByRole("radiogroup"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("resets typed 'Other' text after switching to a concrete option", () => {
    render(<QuestionOptionsCard question="Pick" options={OPTIONS} allowOther />);
    fireEvent.click(screen.getByRole("radio", { name: /Other/ }));
    const textarea = screen.getByPlaceholderText("Type your own answer here");
    fireEvent.change(textarea, { target: { value: "my note" } });
    expect(textarea).toHaveValue("my note");

    // Switching to a concrete option collapses the inline field…
    fireEvent.click(screen.getByRole("radio", { name: /Motion/ }));
    expect(
      screen.queryByPlaceholderText("Type your own answer here"),
    ).not.toBeInTheDocument();

    // …and re-opening "Other" shows an empty field.
    fireEvent.click(screen.getByRole("radio", { name: /Other/ }));
    expect(screen.getByPlaceholderText("Type your own answer here")).toHaveValue(
      "",
    );
  });

  it("multi-select toggles rows as checkboxes and submits the chosen values", () => {
    const onSubmit = vi.fn();
    render(
      <QuestionOptionsCard
        question="Pick"
        options={OPTIONS}
        multiple
        onSubmit={onSubmit}
      />,
    );
    const motion = screen.getByRole("checkbox", { name: /Motion/ });
    const craft = screen.getByRole("checkbox", { name: /Craft/ });
    fireEvent.click(motion);
    fireEvent.click(craft);
    expect(motion).toHaveAttribute("aria-checked", "true");
    expect(craft).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onSubmit).toHaveBeenCalledWith({
      type: "options",
      values: ["a", "b"],
    });
  });

  it("multi-select does not auto-advance on a pick", () => {
    vi.useFakeTimers();
    try {
      const onSubmit = vi.fn();
      render(
        <QuestionOptionsCard
          question="Pick"
          options={OPTIONS}
          multiple
          onSubmit={onSubmit}
        />,
      );
      fireEvent.click(screen.getByRole("checkbox", { name: /Motion/ }));
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(onSubmit).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("multi-select untoggles a row, and submits nothing when empty", () => {
    const onSubmit = vi.fn();
    render(
      <QuestionOptionsCard
        question="Pick"
        options={OPTIONS}
        multiple
        onSubmit={onSubmit}
      />,
    );
    const motion = screen.getByRole("checkbox", { name: /Motion/ });
    fireEvent.click(motion); // on
    fireEvent.click(motion); // off
    expect(motion).toHaveAttribute("aria-checked", "false");

    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("multi-select includes the 'Other' free text", () => {
    const onSubmit = vi.fn();
    render(
      <QuestionOptionsCard
        question="Pick"
        options={OPTIONS}
        multiple
        allowOther
        onSubmit={onSubmit}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: /Motion/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Other/ }));
    const textarea = screen.getByPlaceholderText("Type your own answer here");
    fireEvent.change(textarea, { target: { value: "custom" } });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onSubmit).toHaveBeenCalledWith({
      type: "options",
      values: ["a"],
      otherText: "custom",
    });
  });
});

describe("QuestionWizard", () => {
  const STEPS = [
    { id: "one", question: "First?", options: OPTIONS },
    { id: "two", question: "Second?", options: OPTIONS },
  ];

  it("advances through steps and completes with all answers", () => {
    const onComplete = vi.fn();
    render(<QuestionWizard steps={STEPS} onComplete={onComplete} />);

    expect(screen.getByText("First?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Motion/ }));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    // Now on step 2.
    expect(screen.getByText("Second?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Craft/ }));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    expect(onComplete).toHaveBeenCalledWith({
      one: { type: "option", value: "a" },
      two: { type: "option", value: "b" },
    });
  });

  it("shows Back only after the first step", () => {
    render(<QuestionWizard steps={STEPS} />);
    expect(screen.queryByRole("button", { name: /back/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Motion/ }));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.getByRole("button", { name: /back/i })).toBeInTheDocument();
  });

  it("settles on an ending card summarising the answers", () => {
    render(<QuestionWizard steps={STEPS} />);

    fireEvent.click(screen.getByRole("radio", { name: /Motion/ }));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    fireEvent.click(screen.getByRole("radio", { name: /Craft/ }));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.getByText("All set")).toBeInTheDocument();
    // Each question + chosen label is echoed in the summary.
    expect(screen.getByText("First?")).toBeInTheDocument();
    expect(screen.getByText("Second?")).toBeInTheDocument();
    expect(screen.getByText("Motion")).toBeInTheDocument();
    expect(screen.getByText("Craft")).toBeInTheDocument();
  });
});
