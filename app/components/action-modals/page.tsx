"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { CloudEmptyStateModal } from "@/components/action-modals/cloud-empty-state-modal";
import { KnowledgeAttachModal } from "@/components/action-modals/knowledge-attach-modal";
import { UpdateProjectModal } from "@/components/action-modals/update-project-modal";
import { UploadDocumentsModal } from "@/components/action-modals/upload-documents-modal";
import { Button } from "@/components/ui/button";
import { DocumentationOwnershipSections } from "@/components/playground/documentation-ownership";

type ModalKey = "knowledge" | "cloud" | "project" | "upload";

const ORDER: ModalKey[] = ["knowledge", "cloud", "project", "upload"];
const META: Record<ModalKey, { title: string; description: string; behavior: string }> = {
  knowledge: {
    title: "Knowledge attach",
    description: "Tabbed source picker with search, subtabs, and attachment selection.",
    behavior: "Live: search, row selection, and close. Static preview: source tabs, scope tabs, paging, filter, and final attach.",
  },
  cloud: {
    title: "Cloud empty state",
    description: "Connection prompt shown when a source exists conceptually but has no live link yet.",
    behavior: "Live: dialog and close. Static preview: the fixed source tab and connect cloud.",
  },
  project: {
    title: "Update project",
    description: "Editable project settings surface with knowledge attachments and save actions.",
    behavior: "Live: project fields and close. Static preview: asset, clear, add, cancel, and save actions.",
  },
  upload: {
    title: "Upload documents",
    description: "Document intake flow with file list, removal, and clear-all actions.",
    behavior: "Live: file selection, drop, removal, clear, and close. Static preview: source tabs and final add documents.",
  },
};

export default function ActionModalsGallery() {
  const [open, setOpen] = React.useState<ModalKey | null>(null);

  const renderFor = (key: ModalKey) => {
    switch (key) {
      case "knowledge":
        return <KnowledgeAttachModal open onClose={() => setOpen(null)} />;
      case "cloud":
        return <CloudEmptyStateModal open onClose={() => setOpen(null)} />;
      case "project":
        return <UpdateProjectModal open onClose={() => setOpen(null)} />;
      case "upload":
        return <UploadDocumentsModal open onClose={() => setOpen(null)} />;
    }
  };

  return (
    <main className="min-h-screen bg-canvas px-6 py-8">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6">
        <header className="max-w-[72ch]">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary">
            Action modals
          </p>
          <h1 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-primary">
            Open each example as a real dialog
          </h1>
          <p className="mt-2 text-[13px] leading-6 text-secondary">
            These examples now use real modal behaviour with focus trapping, Escape close,
            and an overlay. Open one to inspect the composition rather than treating four
            permanently open cards as if they were dialogs.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {ORDER.map((key) => (
            <section
              key={key}
              className="rounded-2xl border border-border-soft bg-surface p-4 shadow-subtle"
            >
              <p className="text-[14px] font-semibold text-primary">{META[key].title}</p>
              <p className="mt-1 text-[12px] leading-5 text-secondary">{META[key].description}</p>
              <p className="mt-2 text-[11px] leading-4 text-tertiary">{META[key].behavior}</p>
              <div className="mt-4">
                <Button className="press-feedback" onClick={() => setOpen(key)}>
                  Open modal
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </Button>
              </div>
            </section>
          ))}
        </div>
        <DocumentationOwnershipSections route="/components/action-modals" />
      </div>

      {open ? renderFor(open) : null}
    </main>
  );
}
