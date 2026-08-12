import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Inbox,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { EmptyState } from "@/components/shell/empty-state";

export default function Page() {
  return (
    <PlaygroundShell
      title="Empty state"
      description="The family of empty / zero-data states across pages, panels, and rows. Quiet by default; can signal success, warning, or danger when state is meaningful."
      breadcrumb={[{ label: "Empty state" }]}
    >
      <Section title="Page" hint="Hero density">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <EmptyState
            icon={Sparkles}
            density="page"
            title="Nothing running yet"
            description="Spin up a mission to send your fleet to work. Drafts and templates stay tucked away under Missions › Drafts."
            primary={{ label: "Start a mission" }}
            secondary={{ label: "Browse templates" }}
          />
        </div>
      </Section>

      <Section
        title="Standout"
        hint="Dark hero panel (design.md §18) — an invitation, not an absence. Reads correctly in both themes."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl bg-canvas p-4">
            <EmptyState
              icon={Sparkles}
              density="page"
              title="Nothing running yet"
              description="Spin up a mission to send your fleet to work."
              primary={{ label: "Start a mission" }}
            />
          </div>
          <div className="rounded-xl bg-canvas p-4">
            <EmptyState
              icon={Sparkles}
              variant="standout"
              density="page"
              title="Nothing running yet"
              description="Spin up a mission to send your fleet to work."
              primary={{ label: "Start a mission" }}
              secondary={{ label: "Browse templates" }}
            />
          </div>
        </div>
      </Section>

      <Section title="Panel" hint="Mid-canvas density">
        <StateGrid
          cols={2}
          items={[
            {
              label: "Neutral",
              node: (
                <EmptyState
                  icon={Inbox}
                  title="Inbox is clear"
                  description="No approvals pending."
                  primary={{ label: "Configure approvals" }}
                />
              ),
            },
            {
              label: "Success",
              node: (
                <EmptyState
                  icon={CheckCircle2}
                  tone="success"
                  title="All systems quiet"
                  description="No incidents in the last 24 hours."
                />
              ),
            },
            {
              label: "Warning",
              node: (
                <EmptyState
                  icon={AlertTriangle}
                  tone="warning"
                  title="Awaiting input"
                  description="One mission needs a scope decision from you."
                  primary={{ label: "Review" }}
                />
              ),
            },
            {
              label: "Danger",
              node: (
                <EmptyState
                  icon={AlertTriangle}
                  tone="danger"
                  title="Connection lost"
                  description="We can't reach the orchestrator. Retrying in 8s."
                  primary={{ label: "Retry now" }}
                  secondary={{ label: "View status" }}
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Row" hint="Inline density">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <EmptyState
            icon={ListChecks}
            density="row"
            title="No steps yet"
            description="The plan will populate as the run reasons."
          />
        </div>
      </Section>

      <Section title="Custom illustration" hint="Override with any node">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <EmptyState
            density="panel"
            illustration={
              <div className="mb-3 flex items-center gap-1.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-border-default bg-surface">
                  <GitBranch className="h-4 w-4 text-icon-muted" strokeWidth={1.6} />
                </span>
                <span className="text-[10px] text-tertiary">→</span>
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-border-default bg-surface">
                  <GitBranch className="h-4 w-4 text-icon-muted" strokeWidth={1.6} />
                </span>
              </div>
            }
            title="No branches yet"
            description="Branch this session to explore an alternative without losing the current run."
            primary={{ label: "Branch session" }}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
