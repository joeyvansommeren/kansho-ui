"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Toast, Toaster, useToast } from "@/components/surfaces/toast";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";

export default function Page() {
  return (
    <Toaster>
      <PlaygroundShell
        title="Toast"
        description="Transient feedback for async outcomes and destructive actions. Quiet elevated surface, icon-plus-text status, and an optional undo affordance."
        breadcrumb={[{ label: "Toast" }]}
      >
        <Section title="Tones" hint="Icon + text always — never colour-only status">
          <div className="flex max-w-[420px] flex-col gap-2">
            <Toast title="Changes saved" />
            <Toast tone="success" title="Run completed" />
            <Toast tone="warning" title="Approaching rate limit" />
            <Toast tone="danger" title="Deployment failed" />
          </div>
        </Section>

        <Section title="With description">
          <div className="max-w-[420px]">
            <Toast
              tone="success"
              title="Memory promoted"
              description="3 working facts moved to persistent memory for this workspace."
            />
          </div>
        </Section>

        <Section title="Static examples with actions and dismiss" hint="Undo slot and persistent dismiss">
          <div className="flex max-w-[420px] flex-col gap-2">
            <Toast
              title="Task archived"
              action={{ label: "Undo", onClick: () => {} }}
              onDismiss={() => {}}
            />
            <Toast
              tone="danger"
              title="Secret rotation failed"
              description="This toast persists until dismissed."
              onDismiss={() => {}}
            />
          </div>
        </Section>

        <ToasterDemo />

        <Section title="Usage" hint="Guidance">
          <UsageNotes
            dos={[
              "Fire through useToast for outcomes the operator did not sit and wait for.",
              "Pair a reversible action with an Undo action, wired to real state.",
              "Set duration: Infinity for danger toasts that need acknowledgement.",
            ]}
            donts={[
              "Use a toast for a blocking confirmation — reach for a dialog.",
              "Stack more than a few at once; the viewport shows max 3.",
              "Rely on colour alone — every tone carries an icon and text twin.",
            ]}
            whenToUse="Async outcomes, background completions, and reversible destructive actions."
            whenNotToUse="Anything the operator must act on before continuing, or long-lived status."
          />
        </Section>

        <Section title="Accessibility" hint="Keyboard & screen reader">
          <A11yNotes
            keyboard={[
              { keys: "Tab", action: "Move focus to the Undo action or the dismiss button." },
              { keys: ["Enter", "Space"], action: "Activate the focused action or dismiss button." },
            ]}
            announces={[
              "Danger tone renders role=\"alert\" and interrupts the screen reader.",
              "Other tones render role=\"status\" with aria-live=\"polite\".",
              "The dismiss control carries aria-label=\"Dismiss\".",
            ]}
            notSupported={[
              "Auto-dismiss timer (5s default) pauses on hover or focus, not on keyboard-only reading.",
            ]}
          />
        </Section>

        <Section title="Props" hint="Toast + useToast">
          <PropsTable
            rows={[
              { component: "Toast", prop: "title", type: "string", required: true, description: "Primary line of feedback." },
              { component: "Toast", prop: "tone", type: "'neutral' | 'success' | 'warning' | 'danger'", default: "'neutral'", description: "Sets the icon and tint; danger interrupts the screen reader." },
              { component: "Toast", prop: "description", type: "string", description: "Optional supporting line." },
              { component: "Toast", prop: "action", type: "{ label, onClick }", description: "Optional single action, typically Undo." },
              { component: "Toast", prop: "onDismiss", type: "() => void", description: "Renders a dismiss button; the toast persists until dismissed." },
              { component: "Toast", prop: "icon", type: "ReactNode", description: "Override the tone's default icon." },
              { component: "useToast", prop: "toast", type: "(options) => string", description: "Fires a toast through the provider; returns its id." },
              { component: "useToast", prop: "dismiss", type: "(id) => void", description: "Dismisses a live toast by id." },
              { component: "ToastOptions", prop: "duration", type: "number", default: "5000", description: "ms before auto-dismiss; Infinity keeps it until dismissed." },
            ]}
          />
        </Section>
      </PlaygroundShell>
    </Toaster>
  );
}

/** Fires live toasts through the provider, including an Undo wired to state. */
function ToasterDemo() {
  const { toast } = useToast();
  const [archived, setArchived] = React.useState(false);

  return (
    <Section title="Live via useToast" hint="Fired through the Toaster provider — bottom-right viewport, max 3 visible">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast({ title: "Changes saved" })}
          >
            Neutral
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              toast({
                tone: "success",
                title: "Run completed",
                description: "R-1042 finished in 4m 12s.",
              })
            }
          >
            Success + description
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              toast({
                tone: "warning",
                title: "Approaching rate limit",
                duration: Infinity,
              })
            }
          >
            Persistent (dismiss)
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              toast({
                tone: "danger",
                title: "Deployment failed",
                description: "The staging webhook returned a 503.",
              })
            }
          >
            Danger
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setArchived(true);
              toast({
                title: "Task archived",
                action: { label: "Undo", onClick: () => setArchived(false) },
              });
            }}
          >
            Archive with undo
          </Button>
        </div>
        <p className="text-[13px] text-secondary">
          Task status:{" "}
          <span className="font-medium text-primary">
            {archived ? "Archived" : "Active"}
          </span>
        </p>
      </div>
    </Section>
  );
}
