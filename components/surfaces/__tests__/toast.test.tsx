import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toast, Toaster, useToast } from "@/components/surfaces/toast";

describe("Toast (presentational)", () => {
  it("renders title, description, and a tone status icon", () => {
    const { container } = render(
      <Toast tone="success" title="Run completed" description="Finished in 4m" />,
    );

    expect(screen.getByText("Run completed")).toBeInTheDocument();
    expect(screen.getByText("Finished in 4m")).toBeInTheDocument();
    // Leading status icon carries the tone tint — icon + text, never colour-only.
    expect(container.querySelector("svg.text-success-strong")).toBeTruthy();
  });

  it("uses role=alert for danger/warning and role=status otherwise", () => {
    const { rerender } = render(<Toast tone="danger" title="Deploy failed" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // Warning matches Alert's urgency contract: assertive, same as danger.
    rerender(<Toast tone="warning" title="Rate limit near" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    rerender(<Toast tone="success" title="Deploy ok" />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("fires the action callback", () => {
    const onClick = vi.fn();
    render(
      <Toast title="Task archived" action={{ label: "Undo", onClick }} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders the dismiss button only when onDismiss is provided and fires it", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Toast title="No dismiss" />);
    expect(screen.queryByRole("button", { name: "Dismiss" })).toBeNull();

    rerender(<Toast title="Dismissable" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

function Trigger({ options }: { options: Parameters<ReturnType<typeof useToast>["toast"]>[0] }) {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast(options)}>
      fire
    </button>
  );
}

describe("Toaster + useToast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("auto-dismisses after the duration", () => {
    vi.useFakeTimers();
    render(
      <Toaster>
        <Trigger options={{ title: "Saved", duration: 1000 }} />
      </Toaster>,
    );

    act(() => {
      fireEvent.click(screen.getByText("fire"));
    });
    expect(screen.getByText("Saved")).toBeInTheDocument();

    // Two-phase removal: at the duration the toast starts its exit
    // choreography (still mounted, hidden from the accessibility tree);
    // the unmount follows once the exit transition has settled.
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const exitingToast = screen.getByText("Saved").closest("[data-toast-item]");
    expect(exitingToast).toHaveAttribute("data-exiting");
    expect(exitingToast).toHaveAttribute("aria-hidden", "true");

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("pauses the auto-dismiss timer while hovered", () => {
    vi.useFakeTimers();
    render(
      <Toaster>
        <Trigger options={{ title: "Saved", duration: 1000 }} />
      </Toaster>,
    );

    act(() => {
      fireEvent.click(screen.getByText("fire"));
    });

    const toast = screen.getByText("Saved").closest("[role='status']");
    expect(toast).toBeTruthy();
    // The hover-pause handlers live on the card wrapper, which also owns
    // the stack gap — hovering the gap keeps the pause alive.
    const wrapper = toast!.closest("[data-toast-item]")!;

    // Halfway through, then hover: the clock should stop.
    act(() => {
      vi.advanceTimersByTime(500);
      fireEvent.mouseEnter(wrapper);
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText("Saved")).toBeInTheDocument();

    // Leaving resumes; commit the resume before advancing so the effect can
    // reschedule the remaining ~500ms, which then elapses (plus the exit
    // transition window before the unmount).
    act(() => {
      fireEvent.mouseLeave(wrapper);
    });
    act(() => {
      vi.advanceTimersByTime(600);
    });
    // The exit-unmount timer is scheduled by an effect after the dismiss
    // lands, so it needs its own advance window.
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("keeps a persistent (Infinity) toast until dismissed", () => {
    vi.useFakeTimers();
    render(
      <Toaster>
        <Trigger options={{ title: "Persistent", duration: Infinity }} />
      </Toaster>,
    );

    act(() => {
      fireEvent.click(screen.getByText("fire"));
    });
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(screen.getByText("Persistent")).toBeInTheDocument();

    // Dismissing starts the exit; the unmount lands after the transition.
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByText("Persistent")).toBeNull();
  });

  it("caps the viewport at three visible toasts, dropping the oldest evictable", () => {
    render(
      <Toaster>
        <Trigger options={{ title: "single", duration: 5000 }} />
      </Toaster>,
    );

    const fire = screen.getByText("fire");
    // Fire four; the first should fall out of the viewport.
    for (let i = 0; i < 4; i++) {
      act(() => {
        fireEvent.click(fire);
      });
    }

    // Each fire renders an identical "single" toast, so count the rendered
    // status regions rather than distinct text.
    expect(screen.getAllByRole("status")).toHaveLength(3);
  });

  it("never evicts a persistent or action-carrying toast to make room", () => {
    vi.useFakeTimers();
    render(
      <Toaster>
        <Trigger
          options={{
            title: "undoable",
            duration: Infinity,
            action: { label: "Undo", onClick: () => undefined },
          }}
        />
        <Trigger options={{ title: "plain", duration: 5000 }} />
      </Toaster>,
    );

    const [fireProtected, firePlain] = screen.getAllByText("fire");
    act(() => {
      fireEvent.click(fireProtected);
    });
    // Four newer plain toasts arrive; only evictable ones may rotate out.
    for (let i = 0; i < 4; i++) {
      act(() => {
        fireEvent.click(firePlain);
      });
    }
    // Let the evicted toasts finish their exit choreography and unmount.
    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(screen.getByText("undoable")).toBeInTheDocument();
    expect(screen.getAllByText("plain")).toHaveLength(2);
  });
});
