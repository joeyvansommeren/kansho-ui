import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HumanApprovalCard } from "@/components/agent/human-approval-card";

const baseProps = {
  agent: { name: "code-writer", initials: "CW" },
  action: "Apply migration 0042",
  urgency: "high" as const,
  diffLines: { added: 12, removed: 3 },
};

describe("HumanApprovalCard review-first footer", () => {
  it("leads with Review, then Approve, then Deny when a diff is reviewable", () => {
    render(
      <HumanApprovalCard
        {...baseProps}
        onReview={() => {}}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    const labels = screen
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(labels).toEqual(["Review diff", "Approve", "Deny"]);
  });

  it("gives Review the primary affordance and keeps Approve subordinate", () => {
    render(
      <HumanApprovalCard
        {...baseProps}
        onReview={() => {}}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Review diff" })).toHaveClass(
      "bg-primary",
    );
    // Approve must not outrank Review — it steps down to a bordered secondary.
    expect(screen.getByRole("button", { name: "Approve" })).not.toHaveClass(
      "bg-primary",
    );
  });

  it("promotes Approve to primary when no diff is reviewable", () => {
    render(
      <HumanApprovalCard {...baseProps} onApprove={() => {}} onDeny={() => {}} />,
    );
    expect(
      screen.queryByRole("button", { name: "Review diff" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Approve" })).toHaveClass(
      "bg-primary",
    );
  });

  it("fires onReview from the leading button", () => {
    const onReview = vi.fn();
    render(
      <HumanApprovalCard
        {...baseProps}
        onReview={onReview}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Review diff" }));
    expect(onReview).toHaveBeenCalled();
  });
});
