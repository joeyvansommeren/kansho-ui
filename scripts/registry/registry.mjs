import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import ts from "typescript"

const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json"
const PUBLIC_ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json"
const FORBIDDEN_PACK_PATH = /(^|\/)(__tests__|\.github|\.agents|\.claude|app|docs|screenshots)(\/|$)|\.(?:test|spec)\.[^.]+$/
const SOURCE_EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", ".css"]
const INDEX_EXTENSIONS = ["index.ts", "index.tsx", "index.js", "index.jsx"]
const SHADCN_SCAFFOLD_MODULES = new Set(["@/lib/utils"])

function normalizePath(filePath) {
  return filePath.split(path.sep).join("/")
}

export function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`
}

export function readCatalogueComponentPaths(root) {
  const catalogue = fs.readFileSync(path.join(root, "COMPONENTS.md"), "utf8")
  const files = []
  let family = null

  for (const line of catalogue.split("\n")) {
    const familyMatch = line.match(/^## components\/([^/]+)\/$/)
    if (familyMatch) {
      family = familyMatch[1]
      continue
    }
    if (line.startsWith("## ")) {
      family = null
      continue
    }

    const fileMatch = line.match(/^\| `([^`]+\.(?:tsx?|css))` \|/)
    if (fileMatch && family && family !== "playground") {
      files.push(`components/${family}/${fileMatch[1]}`)
    }
  }

  if (files.length !== 219) {
    throw new Error(
      `Expected 219 public catalogue component sources, found ${files.length}. ` +
        "Classify catalogue changes before rebuilding the public pack.",
    )
  }
  if (new Set(files).size !== files.length) {
    throw new Error("COMPONENTS.md contains duplicate public source entries.")
  }

  return files
}

function sourceKind(filePath) {
  if (filePath.endsWith(".tsx")) return ts.ScriptKind.TSX
  if (filePath.endsWith(".jsx")) return ts.ScriptKind.JSX
  if (filePath.endsWith(".js")) return ts.ScriptKind.JS
  return ts.ScriptKind.TS
}

function readModuleSpecifiers(filePath, content) {
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
    sourceKind(filePath),
  )
  const specifiers = new Set()

  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteralLike(node.moduleSpecifier)
    ) {
      specifiers.add(node.moduleSpecifier.text)
    }
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === "require")) &&
      node.arguments.length === 1 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      specifiers.add(node.arguments[0].text)
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return [...specifiers]
}

function packageName(moduleSpecifier) {
  if (moduleSpecifier.startsWith("node:")) return null
  if (moduleSpecifier.startsWith("@")) {
    return moduleSpecifier.split("/").slice(0, 2).join("/")
  }
  return moduleSpecifier.split("/")[0]
}

function dependencyName(dependencySpecifier) {
  if (dependencySpecifier.startsWith("@")) {
    return dependencySpecifier.match(/^(@[^/]+\/[^@/]+)/)?.[1]
  }
  return dependencySpecifier.match(/^([^@/]+)/)?.[1]
}

function resolveLocalModule(root, fromFile, moduleSpecifier) {
  let unresolvedPath
  if (moduleSpecifier.startsWith("@/")) {
    unresolvedPath = path.join(root, moduleSpecifier.slice(2))
  } else if (moduleSpecifier.startsWith(".")) {
    unresolvedPath = path.resolve(root, path.dirname(fromFile), moduleSpecifier)
  } else {
    return null
  }

  for (const extension of SOURCE_EXTENSIONS) {
    const candidate = `${unresolvedPath}${extension}`
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return normalizePath(path.relative(root, candidate))
    }
  }
  for (const indexFile of INDEX_EXTENSIONS) {
    const candidate = path.join(unresolvedPath, indexFile)
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return normalizePath(path.relative(root, candidate))
    }
  }

  return undefined
}

function publicAssetReferences(content) {
  const assets = new Set()
  const assetPattern = /["'`](\/[A-Za-z0-9_./-]+\.(?:svg|png|jpe?g|webp|gif))["'`]/g
  let match
  while ((match = assetPattern.exec(content))) {
    assets.add(`public/${match[1].slice(1)}`)
  }
  return [...assets]
}

export function collectPublicPack(root) {
  const catalogueFiles = readCatalogueComponentPaths(root)
  const pending = [...catalogueFiles]
  const files = new Set(catalogueFiles)
  const externalPackages = new Set(["clsx", "tailwind-merge", "tw-animate-css"])
  const unresolvedLocalImports = []

  while (pending.length > 0) {
    const filePath = pending.shift()
    const absolutePath = path.join(root, filePath)
    if (!fs.existsSync(absolutePath)) {
      unresolvedLocalImports.push(`${filePath} (file is missing)`)
      continue
    }

    const content = fs.readFileSync(absolutePath, "utf8")
    if (/\.(?:tsx?|jsx?)$/.test(filePath)) {
      for (const moduleSpecifier of readModuleSpecifiers(filePath, content)) {
        if (moduleSpecifier.startsWith("@/") || moduleSpecifier.startsWith(".")) {
          if (SHADCN_SCAFFOLD_MODULES.has(moduleSpecifier)) continue
          const resolved = resolveLocalModule(root, filePath, moduleSpecifier)
          if (!resolved) {
            unresolvedLocalImports.push(`${filePath}: ${moduleSpecifier}`)
            continue
          }
          if (!files.has(resolved)) {
            files.add(resolved)
            pending.push(resolved)
          }
          continue
        }

        const dependency = packageName(moduleSpecifier)
        if (dependency) externalPackages.add(dependency)
      }
    }

    for (const assetPath of publicAssetReferences(content)) {
      if (!fs.existsSync(path.join(root, assetPath))) {
        unresolvedLocalImports.push(`${filePath}: /${assetPath.slice("public/".length)}`)
      } else {
        files.add(assetPath)
      }
    }
  }

  const sortedFiles = [...files].sort()
  const forbiddenFiles = sortedFiles.filter((filePath) => FORBIDDEN_PACK_PATH.test(filePath))
  if (forbiddenFiles.length > 0) {
    throw new Error(`Forbidden public pack paths:\n${forbiddenFiles.join("\n")}`)
  }

  return {
    catalogueFiles,
    files: sortedFiles,
    externalPackages,
    unresolvedLocalImports: unresolvedLocalImports.sort(),
  }
}

function resolvePayloadModule(fromFile, moduleSpecifier, payloadPaths) {
  let unresolvedPath
  if (moduleSpecifier.startsWith("@/")) {
    unresolvedPath = moduleSpecifier.slice(2)
  } else if (moduleSpecifier.startsWith(".")) {
    unresolvedPath = normalizePath(path.join(path.dirname(fromFile), moduleSpecifier))
  } else {
    return null
  }

  for (const extension of SOURCE_EXTENSIONS) {
    const candidate = `${unresolvedPath}${extension}`
    if (payloadPaths.has(candidate)) return candidate
  }
  for (const indexFile of INDEX_EXTENSIONS) {
    const candidate = `${unresolvedPath}/${indexFile}`
    if (payloadPaths.has(candidate)) return candidate
  }
  return undefined
}

export function validateRegistryPayload(payload) {
  const payloadPaths = new Set((payload.files ?? []).map((file) => file.path))
  const declaredDependencies = new Set(
    (payload.dependencies ?? []).map(dependencyName).filter(Boolean),
  )
  const unresolvedLocalImports = []
  const undeclaredExternalPackages = new Set()

  for (const file of payload.files ?? []) {
    if (!file.content || !/\.(?:tsx?|jsx?)$/.test(file.path)) continue

    for (const moduleSpecifier of readModuleSpecifiers(file.path, file.content)) {
      if (moduleSpecifier.startsWith("@/") || moduleSpecifier.startsWith(".")) {
        if (SHADCN_SCAFFOLD_MODULES.has(moduleSpecifier)) continue
        if (!resolvePayloadModule(file.path, moduleSpecifier, payloadPaths)) {
          unresolvedLocalImports.push(`${file.path}: ${moduleSpecifier}`)
        }
        continue
      }

      const dependency = packageName(moduleSpecifier)
      if (dependency && !declaredDependencies.has(dependency)) {
        undeclaredExternalPackages.add(dependency)
      }
    }

    for (const assetPath of publicAssetReferences(file.content)) {
      if (!payloadPaths.has(assetPath)) {
        unresolvedLocalImports.push(`${file.path}: /${assetPath.slice("public/".length)}`)
      }
    }
  }

  return {
    unresolvedLocalImports: unresolvedLocalImports.sort(),
    undeclaredExternalPackages: [...undeclaredExternalPackages].sort(),
  }
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "")
}

function findControl(text, start, controls) {
  let quote = null
  let parentheses = 0
  let brackets = 0

  for (let index = start; index < text.length; index += 1) {
    const character = text[index]
    if (quote) {
      if (character === "\\") index += 1
      else if (character === quote) quote = null
      continue
    }
    if (character === '"' || character === "'") {
      quote = character
      continue
    }
    if (character === "(") parentheses += 1
    else if (character === ")") parentheses -= 1
    else if (character === "[") brackets += 1
    else if (character === "]") brackets -= 1
    else if (parentheses === 0 && brackets === 0 && controls.has(character)) return index
  }

  return -1
}

function findMatchingBrace(text, openIndex) {
  let depth = 1
  let quote = null

  for (let index = openIndex + 1; index < text.length; index += 1) {
    const character = text[index]
    if (quote) {
      if (character === "\\") index += 1
      else if (character === quote) quote = null
      continue
    }
    if (character === '"' || character === "'") quote = character
    else if (character === "{") depth += 1
    else if (character === "}") {
      depth -= 1
      if (depth === 0) return index
    }
  }

  throw new Error("Unclosed CSS block in app/globals.css.")
}

function normalizeCssWhitespace(value) {
  return value.trim().replace(/\s+/g, " ")
}

function addUniqueCssEntry(result, key, value) {
  if (Object.hasOwn(result, key)) {
    throw new Error(`Duplicate CSS rule cannot be represented safely: ${key}`)
  }
  result[key] = value
}

function parseDeclarations(block) {
  const declarations = {}
  let start = 0

  while (start < block.length) {
    const semicolon = findControl(block, start, new Set([";"]))
    const end = semicolon === -1 ? block.length : semicolon
    const declaration = block.slice(start, end).trim()
    start = semicolon === -1 ? block.length : semicolon + 1
    if (!declaration) continue

    const colon = findControl(declaration, 0, new Set([":"]))
    if (colon === -1) {
      throw new Error(`Invalid CSS declaration: ${declaration}`)
    }
    const property = declaration.slice(0, colon).trim()
    const value = normalizeCssWhitespace(declaration.slice(colon + 1))
    addUniqueCssEntry(declarations, property, value)
  }

  return declarations
}

function blockContainsNestedRules(block) {
  return findControl(block, 0, new Set(["{"])) !== -1
}

function parseCssNodes(css) {
  const result = {}
  let start = 0

  while (start < css.length) {
    while (/\s/.test(css[start] ?? "")) start += 1
    if (start >= css.length) break

    const control = findControl(css, start, new Set(["{", ";"]))
    if (control === -1) {
      if (css.slice(start).trim()) throw new Error(`Unparsed CSS: ${css.slice(start).trim()}`)
      break
    }

    const header = normalizeCssWhitespace(css.slice(start, control))
    if (css[control] === ";") {
      if (header !== '@import "tailwindcss"') addUniqueCssEntry(result, header, {})
      start = control + 1
      continue
    }

    const close = findMatchingBrace(css, control)
    const block = css.slice(control + 1, close)
    const value = blockContainsNestedRules(block) ? parseCssNodes(block) : parseDeclarations(block)
    addUniqueCssEntry(result, header, value)
    start = close + 1
  }

  return result
}

export function parseThemeCss(source) {
  const css = parseCssNodes(stripCssComments(source))
  const lightRule = css[":root"] ?? {}
  const darkSelector = ':root.dark, [data-theme="dark"]'
  const darkRule = css[darkSelector] ?? {}
  const themeRule = css["@theme inline"] ?? {}
  const light = {}
  const dark = {}
  const theme = {}
  const registryVariableName = (property) => property.replace(/^--/, "")

  for (const [property, value] of Object.entries(lightRule)) {
    if (property.startsWith("--")) light[registryVariableName(property)] = value
  }
  for (const [property, value] of Object.entries(darkRule)) {
    if (property.startsWith("--")) dark[registryVariableName(property)] = value
  }
  for (const [property, value] of Object.entries(themeRule)) {
    if (property.startsWith("--")) theme[registryVariableName(property)] = value
  }

  css[":root"] = Object.fromEntries(
    Object.entries(lightRule).filter(([property]) => !property.startsWith("--")),
  )
  css[darkSelector] = Object.fromEntries(
    Object.entries(darkRule).filter(([property]) => !property.startsWith("--")),
  )
  css['[data-theme="dark"]'] = dark
  delete css["@theme inline"]

  return { css, cssVars: { theme, light, dark } }
}

function dependencySpecifier(name, packageJson) {
  const version = packageJson.dependencies?.[name] ?? packageJson.devDependencies?.[name]
  if (!version) {
    throw new Error(`Public component source imports undeclared package: ${name}`)
  }
  return `${name}@${version}`
}

function registryFile(filePath) {
  if (filePath.startsWith("components/ui/")) {
    return {
      path: filePath,
      type: "registry:ui",
      target: `@ui/${filePath.slice("components/ui/".length)}`,
    }
  }
  if (filePath.startsWith("components/")) {
    return {
      path: filePath,
      type: "registry:component",
      target: `@components/${filePath.slice("components/".length)}`,
    }
  }
  if (filePath.startsWith("lib/")) {
    return {
      path: filePath,
      type: "registry:lib",
      target: `@lib/${filePath.slice("lib/".length)}`,
    }
  }
  if (filePath.startsWith("public/")) {
    return {
      path: filePath,
      type: "registry:file",
      target: `~/${filePath}`,
    }
  }
  throw new Error(`Unclassified registry file: ${filePath}`)
}

function buildRegistryManifestFromPack(root, pack) {
  if (pack.unresolvedLocalImports.length > 0) {
    throw new Error(`Unresolved public pack imports:\n${pack.unresolvedLocalImports.join("\n")}`)
  }

  const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
  const dependencies = [...pack.externalPackages]
    .sort()
    .map((name) => dependencySpecifier(name, packageJson))
  const themeSource = fs.readFileSync(path.join(root, "app/globals.css"), "utf8")
  const theme = parseThemeCss(themeSource)

  return {
    $schema: REGISTRY_SCHEMA,
    name: "kansho",
    homepage: "https://components.getkansho.com",
    items: [
      {
        $schema: PUBLIC_ITEM_SCHEMA,
        name: "kansho",
        type: "registry:block",
        title: "Kansho UI",
        description:
          "The complete Kansho UI component pack for agentic products, including primitives, workflows, operations, and theme behavior.",
        author: "Joey van Sommeren <https://joeyvansommeren.com>",
        dependencies,
        files: pack.files.map(registryFile),
        cssVars: theme.cssVars,
        css: theme.css,
        docs:
          "Kansho installs as one complete pack. See https://components.getkansho.com/components for component documentation.",
      },
    ],
  }
}

export function buildRegistryManifest(root) {
  return buildRegistryManifestFromPack(root, collectPublicPack(root))
}

export function writeRegistryManifest(root) {
  const pack = collectPublicPack(root)
  const manifest = buildRegistryManifestFromPack(root, pack)
  const destination = path.join(root, "registry.json")
  const content = stableJson(manifest)
  if (!fs.existsSync(destination) || fs.readFileSync(destination, "utf8") !== content) {
    fs.writeFileSync(destination, content)
  }

  return {
    componentCount: pack.catalogueFiles.length,
    fileCount: pack.files.length,
    dependencyCount: pack.externalPackages.size,
  }
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null
if (invokedPath === import.meta.url) {
  const root = process.cwd()
  const counts = writeRegistryManifest(root)
  process.stdout.write(
    `Generated registry.json (${counts.componentCount} components, ${counts.fileCount} files, ${counts.dependencyCount} dependencies).\n`,
  )
}
