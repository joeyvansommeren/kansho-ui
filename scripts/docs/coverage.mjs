import {
  formatDocumentationCoverageReport,
  getDocumentationCoverage,
  validateDocumentationCoverage,
} from "../../lib/documentation-contract.ts";

const coverage = getDocumentationCoverage();
const structuralErrors = validateDocumentationCoverage(coverage);

process.stdout.write(formatDocumentationCoverageReport(coverage));

if (structuralErrors.length > 0) {
  process.stderr.write("\nStructural documentation errors:\n");
  for (const error of structuralErrors) {
    process.stderr.write(`- ${error}\n`);
  }
  process.exitCode = 1;
} else if (process.argv.includes("--strict") && coverage.pendingFieldCount > 0) {
  process.stderr.write(
    `\nStrict documentation coverage is blocked by ${coverage.pendingFieldCount} pending field instances.\n`,
  );
  process.exitCode = 1;
}
