import { WorkflowEdge, type WorkflowEdgeTone } from "@/components/workflow/workflow-edge";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";

function EdgePreview({
  tone,
  edgeStyle,
  animated,
  label,
}: {
  tone?: WorkflowEdgeTone;
  edgeStyle?: "solid" | "dashed";
  animated?: boolean;
  label?: string;
}) {
  return (
    <div className="relative h-[140px] w-full overflow-hidden rounded-lg border border-border-soft bg-canvas">
      <span className="absolute left-6 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-accent ring-4 ring-accent/20" />
      <span className="absolute right-6 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-surface-muted ring-4 ring-border-soft" />
      <WorkflowEdge
        from={{ x: 30, y: 70 }}
        to={{ x: 270, y: 70 }}
        tone={tone}
        edgeStyle={edgeStyle}
        animated={animated}
        label={label}
      />
    </div>
  );
}

export default function Page() {
  return (
    <PlaygroundShell
      title="Workflow edge"
      description="Pure-SVG curved connector between two workflow ports. Tone signals state; dashed + animated suggests in-flight data."
      breadcrumb={[{ label: "Workflow edge" }]}
    >
      <Section title="Tone variants" hint="Idle, active, success, warning, error">
        <StateGrid
          cols={5}
          items={(["idle", "active", "success", "warning", "error"] as const).map(
            (tone) => ({
              label: tone,
              node: <EdgePreview tone={tone} />,
            }),
          )}
        />
      </Section>

      <Section title="Style + motion">
        <StateGrid
          cols={3}
          items={[
            {
              label: "Solid",
              node: <EdgePreview tone="active" />,
            },
            {
              label: "Dashed",
              node: <EdgePreview tone="warning" edgeStyle="dashed" />,
            },
            {
              label: "Animated (in-flight)",
              node: <EdgePreview tone="active" animated label="Streaming" />,
            },
          ]}
        />
      </Section>

      <Section title="Routing" hint="Vertical, diagonal, return-loop">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative h-[200px] overflow-hidden rounded-lg border border-border-soft bg-canvas">
            <span className="absolute left-1/2 top-6 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-accent ring-4 ring-accent/20" />
            <span className="absolute left-1/2 bottom-6 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-surface-muted ring-4 ring-border-soft" />
            <WorkflowEdge from={{ x: 150, y: 22 }} to={{ x: 150, y: 174 }} tone="active" label="next" />
          </div>
          <div className="relative h-[200px] overflow-hidden rounded-lg border border-border-soft bg-canvas">
            <span className="absolute left-6 top-6 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent/20" />
            <span className="absolute right-6 bottom-6 h-2.5 w-2.5 rounded-full bg-surface-muted ring-4 ring-border-soft" />
            <WorkflowEdge from={{ x: 30, y: 30 }} to={{ x: 270, y: 174 }} tone="success" />
          </div>
          <div className="relative h-[200px] overflow-hidden rounded-lg border border-border-soft bg-canvas">
            <span className="absolute left-6 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-danger-strong ring-4 ring-danger-strong/20" />
            <span className="absolute right-6 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-surface-muted ring-4 ring-border-soft" />
            <WorkflowEdge
              from={{ x: 30, y: 100 }}
              to={{ x: 270, y: 100 }}
              tone="error"
              edgeStyle="dashed"
              label="Retry"
            />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
