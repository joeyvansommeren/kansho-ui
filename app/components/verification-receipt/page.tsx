"use client";

import { VerificationReceipt } from "@/components/control-plane/verification-receipt";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Verification receipt"
      description="A signed receipt that attests an artifact passed (or failed) the operator's verification policy. Carries the check list, signer, hash, and optional witnesses so the receipt itself is auditable."
      breadcrumb={[{ label: "Verification receipt" }]}
    >
      <Section title="Passed — build artifact">
        <VerificationReceipt
          onCopyId={(id) => navigator.clipboard?.writeText(id)}
          id="VR-2026-05-21-018"
          subject="sha:8f12c4a"
          artifact="build · agent-execution-ui-kit"
          outcome="passed"
          summary="Build artifact passes all 6 verification checks. Safe to promote to staging."
          checks={[
            { id: "1", label: "Lint clean", outcome: "passed" },
            { id: "2", label: "Type-check (tsc --noEmit)", outcome: "passed" },
            { id: "3", label: "Unit tests · 184 passed", outcome: "passed" },
            { id: "4", label: "Bundle size within 5% of last green", outcome: "passed", detail: "+2.1% over previous build" },
            { id: "5", label: "License audit", outcome: "passed" },
            { id: "6", label: "Visual regression", outcome: "skipped", detail: "Playwright not in devDependencies" },
          ]}
          signer={{ name: "ci.verify", key: "v2.4.0" }}
          signedAt="2026-05-21 14:18:02"
          hash="8f12c4a3d9e5b6c1f2a8d3e4b5c6a7b8c9d0e1f2"
          witnesses={[{ name: "operator-policy", key: "v1.1" }]}
        />
      </Section>

      <Section title="Failed — migration">
        <VerificationReceipt
          id="VR-2026-05-21-019"
          subject="migration:0042"
          artifact="migration · audit_chunks"
          outcome="failed"
          summary="Row delta exceeds drift threshold. Migration cannot be promoted to production."
          checks={[
            { id: "1", label: "Schema diff clean", outcome: "passed" },
            { id: "2", label: "Locks acquired without contention", outcome: "passed" },
            { id: "3", label: "Row delta within 0.5%", outcome: "failed", detail: "Observed 0.83% (target 0.5%)" },
            { id: "4", label: "No data loss", outcome: "warning", detail: "1,206 events flagged for re-ingest" },
          ]}
          signer={{ name: "ledger.verify", key: "v3.0.1" }}
          signedAt="2026-05-21 14:14:48"
          hash="c4a3d9e5b6c1f2a8d3e4b5c6a7b8c9d0e1f28f12"
        />
      </Section>
    </PlaygroundShell>
  );
}
