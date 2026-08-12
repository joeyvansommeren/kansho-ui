"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import { TokenInput } from "@/components/inputs/token-input";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [tags, setTags] = React.useState(["billing", "ops"]);
  const [emails, setEmails] = React.useState<string[]>([
    "avery@example.com",
    "sam@example.com",
  ]);
  const [invalid, setInvalid] = React.useState(["allowed"]);
  return (
    <PlaygroundShell
      title="Token / tag input"
      description="Comma- or Enter-separated tokens with per-token removal. ArrowLeft from an empty field moves focus to the last token control; ArrowLeft and ArrowRight move between token controls; Backspace or Delete removes the focused token. Validation errors render below the control on Field's error rung with alert role and aria-invalid."
      breadcrumb={[{ label: "Token input" }]}
    >
      <Section title="Tags">
        <div className="max-w-[520px]">
          <Field
            label="Tags"
            hint="Press Enter, Tab, or , to commit. ArrowLeft from an empty field reviews tokens."
          >
            <TokenInput value={tags} onChange={setTags} placeholder="Add tag…" />
          </Field>
        </div>
      </Section>
      <Section title="Email recipients" hint="Validates RFC-shape">
        <div className="max-w-[520px]">
          <Field label="Notify on failure">
            <TokenInput
              value={emails}
              onChange={setEmails}
              placeholder="name@example.com"
              validate={(token) =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(token)
                  ? null
                  : "That doesn't look like an email."
              }
            />
          </Field>
        </div>
      </Section>
      <Section title="With cap" hint="maxTokens={3}">
        <div className="max-w-[520px]">
          <Field label="Allowed scopes">
            <TokenInput
              value={invalid}
              onChange={setInvalid}
              maxTokens={3}
              placeholder="Add scope…"
              status="warning"
            />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
