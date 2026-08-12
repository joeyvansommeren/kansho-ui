import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StreamingIndicator } from "@/components/agent/streaming-indicator";

describe("StreamingIndicator stalled state", () => {
  it("names a stalled stream 'Stalled' rather than 'Waiting'", () => {
    render(<StreamingIndicator state="stalled" />);
    expect(screen.getByText("Stalled")).toBeInTheDocument();
    expect(screen.queryByText("Waiting")).not.toBeInTheDocument();
  });

  it("still honours an explicit label override", () => {
    render(<StreamingIndicator state="stalled" label="No tokens for 30s" />);
    expect(screen.getByText("No tokens for 30s")).toBeInTheDocument();
  });
});
