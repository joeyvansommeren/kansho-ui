import { RoleInstructionEditor } from "@/components/agent-setup/role-instruction-editor";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Role and instruction editor"
      description="The role and instruction sheet for one agent: role, goal, system instruction, model, temperature, and toolset. Shown read-only here — wire the fields to inputs in product."
      breadcrumb={[{ label: "Role and instruction editor" }]}
    >
      <Section title="Researcher">
        <div className="max-w-[560px]">
          <RoleInstructionEditor
            value={{
              role: "Researcher",
              goal: "Find and summarise the three most credible sources for a given claim.",
              instruction:
                "You are a careful research assistant. Prefer primary sources. Cite every claim with a URL. If sources disagree, surface the disagreement rather than picking a side. Never fabricate a citation.",
              model: "claude-sonnet-4-6",
              temperature: 0.3,
              toolset: ["web.search", "web.fetch", "summarise"],
            }}
          />
        </div>
      </Section>

      <Section title="Reviewer — higher temperature">
        <div className="max-w-[560px]">
          <RoleInstructionEditor
            value={{
              role: "Reviewer",
              goal: "Critique a draft for clarity, accuracy, and tone before it ships.",
              instruction:
                "You are a demanding but constructive editor. Point out weak arguments, unclear sentences, and unverified claims. Suggest concrete fixes. Keep feedback specific and ordered by severity.",
              model: "claude-opus-4-7",
              temperature: 0.8,
              toolset: ["read", "annotate"],
            }}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
