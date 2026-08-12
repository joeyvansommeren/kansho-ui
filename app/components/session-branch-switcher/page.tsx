"use client";

import * as React from "react";
import {
  SessionBranchSwitcher,
  type SessionBranchOption,
} from "@/components/control-plane/session-branch-switcher";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const BRANCHES: SessionBranchOption[] = [
  {
    id: "main",
    label: "main",
    status: "12 messages · current",
    current: true,
    tone: "success",
  },
  {
    id: "exp-eviction",
    label: "exp/eviction-policy",
    base: "main · 3 msgs ago",
    status: "exploring eviction tradeoffs",
    tone: "accent",
    pending: 2,
  },
  {
    id: "alt-tone",
    label: "alt/tone-warmer",
    base: "main · 8 msgs ago",
    status: "rewrite with warmer tone",
    tone: "neutral",
  },
  {
    id: "rec-redo",
    label: "recover/redo-step-4",
    base: "main · 14 msgs ago",
    status: "rolled back · awaiting input",
    tone: "warning",
    pending: 1,
  },
];

export default function Page() {
  const [value, setValue] = React.useState("main");
  const [branches, setBranches] = React.useState(BRANCHES);
  const [lastAction, setLastAction] = React.useState("none");

  const forkBranch = () => {
    const id = `fork-${branches.length}`;
    setBranches((curr) => [
      ...curr,
      {
        id,
        label: `fork/${curr.length}`,
        base: value,
        status: "new local demo branch",
        tone: "accent",
      },
    ]);
    setValue(id);
    setLastAction(`forked ${id} from ${value}`);
  };

  const mergeBranch = (id: string) => {
    setBranches((curr) => curr.filter((branch) => branch.id !== id));
    setLastAction(`merged ${id} into ${value}`);
  };

  return (
    <PlaygroundShell
      title="Session branch switcher"
      description="Like git branch for a conversation. Lets the operator fork the current session, switch between alternative paths, and merge a branch back in when the experiment proves out."
      breadcrumb={[{ label: "Session branch switcher" }]}
    >
      <Section title="Inline switcher" hint="Live demo — switching, forking, and merging update the state below">
        <div className="rounded-xl border border-border-soft bg-surface p-3">
          <SessionBranchSwitcher
            branches={branches}
            value={value}
            onChange={setValue}
            onFork={forkBranch}
            onMerge={mergeBranch}
          />
          <p className="mt-3 text-[11px] text-tertiary">
            Selected branch: <span className="font-mono text-secondary">{value}</span>
          </p>
          <p className="mt-1 text-[11px] text-tertiary">
            Demo action: <span className="font-mono text-secondary">{lastAction}</span>
          </p>
        </div>
      </Section>

      <Section title="In a session header" hint="Header placement preview — switching and forking are wired here; merge is omitted in the tighter layout">
        <div className="flex items-center gap-3 rounded-md border border-border-soft bg-surface px-3 py-2">
          <span className="text-[12px] text-secondary">Session</span>
          <span className="font-mono text-[11px] text-tertiary">S-2014-08</span>
          <span className="text-tertiary">/</span>
          <SessionBranchSwitcher
            branches={branches}
            value={value}
            onChange={setValue}
            onFork={forkBranch}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
