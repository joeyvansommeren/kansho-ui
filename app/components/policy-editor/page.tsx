"use client";

import * as React from "react";
import {
  PolicyEditor,
  type PolicyRule,
} from "@/components/control-plane/policy-editor";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { Kbd } from "@/components/ui/kbd";

const INITIAL_RULES: PolicyRule[] = [
  {
    id: "1",
    action: "write_file",
    scopeGlob: "src/**",
    decision: "allow",
  },
  {
    id: "2",
    action: "run_command",
    scopeGlob: "tests/**",
    decision: "ask",
  },
  {
    id: "3",
    action: "write_file",
    scopeGlob: ".env*",
    decision: "deny",
  },
  {
    id: "4",
    action: "run_command",
    decision: "ask",
  },
  {
    id: "5",
    decision: "deny",
  },
];

// A rule set where order changes the outcome: the broad allow shadows the
// narrow deny beneath it, because first-match-wins stops at the first hit.
const SHADOWED_RULES: PolicyRule[] = [
  {
    id: "s1",
    action: "write_file",
    scopeGlob: "src/**",
    decision: "allow",
  },
  {
    id: "s2",
    action: "write_file",
    scopeGlob: "src/secrets/**",
    decision: "deny",
  },
];

/** A self-contained editor with its own working state and a simulated save. */
function EditorDemo({ initial }: { initial: PolicyRule[] }) {
  const [saved, setSaved] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);

  const handleSave = React.useCallback(async (rules: PolicyRule[]) => {
    setSaving(true);
    // Simulate a network round-trip so the Save spinner is visible.
    await new Promise((r) => setTimeout(r, 600));
    setSaved(rules);
    setSaving(false);
  }, []);

  return (
    <div className="max-w-[640px]">
      <PolicyEditor rules={saved} onSave={handleSave} saving={saving} />
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 max-w-[64ch] text-pretty text-[13px] leading-[18px] text-secondary">
      {children}
    </p>
  );
}

export default function Page() {
  return (
    <PlaygroundShell
      title="Policy editor"
      description="Ordered rule list for agent approval policies. Each rule pairs an action, a scope glob, and a decision — and because matching is first-match-wins, the order of the list is itself part of the policy."
      breadcrumb={[{ label: "Policy editor" }]}
    >
      <Section
        title="With rules"
        hint="Drag to reorder · click to cycle · edit scope inline"
      >
        <Note>
          Each rule specifies an action (click to cycle: any / write_file /
          run_command), an inline-editable scope glob, and a decision (allow /
          ask / deny). The editor holds its own working copy and surfaces an
          unsaved-changes bar the moment anything differs from the last save.
        </Note>
        <EditorDemo initial={INITIAL_RULES} />
      </Section>

      <Section
        title="Precedence — first match wins"
        hint="Order is meaning"
      >
        <Note>
          The leading number on each row is its precedence. The agent walks the
          list top to bottom and stops at the first rule that matches, so a
          broad rule above a narrow one can hide it entirely.
        </Note>
        <Note>
          Below, rule 2 denies writes to <code>src/secrets/**</code> — but rule
          1 already allows all of <code>src/**</code> and sits above it, so the
          deny never fires. Drag rule 2 above rule 1 (or use the move controls)
          to give the deny precedence and watch the policy change meaning.
        </Note>
        <EditorDemo initial={SHADOWED_RULES} />
      </Section>

      <Section
        title="Delete, tombstone, undo"
        hint="Deletion is reversible until you save"
      >
        <Note>
          Deleting a rule does not remove it outright — it leaves a quiet
          tombstone in place with an Undo button. Undo restores the rule at its
          original position; Save clears the tombstones and persists what
          remains; Discard brings every deleted rule back. Nothing is lost until
          you choose Save, which keeps a mis-click from silently loosening a
          policy.
        </Note>
        <EditorDemo initial={INITIAL_RULES} />
      </Section>

      <Section title="Keyboard reorder" hint="No pointer required">
        <Note>
          Reordering works entirely from the keyboard. Tab to a row&rsquo;s drag
          handle, then:
        </Note>
        <ul className="mb-3 flex max-w-[64ch] flex-col gap-1.5 text-[13px] leading-[18px] text-secondary">
          <li className="flex items-center gap-2">
            <Kbd>Space</Kbd>
            <span>lifts the rule</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="inline-flex gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
            </span>
            <span>move it up or down</span>
          </li>
          <li className="flex items-center gap-2">
            <Kbd>Space</Kbd>
            <span>drops it in place</span>
          </li>
          <li className="flex items-center gap-2">
            <Kbd>Esc</Kbd>
            <span>cancels and returns the rule to its start</span>
          </li>
        </ul>
        <Note>
          The move-up / move-down arrows beside each row do the same thing in a
          single click, and are disabled at the ends of the list.
        </Note>
      </Section>

      <Section title="Accessibility" hint="Announced, not just visual">
        <Note>
          Every mutation is narrated to screen readers. A polite live region
          announces cycling (&ldquo;Decision: deny&rdquo;), deletion
          (&ldquo;Rule 3 deleted. Undo available.&rdquo;), restoration, and
          discards. Drag-and-drop routes through dnd-kit&rsquo;s announcement
          channel, reading the rule summary and its new position (&ldquo;moved
          to position 1 of 5&rdquo;). Decision is never carried by colour alone
          — the chip always spells out allow / ask / deny, and each row&rsquo;s
          accessible label mirrors its visible ordinal.
        </Note>
      </Section>

      <Section title="Empty state" hint="Static preview: this empty specimen does not persist Save">
        <div className="max-w-[640px]">
          <PolicyEditor rules={[]} onSave={() => {}} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
