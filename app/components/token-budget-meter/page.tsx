import { TokenBudgetMeter } from "@/components/control-plane/token-budget-meter";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Token budget meter"
      description="Live spend against a token cap. Stacks token and dollar progress with an optional segmented breakdown so the operator sees where the spend went, not just how much remains."
      breadcrumb={[{ label: "Token budget meter" }]}
    >
      <Section title="Mission-scoped budget with breakdown">
        <TokenBudgetMeter
          scope="mission M-2014"
          used={412000}
          max={500000}
          cost={9.84}
          costMax={12}
          forecast="will hit cap in ~6m at current rate"
          segments={[
            { id: "plan", label: "plan", tokens: 142000, tone: "accent" },
            { id: "tools", label: "tools", tokens: 188000, tone: "warning" },
            { id: "memory", label: "memory", tokens: 52000, tone: "neutral" },
            { id: "reflect", label: "reflect", tokens: 30000, tone: "success" },
          ]}
        />
      </Section>

      <Section title="Comfortable headroom">
        <TokenBudgetMeter
          scope="agent · audit-writer"
          used={88000}
          max={400000}
          cost={1.32}
          costMax={6}
          segments={[
            { id: "plan", label: "plan", tokens: 24000, tone: "accent" },
            { id: "write", label: "write", tokens: 56000, tone: "success" },
            { id: "review", label: "review", tokens: 8000, tone: "neutral" },
          ]}
        />
      </Section>

      <Section title="Without segmentation">
        <TokenBudgetMeter
          scope="run R-1039"
          used={5400}
          max={6000}
          cost={0.18}
          costMax={0.2}
        />
      </Section>
    </PlaygroundShell>
  );
}
