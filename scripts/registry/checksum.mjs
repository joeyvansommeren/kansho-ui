import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { stableJson } from "./registry.mjs"

function sha256(content) {
  return createHash("sha256").update(content).digest("hex")
}

function releasePaths(root, version) {
  if (!/^v\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Invalid registry release version: ${version}`)
  }
  const directory = path.join(root, "public/r", version)
  return {
    latest: path.join(root, "public/r/kansho.json"),
    versioned: path.join(directory, "kansho.json"),
    checksums: path.join(directory, "checksums.json"),
  }
}

export function promoteRegistryVersion(root, version) {
  const paths = releasePaths(root, version)
  const latest = fs.readFileSync(paths.latest)

  if (fs.existsSync(paths.versioned)) {
    const existing = fs.readFileSync(paths.versioned)
    if (!existing.equals(latest)) {
      throw new Error(
        `${version}/kansho.json already exists with different bytes. ` +
          "Versioned registry payloads are immutable.",
      )
    }
  } else {
    fs.mkdirSync(path.dirname(paths.versioned), { recursive: true })
    fs.writeFileSync(paths.versioned, latest)
  }

  const checksumManifest = {
    version,
    algorithm: "sha256",
    files: { "kansho.json": sha256(latest) },
  }
  const expected = stableJson(checksumManifest)
  if (fs.existsSync(paths.checksums)) {
    if (fs.readFileSync(paths.checksums, "utf8") !== expected) {
      throw new Error(`${version}/checksums.json does not match the immutable payload.`)
    }
  } else {
    fs.writeFileSync(paths.checksums, expected)
  }

  return checksumManifest.files["kansho.json"]
}

export function verifyRegistryVersion(root, version) {
  const paths = releasePaths(root, version)
  const payload = fs.readFileSync(paths.versioned)
  const checksumManifest = JSON.parse(fs.readFileSync(paths.checksums, "utf8"))
  const expected = {
    version,
    algorithm: "sha256",
    files: { "kansho.json": sha256(payload) },
  }

  if (stableJson(checksumManifest) !== stableJson(expected)) {
    throw new Error(`${version} registry checksum verification failed.`)
  }
  return expected.files["kansho.json"]
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null
if (invokedPath === import.meta.url) {
  const [command, version = "v0.3.0"] = process.argv.slice(2)
  if (command === "promote") {
    const checksum = promoteRegistryVersion(process.cwd(), version)
    process.stdout.write(`Promoted ${version}/kansho.json (${checksum}).\n`)
  } else if (command === "verify") {
    const checksum = verifyRegistryVersion(process.cwd(), version)
    process.stdout.write(`Verified ${version}/kansho.json (${checksum}).\n`)
  } else {
    throw new Error("Usage: bun scripts/registry/checksum.mjs <promote|verify> [version]")
  }
}
