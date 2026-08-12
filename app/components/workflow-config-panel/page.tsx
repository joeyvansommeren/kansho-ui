"use client";

import * as React from "react";
import { Bot } from "lucide-react";
import {
  WorkflowConfigPanel,
  ConfigGroup,
} from "@/components/workflow/workflow-config-panel";
import { WorkflowNode } from "@/components/workflow/workflow-node";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { Button } from "@/components/ui/button";
import { NumberStepper } from "@/components/inputs/number-stepper";
import { Select } from "@/components/inputs/select";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const TABS = ["Inputs", "Behaviour", "Output"];

export default function Page() {
  // Closed on load so the docs behind the sheet are readable on first paint;
  // the "Open config panel" trigger below demonstrates the open state.
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState(TABS[0]);
  const [autoRetry, setAutoRetry] = React.useState(true);
  const [maxTokens, setMaxTokens] = React.useState(8000);
  const [model, setModel] = React.useState("claude-opus-4-7");
  const [inputPort, setInputPort] = React.useState("rows");

  return (
    <PlaygroundShell
      title="Workflow config panel"
      description="Right-anchored configuration drawer for a selected workflow node. Composes the Sheet primitive with tabs, config groups, and the field/input family."
      breadcrumb={[{ label: "Workflow config panel" }]}
    >
      <Section title="Live preview" hint="Open the panel against a static canvas">
        <div className="relative">
          <WorkflowCanvas height={420}>
            <WorkflowNode
              title="Plan & dispatch"
              type="agent"
              icon={<Bot className="h-3 w-3" strokeWidth={1.8} />}
              status="running"
              x={120}
              y={120}
              selected
              inputs={[{ id: "in", label: "Rows", type: "data", connected: true }]}
              outputs={[
                { id: "out", label: "Dispatch", type: "control", connected: true },
              ]}
            />
            <div className="absolute right-3 top-3">
              <Button size="sm" onClick={() => setOpen(true)}>
                Open config
              </Button>
            </div>
          </WorkflowCanvas>

          <WorkflowConfigPanel
            open={open}
            onClose={() => setOpen(false)}
            nodeTitle="Plan & dispatch"
            nodeType="agent"
            status="running"
            description="Routes incoming missions to specialist agents based on priority and skill match."
            tabs={TABS}
            activeTab={tab}
            onTabChange={setTab}
            footer={
              <>
                <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={() => setOpen(false)}>
                  Save changes
                </Button>
              </>
            }
          >
            {tab === "Inputs" && (
              <>
                <ConfigGroup
                  title="Identification"
                  description="How this node appears in the canvas and audit log."
                >
                  <Field label="Node name" htmlFor="cfg-name">
                    <Input id="cfg-name" defaultValue="Plan & dispatch" />
                  </Field>
                  <Field
                    label="Description"
                    htmlFor="cfg-desc"
                    hint="Shown beneath the node title."
                  >
                    <Textarea
                      id="cfg-desc"
                      rows={3}
                      defaultValue="Routes incoming missions to specialist agents based on priority and skill match."
                    />
                  </Field>
                </ConfigGroup>
                <ConfigGroup title="Source binding">
                  <Field label="Input port" htmlFor="cfg-in">
                    <Select
                      options={[
                        { value: "rows", label: "Rows (data)" },
                        { value: "tick", label: "Tick (trigger)" },
                      ]}
                      value={inputPort}
                      onValueChange={setInputPort}
                    />
                  </Field>
                </ConfigGroup>
              </>
            )}
            {tab === "Behaviour" && (
              <>
                <ConfigGroup title="Model">
                  <Field label="Model" htmlFor="cfg-model">
                    <Select
                      options={[
                        { value: "claude-opus-4-7", label: "claude-opus-4-7" },
                        { value: "claude-sonnet-4-6", label: "claude-sonnet-4-6" },
                        { value: "claude-haiku-4-5", label: "claude-haiku-4-5" },
                      ]}
                      value={model}
                      onValueChange={(v) => setModel(v)}
                    />
                  </Field>
                  <Field
                    label="Max tokens per run"
                    htmlFor="cfg-tokens"
                    hint="Caps spend per dispatched job."
                  >
                    <NumberStepper
                      value={maxTokens}
                      onChange={setMaxTokens}
                      min={1000}
                      max={200000}
                      step={1000}
                      unit="tok"
                    />
                  </Field>
                </ConfigGroup>
                <ConfigGroup title="Retry policy">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-primary">
                        Auto retry on transient failure
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-tertiary">
                        Retries up to 3 times with exponential backoff before
                        escalating.
                      </p>
                    </div>
                    <Toggle
                      checked={autoRetry}
                      onCheckedChange={setAutoRetry}
                      aria-label="Auto retry"
                    />
                  </div>
                </ConfigGroup>
              </>
            )}
            {tab === "Output" && (
              <>
                <ConfigGroup title="Output ports">
                  <Field label="Primary output" htmlFor="cfg-out">
                    <Input id="cfg-out" defaultValue="Dispatch" />
                  </Field>
                  <Field
                    label="Error output"
                    htmlFor="cfg-err"
                    hint="Routed to the failure lane."
                  >
                    <Input id="cfg-err" defaultValue="Error" />
                  </Field>
                </ConfigGroup>
              </>
            )}
          </WorkflowConfigPanel>
        </div>
      </Section>

      <Section title="Trigger only">
        <Button size="sm" onClick={() => setOpen(true)}>
          Open config panel
        </Button>
      </Section>
    </PlaygroundShell>
  );
}
