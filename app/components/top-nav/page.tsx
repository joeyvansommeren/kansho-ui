"use client";

import * as React from "react";
import { GitBranch, Inbox, Share2 } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { TopNav } from "@/components/shell/top-nav";

export default function Page() {
  const [lastAction, setLastAction] = React.useState<string | null>(null);
  return (
    <PlaygroundShell
      title="Top nav"
      description="Compact 44px header. Carries the current location via breadcrumb, surfaces global search and notifications, exposes contextual icon actions, and pins the active user identity. Controls without a handler render as visibly inert static previews."
      breadcrumb={[{ label: "Top nav" }]}
    >
      <Section title="Mission detail (wired)" hint="All controls have live handlers — try clicking">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <TopNav
            crumbs={[
              { label: "Helix Labs", href: "/" },
              { label: "Missions", href: "/components/mission-board-card" },
              { label: "M-2014 · Audit log compaction", meta: "running" },
            ]}
            onSearchClick={() => setLastAction("search opened")}
            onNotificationsClick={() => setLastAction("notifications opened")}
            actions={[
              {
                id: "branch",
                label: "Branch session",
                icon: GitBranch,
                onClick: () => setLastAction("branch session"),
              },
              {
                id: "share",
                label: "Share",
                icon: Share2,
                onClick: () => setLastAction("share"),
              },
            ]}
            notificationsCount={4}
            user={{ name: "Avery", initials: "A", status: "online" }}
          />
          <div
            aria-live="polite"
            className="grid place-items-center px-6 py-16 text-[12px] text-tertiary"
          >
            {lastAction ? `Last action: ${lastAction}` : "(canvas)"}
          </div>
        </div>
      </Section>

      <Section
        title="Static preview"
        hint="No handlers wired — controls render visibly inert"
      >
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <TopNav
            crumbs={[
              { label: "Production" },
              { label: "Operations" },
            ]}
            actions={[
              { id: "inbox", label: "Incidents", icon: Inbox, badge: 2 },
            ]}
            notificationsCount={9}
            user={{ name: "Avery", initials: "A", status: "busy" }}
          />
          <div className="grid place-items-center px-6 py-16 text-[12px] text-tertiary">
            (canvas)
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
