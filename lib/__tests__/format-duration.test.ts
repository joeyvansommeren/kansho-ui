import { describe, expect, it } from "vitest";
import { formatDurationShort } from "@/lib/format-duration";

describe("formatDurationShort", () => {
  it("returns placeholder for undefined values", () => {
    expect(formatDurationShort(undefined)).toBe("—");
  });

  it("formats seconds for sub-minute values", () => {
    expect(formatDurationShort(2_450)).toBe("2.5s");
    expect(formatDurationShort(59_900)).toBe("60s");
  });

  it("formats minutes and seconds for minute-scale values", () => {
    expect(formatDurationShort(60_000)).toBe("1m 0s");
    expect(formatDurationShort(125_000)).toBe("2m 5s");
  });
});
