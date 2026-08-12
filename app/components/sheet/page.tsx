"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/surfaces/modal";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [right, setRight] = React.useState(false);
  const [left, setLeft] = React.useState(false);

  return (
    <PlaygroundShell
      title="Sheet / drawer"
      description="Left- or right-anchored panel for inspector views, long-form edits, and supplementary detail. Sheets keep operator context on the page while extending it."
      breadcrumb={[{ label: "Sheet / drawer" }]}
    >
      <Section title="Anchoring">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setRight(true)}>
            Right-side drawer
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setLeft(true)}>
            Left-side drawer
          </Button>
        </div>
      </Section>

      <Sheet
        open={right}
        onClose={() => setRight(false)}
        side="right"
        width={520}
        title="Edit mission"
        description="M-2014 · Audit log compaction"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRight(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setRight(false)}>
              Save
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <Field label="Title">
            <Input defaultValue="Audit log compaction" />
          </Field>
          <Field label="Summary">
            <Textarea
              rows={5}
              defaultValue={
                "Compact the operator audit log table into hourly aggregates and ship the diff to the staging warehouse."
              }
            />
          </Field>
          <Field label="Owner">
            <Input defaultValue="Avery" />
          </Field>
          <Field label="Branch">
            <Input defaultValue="audit/m-2014" />
          </Field>
        </div>
      </Sheet>

      <Sheet
        open={left}
        onClose={() => setLeft(false)}
        side="left"
        width={400}
        title="Inspect run"
        description="R-1041 · Audit log compaction"
        footer={
          <Button size="sm" onClick={() => setLeft(false)}>
            Close
          </Button>
        }
      >
        <p>
          A left-anchored sheet suits navigation, filters, or a persistent inspector
          that sits beside the canvas — the counterpart to the right-anchored edit
          drawer, mirrored across the viewport.
        </p>
      </Sheet>
    </PlaygroundShell>
  );
}
