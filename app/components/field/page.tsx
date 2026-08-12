import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Field wrapper"
      description="Shared scaffolding for native input primitives (Input, Textarea, PasswordInput, TokenInput): label, optional helper, trailing label slot, and a single feedback ladder. Messages escalate by tone, weight, and announcement — a passive hint stays silent, progress and warnings announce politely, a blocking error announces assertively. InlineEditable still carries its own error treatment and is not yet on this ladder."
      breadcrumb={[{ label: "Field" }]}
    >
      <Section title="All states" hint="default · success · warning · error · disabled · loading">
        <div className="grid max-w-[640px] gap-5">
          <Field label="Workspace name" hint="Visible to teammates.">
            <Input placeholder="Helix Labs" defaultValue="Helix Labs" />
          </Field>
          <Field label="Workspace name" status="success" statusMessage="Available.">
            <Input defaultValue="helix-labs-eu" />
          </Field>
          <Field
            label="Webhook URL"
            status="warning"
            statusMessage="Endpoint is reachable but slow (1.2s)."
          >
            <Input defaultValue="https://hooks.example.com/intake" />
          </Field>
          <Field
            label="API key"
            status="error"
            statusMessage="This key was rotated 2 hours ago."
          >
            <Input defaultValue="kansho_key_***" />
          </Field>
          <Field
            label="Read-only"
            status="disabled"
            hint="Managed by your security policy."
          >
            <Input disabled defaultValue="oidc://helix" />
          </Field>
          <Field
            label="Verifying domain"
            status="loading"
            statusMessage="Checking DNS records…"
          >
            <Input defaultValue="example.com" />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
