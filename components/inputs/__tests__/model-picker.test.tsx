import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ModelPicker,
  type ModelPickerOption,
} from "@/components/inputs/model-picker";
import { TooltipProvider } from "@/components/ui/tooltip";

const OPTIONS: ModelPickerOption[] = [
  {
    id: "opus",
    label: "Claude Opus 4.8",
    provider: "anthropic",
    effort: "High",
    pricingHint: "$5 / $25 per MTok",
  },
  {
    id: "sonnet",
    label: "Claude Sonnet 4.6",
    provider: "anthropic",
    pricingHint: "$3 / $15 per MTok",
  },
  {
    id: "gpt",
    label: "GPT-5.5",
    provider: "openai",
    group: "Specialist",
    tag: "limited budget",
    disabled: true,
    disabledReason: "Available when GPT-5.5 lands",
  },
];

function renderPicker(props: Partial<React.ComponentProps<typeof ModelPicker>> = {}) {
  const onChange = vi.fn();
  render(
    <TooltipProvider>
      <ModelPicker
        options={OPTIONS}
        value="opus"
        onChange={onChange}
        {...props}
      />
    </TooltipProvider>,
  );
  return { onChange };
}

describe("ModelPicker", () => {
  it("shows the selected option's label on the trigger", () => {
    renderPicker();
    expect(screen.getByText("Claude Opus 4.8")).toBeInTheDocument();
  });

  it("renders options, group heading, and group tag when open", () => {
    renderPicker({ defaultOpen: true });
    expect(screen.getByText("Claude Sonnet 4.6")).toBeInTheDocument();
    expect(screen.getByText("GPT-5.5")).toBeInTheDocument();
    expect(screen.getByText("Specialist")).toBeInTheDocument();
    expect(screen.getByText("limited budget")).toBeInTheDocument();
  });

  it("calls onChange with the option id when an enabled option is selected", () => {
    const { onChange } = renderPicker({ defaultOpen: true });
    fireEvent.click(screen.getByText("Claude Sonnet 4.6"));
    expect(onChange).toHaveBeenCalledWith("sonnet");
  });

  it("does not select a disabled option", () => {
    const { onChange } = renderPicker({ defaultOpen: true });
    const disabled = screen.getByRole("menuitem", { name: /GPT-5\.5/ });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(disabled);
    expect(onChange).not.toHaveBeenCalled();
  });
});
