import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../..");
const README = readFileSync(path.join(ROOT, "README.md"), "utf8");
const CHANGELOG = readFileSync(path.join(ROOT, "CHANGELOG.md"), "utf8");
const PACKAGE = JSON.parse(
  readFileSync(path.join(ROOT, "package.json"), "utf8"),
) as { version: string; private: boolean };

describe("public release documentation", () => {
  it("documents the complete installable pack", () => {
    expect(README).toContain("214 public components");
    expect(README).toContain("230 source files");
    expect(README).toContain(
      "npx shadcn@4.16.2 add https://components.getkansho.com/r/kansho.json",
    );
    expect(README).toContain(
      "npx shadcn@4.16.2 init --base radix --preset nova",
    );
    expect(README).not.toMatch(/eight agent-concept packs/i);
    expect(README).not.toMatch(/available packs/i);
    expect(README).not.toContain("docs.usekansho.com/r/");
    expect(README).not.toContain("shadcn@latest");
  });

  it("records the release represented by the immutable registry artifact", () => {
    expect(PACKAGE.version).toBe("0.3.0");
    expect(PACKAGE.private).toBe(true);
    expect(CHANGELOG).toContain("## [0.3.0] — 2026-08-12");
    expect(CHANGELOG).toContain("One complete registry pack");
  });

  it("does not publish retired install or internal release guides", () => {
    expect(existsSync(path.join(ROOT, "docs/copy-a-component.md"))).toBe(false);
    expect(existsSync(path.join(ROOT, "docs/clean-root-release.md"))).toBe(
      false,
    );
  });

  it("keeps private provenance and project fixtures out of the tracked tree", () => {
    const trackedFiles = execFileSync("git", ["ls-files", "-z"], {
      cwd: ROOT,
    })
      .toString("utf8")
      .split("\0")
      .filter(Boolean);
    const denied = [
      ["inter", "fere"],
      ["eleven", "labs"],
      ["platform", "-api"],
      ["@", "xfa.tech"],
      ["mac-mini", "-fund"],
      ["claude", "-personal"],
      ["/", "Users", "/"],
      ["Ob", "sidian"],
      ["Osa", "ka"],
      ["sk", "_live_"],
      ["sk", "_test_"],
    ].map((parts) => parts.join("").toLowerCase());

    for (const filePath of trackedFiles) {
      const source = readFileSync(path.join(ROOT, filePath), "utf8").toLowerCase();
      for (const phrase of denied) {
        expect(source, `${filePath}: ${phrase}`).not.toContain(phrase);
      }
    }
  });
});
