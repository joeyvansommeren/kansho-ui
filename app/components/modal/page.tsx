"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/surfaces/modal";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [small, setSmall] = React.useState(false);
  const [medium, setMedium] = React.useState(false);
  const [large, setLarge] = React.useState(false);
  const [destructive, setDestructive] = React.useState(false);
  const [scroll, setScroll] = React.useState(false);
  const [locked, setLocked] = React.useState(false);

  return (
    <PlaygroundShell
      title="Dialog / Modal"
      description="Radix-backed dialog window for confirmations, short forms, destructive decisions, scrollable content, and locked flows."
      breadcrumb={[{ label: "Dialog / Modal" }]}
    >
      <Section title="Sizes">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setSmall(true)}>
            Small
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setMedium(true)}>
            Medium
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setLarge(true)}>
            Large
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setDestructive(true)}>
            Destructive
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setScroll(true)}>
            Scroll body
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setLocked(true)}>
            No close
          </Button>
        </div>
      </Section>

      <Modal
        open={small}
        onClose={() => setSmall(false)}
        size="sm"
        title="Discard changes?"
        description="You have unsaved edits in this draft."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setSmall(false)}>
              Keep editing
            </Button>
            <Button size="sm" onClick={() => setSmall(false)}>
              Discard
            </Button>
          </>
        }
      >
        Discarding will remove the changes from this run only. Memory and skills are unaffected.
      </Modal>

      <Modal
        open={medium}
        onClose={() => setMedium(false)}
        title="Invite operator"
        description="They will receive an email with a sign-in link."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setMedium(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setMedium(false)}>
              Send invite
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <Field label="Email">
            <Input placeholder="name@example.com" />
          </Field>
          <Field label="Role" hint="Operators can pause and resume runs, but not rotate secrets.">
            <Input defaultValue="operator" readOnly />
          </Field>
        </div>
      </Modal>

      <Modal
        open={large}
        onClose={() => setLarge(false)}
        size="lg"
        title="Approve scope escalation"
        description="The agent is requesting write:secrets to complete the current step."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setLarge(false)}>
              Deny
            </Button>
            <Button size="sm" onClick={() => setLarge(false)}>
              Approve once
            </Button>
          </>
        }
      >
        <div className="grid gap-3 text-secondary">
          <div>
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-tertiary">Requested scope</h4>
            <p className="mt-1 font-mono text-[12px] text-primary">write:secrets</p>
          </div>
          <div>
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-tertiary">Rationale</h4>
            <p className="mt-1 text-[13px]">
              The signing key for the staging webhook expired 4 minutes ago. Rotating
              it now would unblock R-1040 and avoid further 503 errors on downstream
              consumers.
            </p>
          </div>
          <div>
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-tertiary">Blast radius</h4>
            <p className="mt-1 text-[13px]">
              Affects the staging environment only. Production secrets remain
              unchanged.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={destructive}
        onClose={() => setDestructive(false)}
        size="sm"
        title="Delete workspace?"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDestructive(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setDestructive(false)} className="bg-danger-strong hover:bg-danger-strong/90">
              Delete
            </Button>
          </>
        }
      >
        This will permanently remove all runs, memory, and skills attached to this workspace. There is no undo.
      </Modal>

      <Modal
        open={scroll}
        onClose={() => setScroll(false)}
        size="lg"
        title="Review run transcript"
        description="Long dialog bodies stay contained while the footer remains available."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setScroll(false)}>
              Close
            </Button>
            <Button size="sm" onClick={() => setScroll(false)}>
              Save note
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {[
            "The agent inspected the route tree and found the docs shell already mounted across component pages.",
            "It added the requested primitives in the UI layer instead of duplicating component-specific controls inside each example route.",
            "The playground examples focus on actual product states: disabled controls, invalid fields, empty lists, and loading feedback.",
            "Keyboard handling was tightened for the combobox so highlighted items can be selected without leaving the input.",
            "The next pass should continue through menu primitives before moving into larger input families.",
          ].map((item, index) => (
            <div key={item} className="rounded-lg border border-border-soft bg-surface-hover p-3">
              <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
                Step {index + 1}
              </div>
              <p className="mt-1 text-[13px] leading-[19px] text-secondary">
                {item}
              </p>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        open={locked}
        onClose={() => setLocked(false)}
        size="sm"
        title="Waiting for verification"
        description="This dialog intentionally blocks outside dismissal while the verification receipt is being written."
        hideClose
        dismissible={false}
        footer={
          <Button size="sm" onClick={() => setLocked(false)}>
            Finish
          </Button>
        }
      >
        The backdrop and Escape key are disabled for flows that must end with a
        deliberate action.
      </Modal>
    </PlaygroundShell>
  );
}
