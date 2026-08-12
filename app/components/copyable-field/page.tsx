"use client";

import { CopyableField } from "@/components/inputs/copyable-field";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function CopyableFieldPage() {
  return (
    <PlaygroundShell
      title="Copyable field"
      description="Read-only field that displays a value with a copy action — API keys, run IDs, webhook URLs, model identifiers. Display-only: the value can be selected and copied, never edited."
      breadcrumb={[{ label: "Copyable field" }]}
    >
      <Section title="Types" hint="text · secret · url · code">
        <div className="grid max-w-[520px] gap-4">
          <CopyableField label="Run ID" value="run_8f4b9e2c1a7d6f3e" />
          <CopyableField
            label="API key"
            type="secret"
            value="kansho_key_8f4b9e2c1a7d6f3e"
          />
          <CopyableField
            label="Webhook URL"
            type="url"
            value="https://api.kansho.dev/hooks/8f4b9e2c1a7d"
          />
          <CopyableField label="Model ID" type="code" value="claude-opus-4-8" />
        </div>
      </Section>

      <Section title="Status">
        <div className="grid max-w-[520px] gap-4">
          <CopyableField
            label="Verified endpoint"
            type="url"
            status="success"
            value="https://api.kansho.dev/v1"
          />
          <CopyableField
            label="Rotating soon"
            type="secret"
            status="warning"
            value="kansho_key_rotating_4b9e2c1a7d6f3e"
          />
          <CopyableField
            label="Invalid key"
            type="secret"
            status="error"
            value="kansho_key_invalid"
          />
          <CopyableField
            label="Locked"
            status="disabled"
            value="run_locked_readonly"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
