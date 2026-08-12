import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { registryItemSchema, registrySchema } from "shadcn/schema"
import { beforeAll, describe, expect, it } from "vitest"

import {
  buildRegistryManifest,
  collectPublicPack,
  parseThemeCss,
  validateRegistryPayload,
} from "../registry.mjs"

const ROOT = path.resolve(__dirname, "../../..")
const RELEASE_VERSIONS = ["v0.2.0", "v0.3.0"] as const

function readJson(filePath: string) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"))
}

describe("the public Kansho registry", () => {
  let manifest: ReturnType<typeof buildRegistryManifest>
  let pack: ReturnType<typeof collectPublicPack>

  beforeAll(() => {
    manifest = buildRegistryManifest(ROOT)
    pack = collectPublicPack(ROOT)
  })

  it("exposes exactly one complete full-pack item", () => {
    expect(registrySchema.parse(manifest)).toEqual(manifest)
    expect(manifest.items).toHaveLength(1)
    expect(manifest.items[0]).toMatchObject({
      name: "kansho",
      type: "registry:block",
    })
    expect(manifest.items.map((item) => item.name)).toEqual(["kansho"])
  })

  it("starts with all 219 catalogue components and closes every local import", () => {
    expect(pack.catalogueFiles).toHaveLength(219)
    expect(new Set(pack.catalogueFiles).size).toBe(219)
    expect(pack.files).toEqual([...pack.files].sort())
    expect(pack.unresolvedLocalImports).toEqual([])
    expect(pack.files).toEqual(expect.arrayContaining(pack.catalogueFiles))
    expect(pack.files).toEqual(expect.arrayContaining([
      "components/agent/status-meta.ts",
      "components/agent/status-types.ts",
      "components/ui/tone.ts",
      "lib/edge-key.ts",
      "public/workflow-grid.svg",
    ]))
    expect(pack.files).not.toContain("lib/utils.ts")
    expect(pack.files).not.toContain("lib/foundation-documentation.ts")
    expect(pack.files).not.toContain("lib/agent-experience-documentation.ts")
    expect(pack.files).not.toContain("lib/operational-documentation.ts")
  })

  it("declares every directly imported external package", () => {
    const declaredNames = new Set(
      manifest.items[0].dependencies?.map((specifier) => {
        if (specifier.startsWith("@")) {
          return specifier.split("@").slice(0, 2).join("@")
        }
        return specifier.split("@")[0]
      }),
    )

    expect([...pack.externalPackages].sort()).toEqual([...declaredNames].sort())
  })

  it("rejects missing files, placeholder content, and forbidden payload paths", () => {
    const item = registryItemSchema.parse(manifest.items[0])
    const forbidden = /(^|\/)(__tests__|\.github|\.agents|\.claude|app|docs|screenshots)(\/|$)|\.(?:test|spec)\.[^.]+$/

    for (const file of item.files ?? []) {
      const sourcePath = path.join(ROOT, file.path)
      expect(fs.existsSync(sourcePath), file.path).toBe(true)
      expect(file.path, file.path).not.toMatch(forbidden)
      expect(fs.readFileSync(sourcePath, "utf8"), file.path).not.toContain("// File not found:")
    }
  })

  it("embeds every expected file in the generated latest payload", () => {
    const payload = registryItemSchema.parse(
      readJson(path.join(ROOT, "public/r/kansho.json")),
    )

    expect(payload.files).toHaveLength(pack.files.length)
    expect(payload.files?.map((file) => file.path)).toEqual(pack.files)
    expect(validateRegistryPayload(payload)).toEqual({
      unresolvedLocalImports: [],
      undeclaredExternalPackages: [],
    })
    for (const file of payload.files ?? []) {
      expect(file.content, file.path).toBeTypeOf("string")
      expect(file.content, file.path).not.toContain("// File not found:")
    }
  })

  it("carries the complete light, dark, variant, utility, keyframe, and reduced-motion theme", () => {
    const source = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8")
    const theme = parseThemeCss(source)
    const serialized = JSON.stringify(theme)

    expect(theme.cssVars.light).toHaveProperty("kit-color-canvas")
    expect(theme.cssVars.dark).toHaveProperty("kit-color-canvas")
    expect(theme.cssVars.theme).toHaveProperty("color-canvas")
    for (const variables of Object.values(theme.cssVars)) {
      expect(Object.keys(variables).some((name) => name.startsWith("--"))).toBe(false)
    }
    expect(theme.css).toHaveProperty('[data-theme="dark"]')
    expect(Object.keys(theme.css).some((key) => key.startsWith("@custom-variant dark"))).toBe(true)

    for (const feature of source.match(/@(utility|keyframes)\s+[\w-]+/g) ?? []) {
      expect(serialized, feature).toContain(feature)
    }
    expect(serialized).toContain("@media (prefers-reduced-motion: reduce)")
    expect(serialized).toContain("none !important")
  })

  it("builds byte-identical static output twice with the pinned CLI", () => {
    const first = fs.mkdtempSync(path.join(os.tmpdir(), "kansho-registry-a-"))
    const second = fs.mkdtempSync(path.join(os.tmpdir(), "kansho-registry-b-"))

    try {
      execFileSync(path.join(ROOT, "node_modules/.bin/shadcn"), [
        "build",
        "registry.json",
        "--cwd",
        ROOT,
        "--output",
        first,
      ])
      execFileSync(path.join(ROOT, "node_modules/.bin/shadcn"), [
        "build",
        "registry.json",
        "--cwd",
        ROOT,
        "--output",
        second,
      ])

      expect(fs.readFileSync(path.join(first, "registry.json"))).toEqual(
        fs.readFileSync(path.join(second, "registry.json")),
      )
      expect(fs.readFileSync(path.join(first, "kansho.json"))).toEqual(
        fs.readFileSync(path.join(second, "kansho.json")),
      )
    } finally {
      fs.rmSync(first, { recursive: true, force: true })
      fs.rmSync(second, { recursive: true, force: true })
    }
  }, 30_000)

  it("keeps the versioned payload immutable and checksummed", () => {
    const releases = RELEASE_VERSIONS.map((version) => {
      const item = path.join(ROOT, `public/r/${version}/kansho.json`)
      const checksums = path.join(ROOT, `public/r/${version}/checksums.json`)
      const before = fs.readFileSync(item)
      const actual = createHash("sha256").update(before).digest("hex")

      expect(readJson(checksums)).toEqual({
        version,
        algorithm: "sha256",
        files: { "kansho.json": actual },
      })
      expect(registryItemSchema.parse(readJson(item)).name).toBe("kansho")
      return { item, before }
    })

    execFileSync(path.join(ROOT, "node_modules/.bin/shadcn"), [
      "build",
      "registry.json",
      "--cwd",
      ROOT,
    ])

    for (const release of releases) {
      expect(fs.readFileSync(release.item)).toEqual(release.before)
    }
  }, 30_000)

  it("replaces the handwritten registry and runtime filesystem route", () => {
    expect(fs.existsSync(path.join(ROOT, "registry/index.ts"))).toBe(false)
    expect(fs.existsSync(path.join(ROOT, "app/r/[name]/route.ts"))).toBe(false)
  })
})
