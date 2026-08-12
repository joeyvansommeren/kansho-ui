"use client";

import * as React from "react";
import {
  TaskProofChecklist,
  type TaskProof,
} from "@/components/tasks/task-proof-checklist";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const IN_PROGRESS: TaskProof[] = [
  { id: "1", kind: "test-pass", status: "satisfied", detail: "42 passed" },
  { id: "2", kind: "file-path", status: "satisfied", detail: "src/retry.ts" },
  { id: "3", kind: "reviewed-diff", status: "pending" },
  { id: "4", kind: "screenshot", status: "required" },
  { id: "5", kind: "user-approval", status: "required" },
];

const COMPLETE: TaskProof[] = IN_PROGRESS.map((p) => ({
  ...p,
  status: "satisfied",
}));

const FAILED: TaskProof[] = [
  { id: "1", kind: "test-pass", status: "failed", detail: "3 failed" },
  { id: "2", kind: "file-path", status: "satisfied", detail: "src/retry.ts" },
  { id: "3", kind: "reviewed-diff", status: "required" },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Task proof checklist"
      description="A definition of done for a task — the proofs that must land before it can close: tests pass, screenshot, file path, reviewed diff, user approval. Each row carries its own status so both required and already-satisfied evidence are modelled."
      breadcrumb={[{ label: "Task proof checklist" }]}
    >
      <Section title="In progress" hint="Some proofs still outstanding">
        <div className="max-w-[400px]">
          <TaskProofChecklist proofs={IN_PROGRESS} />
        </div>
      </Section>

      <Section title="Complete" hint="All proofs satisfied">
        <div className="max-w-[400px]">
          <TaskProofChecklist proofs={COMPLETE} />
        </div>
      </Section>

      <Section title="Failed proof" hint="A required proof failed">
        <div className="max-w-[400px]">
          <TaskProofChecklist proofs={FAILED} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
