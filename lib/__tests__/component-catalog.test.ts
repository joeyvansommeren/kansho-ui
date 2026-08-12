import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { describe, expect, it } from "vitest";

import { getComponentCatalog } from "@/lib/component-catalog";

describe("getComponentCatalog", () => {
  it("separates public components, supporting source, and docs scaffolding", () => {
    const catalog = getComponentCatalog();

    expect(catalog.families.map((family) => family.key)).not.toContain("playground");
    expect(catalog.sourceCount).toBe(219);
    expect(catalog.componentCount).toBe(214);
    expect(catalog.supportingSourceCount).toBe(5);
    expect(catalog.familyCount).toBe(16);
  });

  it("reads the catalogue and routes from the requested repository root", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "kansho-catalog-"));

    try {
      fs.mkdirSync(path.join(root, "app/components/sample"), {
        recursive: true,
      });
      fs.writeFileSync(
        path.join(root, "COMPONENTS.md"),
        [
          "| `ui/` | Fixture primitives |",
          "",
          "## components/ui/",
          "",
          "| `sample.tsx` | `Sample` | Fixture component. |",
        ].join("\n"),
      );
      fs.writeFileSync(
        path.join(root, "app/components/sample/page.tsx"),
        "export default function Page() { return null; }\n",
      );

      const catalog = getComponentCatalog(root);

      expect(catalog.sourceCount).toBe(1);
      expect(catalog.families[0]?.entries[0]?.href).toBe("/components/sample");
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
