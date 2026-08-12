import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProviderOutageNotice } from "@/components/agent/provider-outage-notice";

describe("ProviderOutageNotice", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the variant default title and body", () => {
    render(<ProviderOutageNotice variant="busy" />);
    expect(screen.getByText("Service is busy")).toBeInTheDocument();
    expect(
      screen.getByText(/try again in a moment, or switch to a different model/i),
    ).toBeInTheDocument();
  });

  it("renders no action when onRetry is omitted", () => {
    render(<ProviderOutageNotice variant="busy" fallbackModel="Sonnet" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("labels the action with the fallback model", () => {
    render(
      <ProviderOutageNotice fallbackModel="Sonnet" onRetry={() => undefined} />,
    );
    expect(
      screen.getByRole("button", { name: /try again with sonnet/i }),
    ).toBeInTheDocument();
  });

  it("falls back to a plain Retry when no fallback model is given", () => {
    render(<ProviderOutageNotice variant="outage" onRetry={() => undefined} />);
    expect(screen.getByRole("button", { name: /^retry$/i })).toBeInTheDocument();
  });

  it("reveals details only after toggling View details", () => {
    render(
      <ProviderOutageNotice
        variant="rate-limited"
        details="HTTP 429 · retry-after: 45s"
      />,
    );
    expect(screen.queryByText(/HTTP 429/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    expect(screen.getByText(/HTTP 429/)).toBeInTheDocument();
  });

  it("counts down and enables retry at zero", () => {
    vi.useFakeTimers();
    render(
      <ProviderOutageNotice
        fallbackModel="Sonnet"
        retryAfter={2}
        onRetry={() => undefined}
      />,
    );

    const action = screen.getByRole("button", { name: /try again with sonnet/i });
    expect(action).toBeDisabled();
    expect(screen.getByText(/available in 0:02/)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(action).toBeEnabled();
    expect(screen.queryByText(/available in/)).not.toBeInTheDocument();
  });
});
