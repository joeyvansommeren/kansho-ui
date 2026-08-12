import { CommunicationGraphSample } from "@/components/control-plane/agent-communication-graph";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent communication graph"
      description="Composes the workflow canvas + node + edge primitives into an actor-style graph: orchestrator, agents, tools, and humans, with labelled message edges between them."
      breadcrumb={[{ label: "Agent communication graph" }]}
    >
      <Section title="Live communication topology" hint="Active edges animate. Click a node to inspect.">
        <CommunicationGraphSample />
      </Section>

      <Section title="Notes">
        <ul className="list-disc space-y-1 pl-5 text-[12px] text-secondary">
          <li>Animated edges represent in-flight messages. Dashed edges represent pending dispatch.</li>
          <li>Warning-toned edges flag handoffs that require human approval.</li>
          <li>Selecting a node would normally open the process inspector in the right pane.</li>
        </ul>
      </Section>
    </PlaygroundShell>
  );
}
