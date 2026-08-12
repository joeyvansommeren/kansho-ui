import {
  SharedMemoryMatrix,
  type MatrixAgent,
} from "@/components/memory/shared-memory-matrix";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import type { MemoryLayer } from "@/components/memory/memory-types";

const LAYERS: MemoryLayer[] = [
  "conversation",
  "session",
  "user",
  "organization",
  "agent-private",
];

const AGENTS: MatrixAgent[] = [
  {
    id: "orch",
    name: "Orchestrator",
    access: {
      conversation: "read-write",
      session: "read-write",
      user: "read",
      organization: "read-write",
      "agent-private": "read-write",
    },
  },
  {
    id: "research",
    name: "Research agent",
    access: {
      conversation: "read",
      session: "read-write",
      user: "read",
      organization: "read",
      "agent-private": "read-write",
    },
  },
  {
    id: "audit",
    name: "Audit writer",
    access: {
      conversation: "read",
      session: "read",
      user: "none",
      organization: "read-write",
      "agent-private": "none",
    },
  },
  {
    id: "support",
    name: "Support agent",
    access: {
      conversation: "read-write",
      session: "read",
      user: "read",
      organization: "read",
      "agent-private": "read-write",
    },
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Shared memory matrix"
      description="Which agents may read or write each memory layer. The buyer designs isolation: who shares context, who is walled off, who can only observe."
      breadcrumb={[{ label: "Shared memory matrix" }]}
    >
      <Section title="Crew access map">
        <SharedMemoryMatrix
          caption="research crew · memory access"
          agents={AGENTS}
          layers={LAYERS}
        />
      </Section>
    </PlaygroundShell>
  );
}
