import {
  RetrievedContextInspector,
  type RetrievedItem,
} from "@/components/memory/retrieved-context-inspector";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const ITEMS: RetrievedItem[] = [
  {
    id: "r-1",
    fact: "Avery prefers one-paragraph postmortems with a checklist.",
    scope: "user-scoped",
    op: "retrieved",
    relevance: 0.92,
    tokens: 38,
  },
  {
    id: "r-2",
    fact: "Production cut-overs need two approvals above 0.5% drift.",
    scope: "organization-shared",
    op: "retrieved",
    relevance: 0.81,
    tokens: 44,
  },
  {
    id: "r-3",
    fact: "Current session lock is on audit.logs since 14:02.",
    scope: "session-scoped",
    op: "retrieved",
    relevance: 0.64,
    tokens: 27,
  },
  {
    id: "r-4",
    fact: "Avery lives in Example City, Exampleland.",
    scope: "user-scoped",
    op: "ignored",
    relevance: 0.22,
    tokens: 0,
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Retrieved context inspector"
      description="What memory was pulled for the current answer — relevance score and token cost per item, with ignored low-relevance hits shown dimmed. Makes retrieval auditable and cost-aware."
      breadcrumb={[{ label: "Retrieved context inspector" }]}
    >
      <Section title="Retrieval for one answer">
        <div className="max-w-[520px]">
          <RetrievedContextInspector
            query="Write the incident postmortem for the audit drift."
            items={ITEMS}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
