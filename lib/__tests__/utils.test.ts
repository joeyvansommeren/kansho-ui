import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("merges and deduplicates tailwind classes", () => {
    expect(cn("px-2 py-1", "px-4", false && "hidden", "text-sm")).toBe("py-1 px-4 text-sm");
  });

  it("supports conditional object style values through clsx", () => {
    expect(cn("base", { active: true, disabled: false })).toBe("base active");
  });
});
