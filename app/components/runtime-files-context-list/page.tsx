"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { RuntimeFilesContextList } from "@/components/workspace/runtime-files-context-list";
import {
  DEMO_ARTIFACTS,
  DEMO_CONTEXT_SOURCES,
  DEMO_FILES_ACCESSED,
  DEMO_MEMORY_RETRIEVED,
} from "@/components/workspace/workspace-demo-data";

export default function Page() {
  return (
    <PlaygroundShell
      title="Runtime files & context list"
      description="Files/context-tab content: files read and written, context sources, memory retrieved for the current answer, and artifact previews."
      breadcrumb={[{ label: "Runtime files & context list" }]}
    >
      <Section title="Populated">
        <div className="max-w-[360px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimeFilesContextList
            filesAccessed={DEMO_FILES_ACCESSED}
            contextSources={DEMO_CONTEXT_SOURCES}
            memoryRetrieved={DEMO_MEMORY_RETRIEVED}
            artifacts={DEMO_ARTIFACTS}
          />
        </div>
      </Section>

      <Section title="Empty">
        <div className="h-[200px] max-w-[360px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimeFilesContextList />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Pass only the sections you have — each group hides when its array is empty.",
            "Use it inside the runtime side panel of a workspace.",
          ]}
          donts={[
            "Duplicate the process list here — this view is about files and context, not runs.",
          ]}
          whenToUse="Showing what files, context sources, memory, and artifacts a turn drew on."
          whenNotToUse="Live process / tool-run status — use the runtime process list."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "filesAccessed", type: "RuntimeFileAccess[]", description: "Files read or written this turn." },
            { prop: "contextSources", type: "RuntimeContextSource[]", description: "Context documents pulled in." },
            { prop: "memoryRetrieved", type: "RuntimeMemoryItem[]", description: "Memory facts recalled." },
            { prop: "artifacts", type: "GeneratedFileCardProps[]", description: "Generated file artifacts." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
