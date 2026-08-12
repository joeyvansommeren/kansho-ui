import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/inputs/password-input";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";

export default function Page() {
  return (
    <PlaygroundShell
      title="Password / secret input"
      description="Masked-by-default input for credentials and API keys. Reveal toggle and copy button are shown only when there is a value to act on."
      breadcrumb={[{ label: "Password input" }]}
    >
      <Section title="Variants">
        <div className="grid max-w-[480px] gap-4">
          <Field label="Account password">
            <PasswordInput placeholder="Enter your password" />
          </Field>
          <Field label="API key" status="success" statusMessage="Last rotated 2 days ago.">
            <PasswordInput defaultValue="kansho_key_8f4b9e2c1a7d6f3e" />
          </Field>
          <Field label="Webhook secret" status="warning" statusMessage="Expires in 36 hours.">
            <PasswordInput defaultValue="whsec_8e7d6c5b4a392817" />
          </Field>
          <Field label="Read-only" status="disabled">
            <PasswordInput defaultValue="••••••••" disabled showCopy={false} />
          </Field>
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use mode=\"new\" for set-a-password fields, mode=\"current\" for sign-in.",
            "Enable showCopy for generated secrets the operator needs to carry elsewhere.",
          ]}
          donts={[
            "Reveal a stored credential by default — start masked.",
            "Show the copy control on a sign-in field.",
          ]}
          whenToUse="Any secret, token, or password entry or display."
          whenNotToUse="Plain text fields — use the standard input."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus to the reveal and copy controls." },
            { keys: ["Enter", "Space"], action: "Toggle reveal or trigger copy." },
          ]}
          announces={[
            "The reveal control exposes aria-pressed and toggles its label between Reveal value and Hide value.",
            "Copy confirmation is announced through a polite live region.",
          ]}
        />
      </Section>

      <Section title="Props" hint="Extends input">
        <PropsTable
          rows={[
            { prop: "status", type: "FieldStatus", description: "Validation tone (error / success) forwarded to the field styling." },
            { prop: "mode", type: "'current' | 'new'", default: "'current'", description: "Sets the autocomplete hint for sign-in vs. set-password." },
            { prop: "showCopy", type: "boolean", default: "false", description: "Show a copy-to-clipboard control." },
            { prop: "showReveal", type: "boolean", default: "true", description: "Show the mask / reveal toggle." },
            { prop: "leadingIcon", type: "boolean", default: "false", description: "Render a leading lock glyph." },
            { prop: "...InputHTMLAttributes", type: "input props", description: "All native input props except type." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
