"use client";

import * as React from "react";
import { ChevronDown, Plus, X } from "lucide-react";
import {
  ActionModal,
  ActionModalBody,
  ActionModalFooter,
} from "@/components/action-modals/action-modal";
import { FileIcon, type FileKind } from "@/components/action-modals/file-icon";
import { DocumentGlyph, type DocumentGlyphKind } from "@/components/action-modals/document-glyph";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Asset =
  | { type: "empty" }
  | { type: "file"; kind: FileKind; active?: boolean }
  | { type: "glyph"; kind: DocumentGlyphKind };

const ASSETS: Asset[] = [
  { type: "empty" },
  { type: "file", kind: "PDF", active: true },
  { type: "file", kind: "CSV" },
  { type: "glyph", kind: "people" },
  { type: "glyph", kind: "stack" },
];

interface UpdateProjectModalProps {
  open?: boolean;
  className?: string;
  onClose?: () => void;
}

export function UpdateProjectModal({
  open = true,
  className,
  onClose,
}: UpdateProjectModalProps) {
  const [name, setName] = React.useState("Project Titan");
  const [instructions, setInstructions] = React.useState("");

  return (
    <ActionModal
      open={open}
      onClose={onClose}
      title="Update project"
      className={cn("h-[520px]", className)}
    >
      <ActionModalBody className="px-5 pt-4">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-balance text-[12px] font-semibold leading-[18px] text-primary">
            Update project
          </h2>
          {onClose && (
            <IconButton
              aria-label="Close"
              onClick={onClose}
              // 24px visual, 40px effective hit area (isolated in the corner,
              // so it can extend on every side); press-feedback per §16.
              className="press-feedback relative -mr-1 h-6 w-6 transition-[background-color,color,transform] before:absolute before:-inset-2 before:content-[''] [&_svg]:h-3.5 [&_svg]:w-3.5"
            >
              <X strokeWidth={1.8} />
            </IconButton>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <Field label="Project name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Untitled project"
              className="h-9 hover:border-border-default/80"
            />
          </Field>

          <Field label="Custom instructions" trailingLabel="Optional">
            <Textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Project goal, your role, issues, regulations, etc."
              rows={4}
              className="hover:border-border-default/80"
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold leading-[18px] text-primary">
                Project knowledge
              </span>
              <button
                type="button"
                className="rounded-sm text-[11px] font-medium leading-4 text-danger-fg outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-danger-strong/20"
              >
                Clear all
              </button>
            </div>
            <div className="flex items-center gap-2">
              {ASSETS.map((asset) => (
                <AssetCell
                  key={asset.type === "empty" ? "empty" : `${asset.type}-${asset.kind}`}
                  asset={asset}
                />
              ))}
            </div>
            <button
              type="button"
              className="mt-1 flex h-8 w-full items-center justify-between rounded-md border border-border-default bg-surface px-2.5 text-[12px] text-secondary outline-none transition-colors duration-150 hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <span className="inline-flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                Add by clicking
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </ActionModalBody>

      <ActionModalFooter className="justify-end gap-2">
        <Button variant="secondary" className="press-feedback">
          Cancel
        </Button>
        <Button className="press-feedback">Save changes</Button>
      </ActionModalFooter>
    </ActionModal>
  );
}

function AssetCell({ asset }: { asset: Asset }) {
  if (asset.type === "empty") {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-9 shrink-0 rounded-md border border-dashed border-border-default bg-surface"
      />
    );
  }

  if (asset.type === "file") {
    const button = (
      <button
        type="button"
        aria-label={asset.active ? `Remove ${asset.kind} file` : `${asset.kind} file`}
        className={cn(
          "group/asset relative inline-grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-soft bg-surface-hover text-icon-muted outline-none transition-colors duration-150 hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50",
          asset.active &&
            "border-border-default after:absolute after:-bottom-1 after:-right-1 after:grid after:h-4 after:w-4 after:place-items-center after:rounded-full after:bg-danger-fg after:text-[10px] after:font-bold after:leading-none after:text-inverse after:content-['×']",
        )}
      >
        <FileIcon kind={asset.kind} size="sm" />
      </button>
    );
    return asset.active ? (
      <Tooltip content="Remove?" side="bottom">{button}</Tooltip>
    ) : button;
  }

  return (
    <button
      type="button"
      aria-label={`${asset.kind} asset`}
      className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-soft bg-surface-hover outline-none transition-colors duration-150 hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <DocumentGlyph kind={asset.kind} className="h-4 w-4" />
    </button>
  );
}
