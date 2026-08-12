"use client";

import * as React from "react";
import { TabStrip, type SandboxTab } from "@/components/sandbox/tab-strip";
import { ScrollFade } from "@/components/ui/scroll-fade";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

const BASE_TABS: SandboxTab[] = [
  { id: "session", label: "session.ts", path: "src/auth/session.ts" },
  { id: "jwt", label: "jwt.ts", path: "src/auth/jwt.ts", dirty: true },
  { id: "middleware", label: "middleware.ts", path: "src/auth/middleware.ts", badge: { label: "New", tone: "success" } },
  { id: "login", label: "login-form.tsx", path: "src/components/login-form.tsx", badge: { label: "Agent", tone: "accent" } },
];

const MANY_TABS: SandboxTab[] = [
  { id: "t1", label: "session.ts" },
  { id: "t2", label: "jwt.ts", dirty: true },
  { id: "t3", label: "middleware.ts" },
  { id: "t4", label: "login-form.tsx", badge: { label: "Agent", tone: "accent" } },
  { id: "t5", label: "schema.sql" },
  { id: "t6", label: "routes.ts" },
  { id: "t7", label: "types.ts", dirty: true },
];

export default function TabStripPage() {
  const [active, setActive] = React.useState("jwt");
  const [tabs, setTabs] = React.useState<SandboxTab[]>(BASE_TABS);
  const nextId = React.useRef(10);

  const [active2, setActive2] = React.useState("t1");

  function handleClose(id: string) {
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (active === id && next.length > 0) {
      setActive(next[0].id);
    }
  }

  function handleNew() {
    const id = `new-${nextId.current++}`;
    setTabs((prev) => [...prev, { id, label: `untitled-${nextId.current}.ts`, dirty: true }]);
    setActive(id);
  }

  return (
    <PlaygroundShell
      title="Tab strip"
      description="A sandbox file-browser strip. Tabs carry a dirty dot, agent badge, and close button. The close button is quiet chrome — hidden at rest, revealed on row hover or keyboard focus."
      breadcrumb={[{ label: "Tab strip" }]}
    >
      <Section title="Interactive — close & new" hint="Try tabbing through — close buttons reveal on focus">
        <TabStrip
          tabs={tabs}
          active={active}
          onSelect={setActive}
          onClose={handleClose}
          onNew={handleNew}
          className="rounded-xl border border-border-soft"
        />
      </Section>

      <Section title="Overflow scroll">
        {/* ScrollFade adds an edge fade so the clipped last tab reads as "more to scroll" */}
        <ScrollFade
          label="Session tabs"
          className="max-w-sm rounded-xl border border-border-soft"
          fadeToClassName="from-sidebar"
        >
          <TabStrip
            tabs={MANY_TABS}
            active={active2}
            onSelect={setActive2}
            className="w-max min-w-full overflow-x-visible"
          />
        </ScrollFade>
      </Section>

      <Section title="Read-only — no close, no new" hint="Static preview — tab selection is not wired">
        <TabStrip
          tabs={BASE_TABS}
          active="session"
          onSelect={() => {}}
          className="rounded-xl border border-border-soft"
        />
      </Section>
    </PlaygroundShell>
  );
}
