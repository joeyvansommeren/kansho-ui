import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Time } from "@/components/ui/time";

describe("Time", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("exposes a machine-readable dateTime and an absolute title after mount", () => {
    const iso = "2026-05-01T12:00:00.000Z";
    const { container } = render(<Time value={iso} />);
    const el = container.querySelector("time");
    expect(el).not.toBeNull();
    expect(el).toHaveAttribute("datetime", iso);
    // Hydration safety: the tooltip is locale-dependent, so it must be absent
    // on the server-identical first paint and appear once the mount tick runs.
    expect(el?.getAttribute("title")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(el?.getAttribute("title")).toBeTruthy();
  });

  it("ticks to a live relative label after mount", () => {
    const now = new Date("2026-05-01T12:00:00.000Z").getTime();
    vi.setSystemTime(now);
    render(<Time value={now - 5000} />);
    // The first tick is scheduled just after mount; run it.
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText("5s ago")).toBeInTheDocument();
  });

  it("falls back to an absolute date for values older than a day", () => {
    const now = new Date("2026-05-10T12:00:00.000Z").getTime();
    vi.setSystemTime(now);
    render(<Time value={now - 5 * 24 * 60 * 60 * 1000} />);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText(/May/)).toBeInTheDocument();
  });
});
