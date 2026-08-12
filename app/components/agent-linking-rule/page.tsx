import { AgentLinkingRule } from "@/components/agent-setup/agent-linking-rule";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent linking rule"
      description="A routing rule: when a task from one agent matches a condition by capability, modality, workspace, or fallback, route it to another agent. Fallback rules catch everything unmatched."
      breadcrumb={[{ label: "Agent linking rule" }]}
    >
      <Section title="Rule set" hint="Ordered by priority — lowest fires first">
        <div className="flex max-w-[560px] flex-col gap-2">
          <AgentLinkingRule
            from="Plan & dispatch"
            to="Image annotator"
            match="modality"
            condition="task input contains an image attachment"
            priority={1}
          />
          <AgentLinkingRule
            from="Plan & dispatch"
            to="Sandbox runner"
            match="capability"
            condition="task requires code execution"
            priority={2}
          />
          <AgentLinkingRule
            from="Plan & dispatch"
            to="Design-system agent"
            match="workspace"
            condition="workspace = design-system"
            priority={3}
          />
          <AgentLinkingRule
            from="Plan & dispatch"
            to="Legacy summariser"
            match="fallback"
            condition="no other rule matches"
            priority={9}
            enabled={false}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
