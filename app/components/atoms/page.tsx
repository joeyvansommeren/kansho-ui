"use client";

import * as React from "react";
import { ArrowRight, Plus, Search, Settings2, Trash2 } from "lucide-react";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Toggle } from "@/components/ui/toggle";
import { Tag } from "@/components/ui/tag";
import { AgentDot } from "@/components/ui/agent-dot";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { Spinner } from "@/components/loaders/spinner";
import { ThemeToggle } from "@/components/shell/theme-toggle";

export default function AtomsPage() {
  const [toggled, setToggled] = React.useState(true);
  const [check, setCheck] = React.useState<boolean | "indeterminate">(true);

  return (
    <PlaygroundShell
      title="Atoms"
      description="The token-driven core. Each tile shows one component in its expected states."
      breadcrumb={[{ label: "Atoms" }]}
    >
      <Section title="Button — variants × sizes × states" hint="primary / secondary / ghost / destructive">
        <StateGrid
          cols={4}
          items={[
            { label: "Primary / md", node: <Button>Continue</Button> },
            { label: "Primary / sm", node: <Button size="sm">Run</Button> },
            { label: "Secondary", node: <Button variant="secondary">Cancel</Button> },
            { label: "Ghost", node: <Button variant="ghost">Skip</Button> },
            { label: "Destructive", node: <Button variant="destructive"><Trash2 className="h-3.5 w-3.5" />Delete</Button> },
            { label: "With leading icon", node: <Button variant="secondary"><Plus className="h-3.5 w-3.5" />New run</Button> },
            { label: "With trailing icon", node: <Button>Approve<ArrowRight className="h-3.5 w-3.5" /></Button> },
            { label: "Loading", node: <Button loading>Working</Button> },
            { label: "Disabled", node: <Button disabled>Disabled</Button> },
          ]}
        />
      </Section>

      <Section title="Icon button">
        <StateGrid
          cols={5}
          items={[
            { label: "Default", node: <IconButton aria-label="Settings"><Settings2 /></IconButton> },
            { label: "With tooltip", node: (
              <Tooltip content="Open settings">
                <IconButton aria-label="Settings"><Settings2 /></IconButton>
              </Tooltip>
            ) },
            { label: "Active", node: <IconButton aria-label="Settings" className="bg-surface-muted text-icon"><Settings2 /></IconButton> },
            { label: "Disabled", node: <IconButton aria-label="Settings" disabled className="opacity-40"><Settings2 /></IconButton> },
            { label: "Search", node: <IconButton aria-label="Search"><Search /></IconButton> },
          ]}
        />
      </Section>

      <Section title="Input & textarea">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.04em] text-tertiary">Default</div>
            <Input aria-label="Search threads" placeholder="Search threads" />
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.04em] text-tertiary">Populated</div>
            <Input aria-label="Project name" defaultValue="apollo-orchestrator" />
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.04em] text-tertiary">Disabled</div>
            <Input aria-label="Locked input" placeholder="Locked" disabled />
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.04em] text-tertiary">Textarea</div>
            <Textarea
              aria-label="Task instructions"
              defaultValue={"List every Stripe customer with overdue invoices and draft a one-line nudge per account."}
            />
          </div>
        </div>
      </Section>

      <Section title="Toggle / checkbox">
        <StateGrid
          cols={4}
          items={[
            { label: "Toggle on", node: <Toggle checked={toggled} onCheckedChange={setToggled} aria-label="Auto-approve" /> },
            { label: "Toggle off (sm)", node: <Toggle size="sm" checked={!toggled} onCheckedChange={(v) => setToggled(!v)} aria-label="Verbose logs" /> },
            { label: "Toggle disabled", node: <Toggle checked disabled onCheckedChange={() => {}} aria-label="Locked" /> },
            { label: "Checkbox", node: <Checkbox checked={check === true} onCheckedChange={(v) => setCheck(v)} aria-label="Pin" /> },
          ]}
        />
      </Section>

      <Section title="Tag / chip">
        <StateGrid
          cols={5}
          items={[
            { label: "Neutral", node: <Tag>filesystem</Tag> },
            { label: "Accent", node: <Tag tone="accent">claude-sonnet-4.6</Tag> },
            { label: "Success", node: <Tag tone="success">verified</Tag> },
            { label: "Warning", node: <Tag tone="warning">awaiting input</Tag> },
            { label: "Danger", node: <Tag tone="danger">scope denied</Tag> },
            { label: "Removable", node: <Tag tone="accent" onRemove={() => undefined}>read /repo</Tag> },
          ]}
        />
      </Section>

      <Section title="Agent dot">
        <StateGrid
          cols={4}
          items={[
            { label: "Blue (sm)", node: <AgentDot tone="blue" size="sm" /> },
            { label: "Green (sm)", node: <AgentDot tone="green" size="sm" /> },
            { label: "Amber (sm)", node: <AgentDot tone="amber" size="sm" /> },
            { label: "Red (sm)", node: <AgentDot tone="red" size="sm" /> },
            { label: "Neutral (sm)", node: <AgentDot tone="neutral" size="sm" /> },
            { label: "Blue (md)", node: <AgentDot tone="blue" size="md" /> },
            { label: "Green (md)", node: <AgentDot tone="green" size="md" /> },
          ]}
        />
      </Section>

      <Section title="Spinner" hint="The kit-wide running / loading renderer (BrailleLoader). Colour is inherited — freezes on its densest frame under reduced motion.">
        <StateGrid
          cols={4}
          items={[
            { label: "xs", node: <Spinner size="xs" /> },
            { label: "sm (default)", node: <Spinner size="sm" /> },
            { label: "md", node: <Spinner size="md" /> },
            { label: "Tinted (accent)", node: <Spinner size="md" className="text-accent" /> },
            { label: "On a button", node: <Button loading size="sm">Saving</Button> },
            { label: "Labelled (role=status)", node: <Spinner size="md" label="Loading" /> },
          ]}
        />
      </Section>

      <Section title="Badge">
        <StateGrid
          cols={5}
          items={[
            { label: "Dot", node: <Badge variant="dot" tone="success" /> },
            { label: "Numeric", node: <Badge variant="numeric" tone="accent">3</Badge> },
            { label: "Pill / success", node: <Badge tone="success">complete</Badge> },
            { label: "Pill / info", node: <Badge tone="info">queued</Badge> },
            { label: "Pill / warning", node: <Badge tone="warning">retrying</Badge> },
            { label: "Pill / danger", node: <Badge tone="danger">failed</Badge> },
          ]}
        />
      </Section>

      <Section title="Tooltip">
        <StateGrid
          cols={4}
          items={[
            { label: "Top", node: <Tooltip content="Token budget remaining"><span className="text-[12px] text-secondary underline-offset-4 hover:underline">Hover me</span></Tooltip> },
            { label: "Right", node: <Tooltip side="right" content="Always-allow scope"><span className="text-[12px] text-secondary underline-offset-4 hover:underline">Hover</span></Tooltip> },
            { label: "Bottom", node: <Tooltip side="bottom" content="Last run 3m ago"><span className="text-[12px] text-secondary underline-offset-4 hover:underline">Hover</span></Tooltip> },
            { label: "Left", node: <Tooltip side="left" content="Estimated cost"><span className="text-[12px] text-secondary underline-offset-4 hover:underline">Hover</span></Tooltip> },
          ]}
        />
      </Section>

      <Section title="Theme toggle">
        <ThemeToggle />
      </Section>
    </PlaygroundShell>
  );
}
