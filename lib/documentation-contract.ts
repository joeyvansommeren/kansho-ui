import * as fs from "node:fs";
import * as path from "node:path";
import * as ts from "typescript";

import { getComponentCatalog, type CatalogEntry } from "@/lib/component-catalog";
import {
  DOCUMENTATION_FIELD_DECLARATIONS,
  GROUPED_DOCUMENTATION,
  INSTALLED_ASSET_OWNERS,
  REQUIRED_DOCUMENTATION_FIELDS,
  SUPPORTING_SOURCE_OWNERS,
  type ComponentFieldDeclarations,
  type DocumentationField,
  type DocumentationFieldDeclaration,
  type DocumentationFieldStatus,
  type GroupedDocumentationOwner,
  type SupportingSourceOwner,
} from "@/lib/documentation-manifest";

export {
  REQUIRED_DOCUMENTATION_FIELDS,
  type DocumentationField,
  type DocumentationFieldStatus,
} from "@/lib/documentation-manifest";

export interface DocumentationFieldCoverage {
  status: DocumentationFieldStatus;
  evidence: string;
  /** Visible section proving a complete or not-applicable declaration. */
  anchor: string | null;
}

export type DocumentationFields = Record<
  DocumentationField,
  DocumentationFieldCoverage
>;

export interface DocumentationDestination {
  route: `/components/${string}` | "";
  owner: string;
  kind: "dedicated" | "grouped";
  anchor: string | null;
}

export interface ComponentDocumentationRecord {
  classification: "component";
  sourcePath: string;
  family: string;
  stem: string;
  destination: DocumentationDestination;
  fields: DocumentationFields;
}

export interface SupportingDocumentationRecord {
  classification: "supporting";
  sourcePath: string;
  family: string;
  stem: string;
  ownerSourcePath: string;
  destination: DocumentationDestination;
  fields: null;
}

export type DocumentationRecord =
  | ComponentDocumentationRecord
  | SupportingDocumentationRecord;

export interface InstalledSupportingSource {
  sourcePath: string;
  ownerSourcePath: string;
  anchor: string;
  reason: string;
  catalogueSource: boolean;
  destination: DocumentationDestination;
}

export interface InstalledAsset {
  path: string;
  ownerSourcePath: string;
  reason: string;
}

export interface DocumentationFieldSummary {
  complete: number;
  pending: number;
  notApplicable: number;
}

export interface DocumentationCoverage {
  records: DocumentationRecord[];
  /** Canonical COMPONENTS.md product-source rows. */
  sourceCount: number;
  publicComponentCount: number;
  catalogueSupportingSourceCount: number;
  /** All supporting TS/TSX sources installed by the registry payload. */
  supportingSourceCount: number;
  closureSupportingSourceCount: number;
  installedSourceCount: number;
  installedAssetCount: number;
  payloadFileCount: number;
  payloadFilePaths: string[];
  installedSupportingSources: InstalledSupportingSource[];
  installedAssets: InstalledAsset[];
  completeComponentCount: number;
  pendingComponentCount: number;
  pendingFieldCount: number;
  fields: Record<DocumentationField, DocumentationFieldSummary>;
}

export interface DocumentationSource {
  filePath: string;
  source: string;
}

export interface DocumentationContractManifest {
  groupedDocumentation: Record<string, GroupedDocumentationOwner>;
  supportingSourceOwners: Record<string, SupportingSourceOwner>;
  installedAssetOwners: Record<
    string,
    { ownerSourcePath: string; reason: string }
  >;
  fieldDeclarations: Record<string, ComponentFieldDeclarations>;
  /** Explicit payload inventory for repositories that do not retain generated JSON. */
  payloadFilePaths?: readonly string[];
}

export const PRODUCTION_DOCUMENTATION_CONTRACT: DocumentationContractManifest = {
  groupedDocumentation: GROUPED_DOCUMENTATION,
  supportingSourceOwners: SUPPORTING_SOURCE_OWNERS,
  installedAssetOwners: INSTALLED_ASSET_OWNERS,
  fieldDeclarations: DOCUMENTATION_FIELD_DECLARATIONS,
};

export function getDocumentationCoverage(
  root = process.cwd(),
  contract: DocumentationContractManifest = PRODUCTION_DOCUMENTATION_CONTRACT,
): DocumentationCoverage {
  const catalog = getComponentCatalog(root);
  const entries = catalog.families.flatMap((family) =>
    family.entries.map((entry) => ({ family: family.key, entry })),
  );
  const componentDestinations = new Map<string, DocumentationDestination>();

  for (const { entry } of entries) {
    if (entry.classification !== "component") continue;
    componentDestinations.set(
      entry.sourcePath,
      destinationFor(entry, contract.groupedDocumentation),
    );
  }

  const records: DocumentationRecord[] = entries.map(({ family, entry }) => {
    if (entry.classification === "supporting") {
      const ownerSourcePath = entry.ownerSourcePath ?? "";
      return {
        classification: "supporting",
        sourcePath: entry.sourcePath,
        family,
        stem: entry.stem,
        ownerSourcePath,
        destination:
          componentDestinations.get(ownerSourcePath) ?? emptyDestination(),
        fields: null,
      };
    }

    const destination =
      componentDestinations.get(entry.sourcePath) ?? emptyDestination();
    return {
      classification: "component",
      sourcePath: entry.sourcePath,
      family,
      stem: entry.stem,
      destination,
      fields: createDocumentationFields(
        entry.sourcePath,
        destination,
        contract.fieldDeclarations,
      ),
    };
  });

  const components = records.filter(
    (record): record is ComponentDocumentationRecord =>
      record.classification === "component",
  );
  const fields = Object.fromEntries(
    REQUIRED_DOCUMENTATION_FIELDS.map((field) => [
      field,
      summarizeField(components, field),
    ]),
  ) as Record<DocumentationField, DocumentationFieldSummary>;
  const completeComponentCount = components.filter((record) =>
    REQUIRED_DOCUMENTATION_FIELDS.every(
      (field) => record.fields[field].status !== "pending",
    ),
  ).length;
  const pendingFieldCount = Object.values(fields).reduce(
    (total, field) => total + field.pending,
    0,
  );
  const payloadFilePaths = contract.payloadFilePaths
    ? [...contract.payloadFilePaths].sort()
    : readRegistryPayloadPaths(root);
  const installedSourcePaths = payloadFilePaths.filter((filePath) =>
    /\.tsx?$/.test(filePath),
  );
  const installedAssetPaths = payloadFilePaths.filter(
    (filePath) => !/\.tsx?$/.test(filePath),
  );
  const installedSupportingSources = Object.entries(
    contract.supportingSourceOwners,
  ).map(([sourcePath, support]) => ({
    sourcePath,
    ownerSourcePath: support.ownerSourcePath,
    anchor: support.anchor,
    reason: support.reason,
    catalogueSource: support.catalogueSource,
    destination:
      componentDestinations.get(support.ownerSourcePath) ?? emptyDestination(),
  }));
  const installedAssets = Object.entries(contract.installedAssetOwners).map(
    ([assetPath, asset]) => ({ path: assetPath, ...asset }),
  );

  return {
    records,
    sourceCount: records.length,
    publicComponentCount: components.length,
    catalogueSupportingSourceCount: records.length - components.length,
    supportingSourceCount: installedSupportingSources.length,
    closureSupportingSourceCount: installedSupportingSources.filter(
      (source) => !source.catalogueSource,
    ).length,
    installedSourceCount: installedSourcePaths.length,
    installedAssetCount: installedAssetPaths.length,
    payloadFileCount: payloadFilePaths.length,
    payloadFilePaths,
    installedSupportingSources,
    installedAssets,
    completeComponentCount,
    pendingComponentCount: components.length - completeComponentCount,
    pendingFieldCount,
    fields,
  };
}

export function createDocumentationFields(
  sourcePath: string,
  destination: DocumentationDestination,
  declarations: Record<string, ComponentFieldDeclarations> =
    DOCUMENTATION_FIELD_DECLARATIONS,
): DocumentationFields {
  const componentDeclarations = declarations[sourcePath] ?? {};

  return Object.fromEntries(
    REQUIRED_DOCUMENTATION_FIELDS.map((field) => {
      const declaration = componentDeclarations[field];
      return [
        field,
        declaration
          ? fieldFromDeclaration(declaration)
          : {
              status: "pending",
              evidence: `Pending ${field} documentation for ${sourcePath} at ${destination.route}${destination.anchor ? `#${destination.anchor}` : ""}.`,
              anchor: null,
            },
      ];
    }),
  ) as DocumentationFields;
}

export function validateDocumentationCoverage(
  coverage: DocumentationCoverage,
  root = process.cwd(),
  declarations?: Record<string, ComponentFieldDeclarations>,
  contract: DocumentationContractManifest = PRODUCTION_DOCUMENTATION_CONTRACT,
): string[] {
  const errors: string[] = [];
  const fieldDeclarations = declarations ?? contract.fieldDeclarations;
  const seen = new Set<string>();
  const recordsByPath = new Map(
    coverage.records.map((record) => [record.sourcePath, record]),
  );
  const componentRecords = coverage.records.filter(
    (record): record is ComponentDocumentationRecord =>
      record.classification === "component",
  );
  const supportingRecords = coverage.records.filter(
    (record): record is SupportingDocumentationRecord =>
      record.classification === "supporting",
  );

  validateCounts(coverage, componentRecords, supportingRecords, errors);

  for (const record of coverage.records) {
    if (seen.has(record.sourcePath)) {
      errors.push(`Duplicate catalogue source: ${record.sourcePath}`);
    }
    seen.add(record.sourcePath);

    if (record.classification === "supporting") {
      const owner = recordsByPath.get(record.ownerSourcePath);
      if (!record.ownerSourcePath || owner?.classification !== "component") {
        errors.push(`${record.sourcePath}: missing public supporting-source owner`);
      } else if (!sameDestination(record.destination, owner.destination)) {
        errors.push(
          `${record.sourcePath}: destination does not match ${record.ownerSourcePath}`,
        );
      }
      if ((record as { fields: unknown }).fields !== null) {
        errors.push(
          `${record.sourcePath}: supporting source must not carry R5 fields`,
        );
      }
      continue;
    }

    validateDestination(
      root,
      record,
      contract.groupedDocumentation,
      errors,
    );
    validateFields(root, record, fieldDeclarations, errors);
  }

  validateFieldDeclarations(recordsByPath, fieldDeclarations, errors);
  errors.push(
    ...validateGroupedDocumentationManifest(
      coverage.records,
      root,
      contract.groupedDocumentation,
    ),
  );
  validateRegistryInventory(
    coverage,
    recordsByPath,
    root,
    contract.groupedDocumentation,
    contract.supportingSourceOwners,
    errors,
  );
  errors.push(...scanDocumentationInstallOffers(root));
  return errors;
}

export function validateGroupedDocumentationManifest(
  records: DocumentationRecord[],
  root = process.cwd(),
  grouped: Record<string, GroupedDocumentationOwner> = GROUPED_DOCUMENTATION,
): string[] {
  const errors: string[] = [];
  const recordsByPath = new Map(
    records.map((record) => [record.sourcePath, record]),
  );
  const destinations = new Map<string, string>();

  for (const [sourcePath, owner] of Object.entries(grouped)) {
    const record = recordsByPath.get(sourcePath);
    if (record?.classification !== "component") {
      errors.push(`${sourcePath}: grouped owner has no public component`);
    }
    if (!owner.label.trim()) {
      errors.push(`${sourcePath}: grouped owner label is empty`);
    }
    if (!/^[a-z0-9-]+$/.test(owner.anchor)) {
      errors.push(`${sourcePath}: grouped owner anchor #${owner.anchor} is invalid`);
    }
    if (!fs.existsSync(routeFilePath(root, owner.route))) {
      errors.push(`${sourcePath}: grouped owner route ${owner.route} is missing`);
    }

    const destinationKey = `${owner.route}#${owner.anchor}`;
    const previousSource = destinations.get(destinationKey);
    if (previousSource && previousSource !== sourcePath) {
      errors.push(`Duplicate grouped documentation destination: ${destinationKey}`);
    } else {
      destinations.set(destinationKey, sourcePath);
    }
  }

  return errors;
}

export function formatDocumentationCoverageReport(
  coverage: DocumentationCoverage,
): string {
  const lines = [
    "Kansho UI documentation coverage",
    `Catalogue sources: ${coverage.sourceCount}`,
    `Public components: ${coverage.publicComponentCount}`,
    `Catalogue supporting sources: ${coverage.catalogueSupportingSourceCount}`,
    `Installed supporting sources: ${coverage.supportingSourceCount}`,
    `Import-closure supporting sources: ${coverage.closureSupportingSourceCount}`,
    `Installed TS/TSX sources: ${coverage.installedSourceCount}`,
    `Installed assets: ${coverage.installedAssetCount}`,
    `Registry payload files: ${coverage.payloadFileCount}`,
    `Complete components: ${coverage.completeComponentCount}`,
    `Components with pending fields: ${coverage.pendingComponentCount}`,
    `Pending field instances: ${coverage.pendingFieldCount}`,
    "",
    "Field coverage:",
  ];

  for (const field of REQUIRED_DOCUMENTATION_FIELDS) {
    const summary = coverage.fields[field];
    lines.push(
      `- ${field}: ${summary.complete} complete, ${summary.notApplicable} not applicable, ${summary.pending} pending`,
    );
  }

  lines.push("", "Installed supporting sources:");
  for (const support of coverage.installedSupportingSources) {
    lines.push(
      `- ${support.sourcePath} -> ${support.destination.route}#${support.anchor} (${support.reason})`,
    );
  }

  const pending = coverage.records.filter(
    (record): record is ComponentDocumentationRecord =>
      record.classification === "component" &&
      REQUIRED_DOCUMENTATION_FIELDS.some(
        (field) => record.fields[field].status === "pending",
      ),
  );
  if (pending.length > 0) {
    lines.push("", "Pending components:");
    for (const record of pending) {
      const fields = REQUIRED_DOCUMENTATION_FIELDS.filter(
        (field) => record.fields[field].status === "pending",
      );
      lines.push(`- ${record.sourcePath}: ${fields.join(", ")}`);
    }
  }

  return `${lines.join("\n")}\n`;
}

export function scanDocumentationInstallOffers(
  root = process.cwd(),
): string[] {
  const sources = [
    ...readSources(path.join(root, "app", "components"), root),
    ...readSources(path.join(root, "components", "playground"), root),
  ];
  return findInvalidInstallOffers(sources);
}

export function findInvalidInstallOffers(
  sources: DocumentationSource[],
): string[] {
  const findings = new Set<string>();
  const commandPattern =
    /\b(?:(?:bunx|npx)\s+|(?:bun|pnpm|yarn)\s+(?:x|dlx)\s+)?shadcn(?:@[^\s]+)?\s+add\b([^\n`<]*)/gi;
  const registryPathPattern =
    /\/r\/(?:v\d+\.\d+\.\d+\/)?([a-z0-9-]+\.json)\b/gi;

  for (const file of sources) {
    for (const match of file.source.matchAll(commandPattern)) {
      for (const target of parseShadcnAddOperands(match[1])) {
        const item = target.split(/[/?#]/).filter(Boolean).at(-1) ?? target;
        recordInvalidInstallTarget(findings, file.filePath, item);
      }
    }
    for (const match of file.source.matchAll(registryPathPattern)) {
      recordInvalidInstallTarget(findings, file.filePath, match[1]);
    }
  }
  return [...findings];
}

const SHADCN_ADD_VALUE_FLAGS = new Set(["-c", "--cwd", "-p", "--path"]);
const SHADCN_ADD_OPTIONAL_VALUE_FLAGS = new Set(["--diff", "--view"]);

function parseShadcnAddOperands(argumentText: string): string[] {
  const tokens = trimExplicitProseSuffix(tokenizeCommandArguments(argumentText));
  const operands: string[] = [];
  let optionsEnded = false;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!optionsEnded && token === "--") {
      optionsEnded = true;
      continue;
    }
    if (!optionsEnded && token.startsWith("-")) {
      const flag = token.split("=", 1)[0];
      if (
        !token.includes("=") &&
        (SHADCN_ADD_VALUE_FLAGS.has(flag) ||
          (SHADCN_ADD_OPTIONAL_VALUE_FLAGS.has(flag) &&
            tokens[index + 1] &&
            !tokens[index + 1].startsWith("-")))
      ) {
        index += 1;
      }
      continue;
    }
    operands.push(token.replace(/[),;.]+$/, ""));
  }

  return operands.filter(Boolean);
}

function tokenizeCommandArguments(argumentText: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let quote: "'" | '"' | null = null;

  const flush = () => {
    if (current) tokens.push(current);
    current = "";
  };

  for (let index = 0; index < argumentText.length; index += 1) {
    const character = argumentText[index];
    if (quote) {
      if (character === "\\" && argumentText[index + 1]) {
        current += argumentText[index + 1];
        index += 1;
      } else if (character === quote) {
        quote = null;
      } else {
        current += character;
      }
      continue;
    }

    if (character === "'" || character === '"') {
      if (current) break;
      quote = character;
      continue;
    }
    if (/\s/.test(character)) {
      flush();
      continue;
    }
    if (character === ";") break;
    current += character;
  }

  flush();
  return tokens;
}

function trimExplicitProseSuffix(tokens: string[]): string[] {
  for (let index = 0; index <= tokens.length - 3; index += 1) {
    const suffix = tokens
      .slice(index, index + 3)
      .map((token) => token.toLowerCase().replace(/[),;.]+$/, ""));
    if (suffix[0] === "in" && suffix[1] === "your" && suffix[2] === "project") {
      return tokens.slice(0, index);
    }
  }
  return tokens;
}

function fieldFromDeclaration(
  declaration: DocumentationFieldDeclaration,
): DocumentationFieldCoverage {
  return {
    status: declaration.status,
    evidence: declaration.evidence,
    anchor: declaration.anchor ?? null,
  };
}

function destinationFor(
  entry: CatalogEntry,
  groupedDocumentation: Record<string, GroupedDocumentationOwner>,
): DocumentationDestination {
  const grouped =
    groupedDocumentation[entry.sourcePath];
  if (grouped) {
    return {
      route: grouped.route,
      owner: entry.sourcePath,
      kind: "grouped",
      anchor: grouped.anchor,
    };
  }

  const route = entry.href?.split("#")[0] ?? "";
  return {
    route: route as DocumentationDestination["route"],
    owner: entry.sourcePath,
    kind: "dedicated",
    anchor: null,
  };
}

function emptyDestination(): DocumentationDestination {
  return { route: "", owner: "", kind: "grouped", anchor: null };
}

function validateCounts(
  coverage: DocumentationCoverage,
  components: ComponentDocumentationRecord[],
  catalogueSupporting: SupportingDocumentationRecord[],
  errors: string[],
) {
  const payloadSourceCount = coverage.payloadFilePaths.filter((filePath) =>
    /\.tsx?$/.test(filePath),
  ).length;
  const payloadAssetCount = coverage.payloadFilePaths.length - payloadSourceCount;
  const closureSupportingCount = coverage.installedSupportingSources.filter(
    (source) => !source.catalogueSource,
  ).length;
  const expectations: Array<[number, number, string]> = [
    [coverage.sourceCount, coverage.records.length, "Catalogue source"],
    [coverage.publicComponentCount, components.length, "Public component"],
    [
      coverage.catalogueSupportingSourceCount,
      catalogueSupporting.length,
      "Catalogue supporting source",
    ],
    [
      coverage.supportingSourceCount,
      coverage.installedSupportingSources.length,
      "Installed supporting source",
    ],
    [
      coverage.closureSupportingSourceCount,
      closureSupportingCount,
      "Import-closure supporting source",
    ],
    [
      coverage.installedSourceCount,
      payloadSourceCount,
      "Installed TS/TSX source",
    ],
    [
      coverage.installedAssetCount,
      payloadAssetCount,
      "Installed asset",
    ],
    [coverage.payloadFileCount, coverage.payloadFilePaths.length, "Payload file"],
  ];
  for (const [reported, actual, label] of expectations) {
    if (reported !== actual) {
      errors.push(`${label} count is ${reported}; found ${actual} records`);
    }
  }
}

function validateDestination(
  root: string,
  record: ComponentDocumentationRecord,
  groupedDocumentation: Record<string, GroupedDocumentationOwner>,
  errors: string[],
) {
  const { destination } = record;
  if (!destination.owner.trim()) {
    errors.push(`${record.sourcePath}: missing documentation owner`);
  }
  if (!destination.route) {
    errors.push(`${record.sourcePath}: missing documentation route`);
    return;
  }
  const pagePath = routeFilePath(root, destination.route);
  if (!fs.existsSync(pagePath)) {
    errors.push(`${record.sourcePath}: missing route ${destination.route}`);
    return;
  }

  const grouped = groupedDocumentation[record.sourcePath];
  if (destination.kind === "grouped") {
    if (!grouped) {
      errors.push(`${record.sourcePath}: grouped destination is not declared`);
      return;
    }
    if (
      destination.route !== grouped.route ||
      destination.anchor !== grouped.anchor
    ) {
      errors.push(
        `${record.sourcePath}: grouped destination does not match the typed owner`,
      );
    }
    if (!routeRendersDocumentationOwnership(root, destination.route)) {
      errors.push(
        `${record.sourcePath}: ${destination.route} does not render grouped ownership anchors`,
      );
    }
  } else if (grouped) {
    errors.push(`${record.sourcePath}: explicit grouped owner is not being used`);
  }
}

function validateFields(
  root: string,
  record: ComponentDocumentationRecord,
  declarations: Record<string, ComponentFieldDeclarations>,
  errors: string[],
) {
  const fieldKeys = Object.keys(record.fields);
  const componentDeclarations = declarations[record.sourcePath] ?? {};
  for (const required of REQUIRED_DOCUMENTATION_FIELDS) {
    const field = record.fields[required];
    if (!field) {
      errors.push(`${record.sourcePath}: missing ${required} field`);
      continue;
    }
    if (!field.evidence.trim()) {
      errors.push(`${record.sourcePath}: ${required} has empty evidence`);
    }
    if (
      !("complete pending not-applicable".split(" ") as string[]).includes(
        field.status,
      )
    ) {
      errors.push(
        `${record.sourcePath}: ${required} has invalid status ${String(field.status)}`,
      );
    }
    if (field.status === "pending") {
      if (field.anchor !== null) {
        errors.push(`${record.sourcePath}: pending ${required} must not claim an anchor`);
      }
      const declaration = componentDeclarations[required];
      if (
        declaration &&
        (declaration.status !== field.status ||
          declaration.evidence !== field.evidence ||
          (declaration.anchor ?? null) !== field.anchor)
      ) {
        errors.push(
          `${record.sourcePath}: ${required} does not match its typed declaration`,
        );
      }
      continue;
    }
    const declaration = componentDeclarations[required];
    if (!declaration || declaration.status === "pending") {
      errors.push(
        `${record.sourcePath}: ${required} is not backed by a typed visible declaration`,
      );
    } else if (
      declaration.status !== field.status ||
      declaration.evidence !== field.evidence ||
      declaration.anchor !== field.anchor
    ) {
      errors.push(
        `${record.sourcePath}: ${required} does not match its typed visible declaration`,
      );
    }
    if (!field.anchor) {
      errors.push(
        `${record.sourcePath}: ${required} ${field.status} declaration needs a visible anchor`,
      );
      continue;
    }
    const expectedAnchor = componentFieldAnchor(record, required);
    if (field.anchor !== expectedAnchor) {
      errors.push(
        `${record.sourcePath}: ${required} anchor #${field.anchor} is not component-specific`,
      );
      continue;
    }
    if (!routeRendersDocumentationOwnership(root, record.destination.route)) {
      errors.push(
        `${record.sourcePath}: ${record.destination.route} does not render visible documentation fields`,
      );
    }
  }
  for (const key of fieldKeys) {
    if (!(REQUIRED_DOCUMENTATION_FIELDS as readonly string[]).includes(key)) {
      errors.push(`${record.sourcePath}: unknown documentation field ${key}`);
    }
  }
}

function validateFieldDeclarations(
  recordsByPath: Map<string, DocumentationRecord>,
  declarations: Record<string, ComponentFieldDeclarations>,
  errors: string[],
) {
  const destinations = new Map<string, string>();

  for (const [sourcePath, fields] of Object.entries(declarations)) {
    const record = recordsByPath.get(sourcePath);
    if (record?.classification !== "component") {
      errors.push(`${sourcePath}: field declaration has no public component`);
      continue;
    }

    for (const [fieldKey, declaration] of Object.entries(fields)) {
      if (
        !(REQUIRED_DOCUMENTATION_FIELDS as readonly string[]).includes(fieldKey)
      ) {
        errors.push(`${sourcePath}: unknown field declaration ${fieldKey}`);
        continue;
      }
      const field = fieldKey as DocumentationField;
      if (!declaration.evidence.trim()) {
        errors.push(`${sourcePath}: ${field} declaration has empty evidence`);
      }
      if (declaration.status === "pending") {
        if (declaration.anchor) {
          errors.push(
            `${sourcePath}: pending ${field} declaration must not claim an anchor`,
          );
        }
        continue;
      }

      const expectedAnchor = componentFieldAnchor(record, field);
      if (declaration.anchor !== expectedAnchor) {
        errors.push(
          `${sourcePath}: ${field} declaration anchor #${declaration.anchor} is not component-specific`,
        );
      }
      const destinationKey = `${record.destination.route}#${declaration.anchor}`;
      const previousSource = destinations.get(destinationKey);
      if (previousSource && previousSource !== `${sourcePath}:${field}`) {
        errors.push(`Duplicate visible field destination: ${destinationKey}`);
      } else {
        destinations.set(destinationKey, `${sourcePath}:${field}`);
      }
    }
  }
}

function validateRegistryInventory(
  coverage: DocumentationCoverage,
  recordsByPath: Map<string, DocumentationRecord>,
  root: string,
  groupedDocumentation: Record<string, GroupedDocumentationOwner>,
  supportingSourceOwners: Record<string, SupportingSourceOwner>,
  errors: string[],
) {
  const payloadSources = coverage.payloadFilePaths.filter((filePath) =>
    /\.tsx?$/.test(filePath),
  );
  const payloadAssets = coverage.payloadFilePaths.filter(
    (filePath) => !/\.tsx?$/.test(filePath),
  );
  const classifiedSources = new Set([
    ...[...recordsByPath.values()]
      .filter((record) => record.classification === "component")
      .map((record) => record.sourcePath),
    ...coverage.installedSupportingSources.map((source) => source.sourcePath),
  ]);

  for (const sourcePath of payloadSources) {
    if (!classifiedSources.has(sourcePath)) {
      errors.push(`${sourcePath}: installed registry source is unclassified`);
    }
  }
  for (const sourcePath of classifiedSources) {
    if (!payloadSources.includes(sourcePath)) {
      errors.push(`${sourcePath}: classified installed source is missing from registry`);
    }
  }

  const supportingDestinations = new Set(
    Object.values(groupedDocumentation).map(
      (owner) => `${owner.route}#${owner.anchor}`,
    ),
  );
  for (const support of coverage.installedSupportingSources) {
    const owner = recordsByPath.get(support.ownerSourcePath);
    if (owner?.classification !== "component") {
      errors.push(`${support.sourcePath}: missing installed-source public owner`);
    }
    const appearsInCatalogue = recordsByPath.has(support.sourcePath);
    if (appearsInCatalogue !== support.catalogueSource) {
      errors.push(
        `${support.sourcePath}: catalogue-support classification does not match inventory`,
      );
    }
    if (!support.reason.trim()) {
      errors.push(`${support.sourcePath}: installed-source reason is empty`);
    }
    if (!support.anchor.trim()) {
      errors.push(`${support.sourcePath}: supporting-source anchor is empty`);
    } else if (!/^[a-z0-9-]+$/.test(support.anchor)) {
      errors.push(
        `${support.sourcePath}: supporting-source anchor #${support.anchor} is invalid`,
      );
    }
    const destinationKey = `${support.destination.route}#${support.anchor}`;
    if (supportingDestinations.has(destinationKey)) {
      errors.push(`Duplicate supporting-source destination: ${destinationKey}`);
    } else {
      supportingDestinations.add(destinationKey);
    }

    const declared = supportingSourceOwners[support.sourcePath];
    if (
      !declared ||
      declared.ownerSourcePath !== support.ownerSourcePath ||
      declared.anchor !== support.anchor ||
      declared.reason !== support.reason ||
      declared.catalogueSource !== support.catalogueSource
    ) {
      errors.push(
        `${support.sourcePath}: installed-source metadata does not match the typed owner`,
      );
    }
    if (!support.destination.route) {
      errors.push(`${support.sourcePath}: missing supporting-source route`);
    } else if (!fs.existsSync(routeFilePath(root, support.destination.route))) {
      errors.push(
        `${support.sourcePath}: supporting-source route ${support.destination.route} is missing`,
      );
    } else if (!routeRendersDocumentationOwnership(root, support.destination.route)) {
      errors.push(
        `${support.sourcePath}: ${support.destination.route} does not render supporting-source anchors`,
      );
    }
  }

  const classifiedAssets = new Set(
    coverage.installedAssets.map((asset) => asset.path),
  );
  for (const assetPath of payloadAssets) {
    if (!classifiedAssets.has(assetPath)) {
      errors.push(`${assetPath}: installed registry asset is unclassified`);
    }
  }
  for (const asset of coverage.installedAssets) {
    if (!payloadAssets.includes(asset.path)) {
      errors.push(`${asset.path}: classified installed asset is missing from registry`);
    }
    if (recordsByPath.get(asset.ownerSourcePath)?.classification !== "component") {
      errors.push(`${asset.path}: missing installed-asset public owner`);
    }
  }
}

function componentFieldAnchor(
  record: ComponentDocumentationRecord,
  field: DocumentationField,
): string {
  const componentAnchor =
    record.destination.kind === "grouped" && record.destination.anchor
      ? record.destination.anchor
      : `component-${record.family}-${record.stem}`;
  const fieldSlug = field.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  return `${componentAnchor}-${fieldSlug}`;
}

function readRegistryPayloadPaths(root: string): string[] {
  const payloadPath = path.join(root, "public", "r", "kansho.json");
  const payload = JSON.parse(fs.readFileSync(payloadPath, "utf8")) as {
    files?: Array<{ path?: string }>;
  };
  return (payload.files ?? [])
    .map((file) => file.path ?? "")
    .filter(Boolean)
    .sort();
}

function recordInvalidInstallTarget(
  findings: Set<string>,
  filePath: string,
  item: string,
) {
  if (item === "kansho" || item === "kansho.json") return;
  findings.add(
    `${filePath}: individual or concept-pack install target ${item}`,
  );
}

function summarizeField(
  records: ComponentDocumentationRecord[],
  field: DocumentationField,
): DocumentationFieldSummary {
  const summary: DocumentationFieldSummary = {
    complete: 0,
    pending: 0,
    notApplicable: 0,
  };
  for (const record of records) {
    const status = record.fields[field].status;
    if (status === "not-applicable") summary.notApplicable += 1;
    else summary[status] += 1;
  }
  return summary;
}

function routeFilePath(root: string, route: string): string {
  return path.join(root, "app", route.replace(/^\//, ""), "page.tsx");
}

function routeRendersDocumentationOwnership(
  root: string,
  route: string,
): boolean {
  const pagePath = routeFilePath(root, route);
  if (!fs.existsSync(pagePath)) return false;
  const pageSource = fs.readFileSync(pagePath, "utf8");
  if (
    hasVisibleImportedJsxElement(
      pageSource,
      pagePath,
      "DocumentationOwnershipSections",
      "@/components/playground/documentation-ownership",
    )
  ) {
    return true;
  }
  if (
    !hasVisibleImportedJsxElement(
      pageSource,
      pagePath,
      "PlaygroundShell",
      "@/components/playground/playground-shell",
    )
  ) {
    return false;
  }

  const shellPath = path.join(
    root,
    "components",
    "playground",
    "playground-shell.tsx",
  );
  if (!fs.existsSync(shellPath)) return false;
  return hasVisibleImportedJsxElement(
    fs.readFileSync(shellPath, "utf8"),
    shellPath,
    "DocumentationOwnershipSections",
    "@/components/playground/documentation-ownership",
  );
}

function hasVisibleImportedJsxElement(
  source: string,
  filePath: string,
  exportedName: string,
  moduleName: string,
): boolean {
  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const localNames = new Set<string>();

  for (const statement of sourceFile.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      !ts.isStringLiteral(statement.moduleSpecifier) ||
      statement.moduleSpecifier.text !== moduleName
    ) {
      continue;
    }
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) {
      if ((element.propertyName?.text ?? element.name.text) === exportedName) {
        localNames.add(element.name.text);
      }
    }
  }

  if (localNames.size === 0) return false;
  let found = false;
  const visit = (node: ts.Node) => {
    if (found) return;
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      ts.isIdentifier(node.tagName) &&
      localNames.has(node.tagName.text) &&
      !hasHiddenJsxAncestor(node)
    ) {
      found = true;
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}

function hasHiddenJsxAncestor(node: ts.Node): boolean {
  let current: ts.Node | undefined = node;
  while (current) {
    const opening = ts.isJsxElement(current)
      ? current.openingElement
      : ts.isJsxOpeningElement(current) || ts.isJsxSelfClosingElement(current)
        ? current
        : null;
    if (opening && jsxAttributesAreHidden(opening.attributes)) return true;
    current = current.parent;
  }
  return false;
}

function jsxAttributesAreHidden(attributes: ts.JsxAttributes): boolean {
  for (const property of attributes.properties) {
    if (!ts.isJsxAttribute(property)) continue;
    const name = property.name.getText();
    if (name === "hidden") {
      const expression =
        property.initializer && ts.isJsxExpression(property.initializer)
        ? property.initializer.expression
        : null;
      if (
        !property.initializer ||
        expression?.kind !== ts.SyntaxKind.FalseKeyword
      ) {
        return true;
      }
    }
    if (name === "aria-hidden" && jsxAttributeText(property) === "true") {
      return true;
    }
    if (
      name === "className" &&
      jsxAttributeText(property)
        ?.split(/\s+/)
        .includes("hidden")
    ) {
      return true;
    }
  }
  return false;
}

function jsxAttributeText(attribute: ts.JsxAttribute): string | null {
  const { initializer } = attribute;
  if (!initializer) return null;
  if (ts.isStringLiteral(initializer)) return initializer.text;
  if (!ts.isJsxExpression(initializer) || !initializer.expression) return null;
  if (
    ts.isStringLiteral(initializer.expression) ||
    ts.isNoSubstitutionTemplateLiteral(initializer.expression)
  ) {
    return initializer.expression.text;
  }
  if (initializer.expression.kind === ts.SyntaxKind.TrueKeyword) return "true";
  if (initializer.expression.kind === ts.SyntaxKind.FalseKeyword) return "false";
  return null;
}

function sameDestination(
  left: DocumentationDestination,
  right: DocumentationDestination,
): boolean {
  return (
    left.route === right.route &&
    left.owner === right.owner &&
    left.kind === right.kind &&
    left.anchor === right.anchor
  );
}

function readSources(directory: string, root: string): DocumentationSource[] {
  if (!fs.existsSync(directory)) return [];
  const sources: DocumentationSource[] = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      sources.push(...readSources(filePath, root));
    } else if (entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name)) {
      sources.push({
        filePath: path.relative(root, filePath),
        source: fs.readFileSync(filePath, "utf8"),
      });
    }
  }
  return sources;
}
