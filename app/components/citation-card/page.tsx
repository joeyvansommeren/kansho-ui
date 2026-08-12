"use client";

import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";
import {
  CitationCard,
  InlineCitation,
} from "@/components/agent/citation-card";
import { SourcePillGroup } from "@/components/agent/conversation-rich";

export default function CitationCardPage() {
  return (
    <PlaygroundShell
      title="Citation card"
      description="Where a fact in the conversation came from. Stack of cards below a message, or inline numeric badges wired to jump to the matching source."
      breadcrumb={[
        { label: "Citation card" },
      ]}
    >
      <Section title="Card — kinds">
        <StateGrid
          cols={2}
          items={[
            {
              label: "web",
              node: (
                <CitationCard
                  index={1}
                  kind="web"
                  title="On purposeful interface design"
                  source="example.com/method"
                  url="https://example.com/method"
                  snippet="We try to make every detail purposeful. The fewer ornaments, the more the work itself speaks."
                  retrievedAt="2026-05-20"
                />
              ),
            },
            {
              label: "doc",
              node: (
                <CitationCard
                  index={2}
                  kind="doc"
                  title="Audit log — schema"
                  source="docs/internal/audit-log.md"
                  snippet="event ∈ {tool, read, write, delete, network, approval, auth, run}. New types require a migration."
                  retrievedAt="today"
                />
              ),
            },
            {
              label: "code",
              node: (
                <CitationCard
                  index={3}
                  kind="code"
                  title="risk.ts — risk()"
                  source="lib/risk.ts:14"
                  snippet="return commit.touchesSchema ? 'high' : 'medium';"
                />
              ),
            },
            {
              label: "memory",
              node: (
                <CitationCard
                  index={4}
                  kind="memory"
                  title="Avery prefers single bundled PRs for refactors"
                  source="memory/feedback_pr-style.md"
                  retrievedAt="2026-03-15"
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Inline citations in prose">
        <div className="max-w-[680px] rounded-lg border border-border-soft bg-surface p-4 text-[13px] leading-5 text-primary">
          <p>
            The audit-log enum requires a migration whenever a new event type
            is added <InlineCitation index={2} title="docs/internal/audit-log.md" onClick={() => document.getElementById("source-doc")?.scrollIntoView({ block: "center", behavior: "smooth" })} />. The
            current diff adds <code>delete</code> without a backfill{" "}
            <InlineCitation index={3} title="lib/risk.ts:14" onClick={() => document.getElementById("source-code")?.scrollIntoView({ block: "center", behavior: "smooth" })} />, which contradicts the
            documented procedure.
          </p>
        </div>
      </Section>

      <Section title="Source pills with favicons">
        <div className="max-w-[720px] rounded-lg border border-border-soft bg-surface p-4">
          <SourcePillGroup
            sources={[
              { domain: "ibelick.com", label: "ibelick.com", href: "https://ibelick.com" },
              { domain: "google.com", label: "google.com", href: "https://google.com", active: true },
              { domain: "figma.com", label: "figma.com", href: "https://figma.com" },
              { domain: "github.com", label: "github.com", href: "https://github.com" },
              { domain: "wikipedia.org", label: "wikipedia.org", href: "https://wikipedia.org" },
            ]}
          />
          <div className="mt-3 max-w-[520px] rounded-lg border border-border-soft bg-canvas p-4">
            <div className="flex items-center gap-2 text-[13px] font-medium text-primary">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-surface-muted text-[10px] text-tertiary">
                G
              </span>
              google.com
            </div>
            <div className="mt-4 text-[15px] font-semibold text-primary">
              Google
            </div>
            <p className="mt-3 text-[13px] leading-5 text-secondary">
              Search the world&apos;s information, including webpages, images,
              videos and more....
            </p>
          </div>
        </div>
      </Section>

      <Section title="Stacked under a message">
        <div className="max-w-[680px] rounded-lg border border-border-soft bg-surface p-4">
          <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
            Assistant · sources
          </div>
          <div className="flex flex-col gap-2">
            <div id="source-doc" className="scroll-mt-6">
              <CitationCard
                index={2}
                kind="doc"
                title="Audit log — schema"
                source="docs/internal/audit-log.md"
              />
            </div>
            <div id="source-code" className="scroll-mt-6">
              <CitationCard
                index={3}
                kind="code"
                title="risk.ts — risk()"
                source="lib/risk.ts:14"
              />
            </div>
            <CitationCard
              index={4}
              kind="web"
              title="Postgres: REINDEX CONCURRENTLY"
              source="postgresql.org/docs"
              url="https://www.postgresql.org/docs/current/sql-reindex.html"
            />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
