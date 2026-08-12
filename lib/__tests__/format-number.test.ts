import { describe, expect, it } from "vitest";
import { formatCompactNumber } from "@/lib/format-number";

describe("formatCompactNumber", () => {
  it("formats small and large values", () => {
    expect(formatCompactNumber(0)).toBe("0");
    expect(formatCompactNumber(950)).toBe("950");
    expect(formatCompactNumber(1_200)).toBe("1.2k");
    expect(formatCompactNumber(2_300_000)).toBe("2.3M");
  });
});
