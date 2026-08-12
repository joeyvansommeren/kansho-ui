import * as React from "react";
import {
  Camera,
  Check,
  CircleDashed,
  FileCheck2,
  GitPullRequestArrow,
  TestTube2,
  UserCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/loaders/spinner";
import { Button } from "@/components/ui/button";

export type ProofKind =
  | "test-pass"
  | "screenshot"
  | "file-path"
  | "reviewed-diff"
  | "user-approval";

export type ProofStatus = "required" | "pending" | "satisfied" | "failed";

const KIND_META: Record<ProofKind, { label: string; Icon: LucideIcon }> = {
  "test-pass": { label: "Tests pass", Icon: TestTube2 },
  screenshot: { label: "Screenshot", Icon: Camera },
  "file-path": { label: "File path", Icon: FileCheck2 },
  "reviewed-diff": { label: "Reviewed diff", Icon: GitPullRequestArrow },
  "user-approval": { label: "User approval", Icon: UserCheck },
};

export interface TaskProof {
  id: string;
  kind: ProofKind;
  status: ProofStatus;
  /** Optional evidence detail, e.g. "12 passed" or a file path. */
  detail?: string;
}

export interface TaskProofChecklistProps {
  title?: string;
  proofs: TaskProof[];
  /** Called when the user clicks "Retry" on a failed item. */
  onRetry?: (id: string) => void;
  /** Called when the user clicks "Inspect" on a failed item. */
  onInspect?: (id: string) => void;
  className?: string;
}

/** Met / unmet tints bind the alpha-encoded tokens, never opaque + opacity. */
const GLYPH_TONE: Record<ProofStatus, string> = {
  satisfied: "bg-success-soft text-success-strong",
  failed: "bg-danger-soft text-danger-strong",
  pending: "bg-accent-soft text-accent",
  required: "bg-surface-muted text-tertiary",
};

// Textual state names so the colour-coded glyph isn't the sole state carrier
// for screen readers.
const STATUS_LABEL: Record<ProofStatus, string> = {
  satisfied: "Satisfied",
  failed: "Failed",
  pending: "Pending",
  required: "Required",
};

function StatusGlyph({ status }: { status: ProofStatus }) {
  // All four glyphs stay mounted in one grid cell; a status change cross-fades
  // the icons in place (§16 icon state-swap) while the tile transitions colour.
  return (
    <span
      className={cn(
        "grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-200",
        GLYPH_TONE[status],
      )}
    >
      {/* All four glyphs stay mounted for the cross-fade, so each is hidden
          from assistive tech — the sr-only status word on the row carries the
          state instead. */}
      <Check
        aria-hidden
        className={cn(
          "col-start-1 row-start-1 h-3 w-3 icon-swap-state",
          status === "satisfied" ? "icon-swap-active" : "icon-swap-inactive",
        )}
        strokeWidth={2.4}
      />
      <X
        aria-hidden
        className={cn(
          "col-start-1 row-start-1 h-3 w-3 icon-swap-state",
          status === "failed" ? "icon-swap-active" : "icon-swap-inactive",
        )}
        strokeWidth={2.4}
      />
      <span
        aria-hidden
        className={cn(
          "col-start-1 row-start-1 grid h-3 w-3 place-items-center icon-swap-state",
          status === "pending" ? "icon-swap-active" : "icon-swap-inactive",
        )}
      >
        {/* Kept mounted for the cross-fade; frozen while inactive. */}
        <Spinner size="sm" paused={status !== "pending"} />
      </span>
      <CircleDashed
        aria-hidden
        className={cn(
          "col-start-1 row-start-1 h-3 w-3 icon-swap-state",
          status === "required" ? "icon-swap-active" : "icon-swap-inactive",
        )}
        strokeWidth={2.2}
      />
    </span>
  );
}

/**
 * A "definition of done" for a task — the proofs that must land before it can
 * close: tests pass, screenshot, file path, reviewed diff, user approval. Each
 * row carries its own status so the buyer can model both required and
 * already-satisfied evidence.
 */
export function TaskProofChecklist({
  title = "Required proofs",
  proofs,
  onRetry,
  onInspect,
  className,
}: TaskProofChecklistProps) {
  const satisfied = proofs.filter((p) => p.status === "satisfied").length;

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-lg border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {title}
        </span>
        <span className="text-[11px] tabular-nums text-tertiary">
          {satisfied}/{proofs.length}
        </span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {proofs.map((proof) => {
          const meta = KIND_META[proof.kind];
          const Icon = meta.Icon;
          return (
            <li key={proof.id} className="flex items-center gap-2.5">
              <StatusGlyph status={proof.status} />
              <Icon className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
              <span
                className={cn(
                  "text-[12px] font-medium transition-colors duration-200",
                  proof.status === "satisfied"
                    ? "text-secondary"
                    : proof.status === "failed"
                      ? "text-danger-strong"
                      : "text-primary",
                )}
              >
                <span className="sr-only">{STATUS_LABEL[proof.status]}: </span>
                {meta.label}
              </span>
              {proof.detail && (
                <span className="ml-auto truncate font-mono text-[10px] tabular-nums text-tertiary">
                  {proof.detail}
                </span>
              )}
              {proof.status === "failed" && (onRetry || onInspect) && (
                <div className="ml-auto flex shrink-0 items-center gap-1">
                  {onRetry && (
                    <Button
                      size="xs"
                      variant="secondary"
                      className="press-feedback"
                      onClick={() => onRetry(proof.id)}
                    >
                      Retry
                    </Button>
                  )}
                  {onInspect && (
                    <Button
                      size="xs"
                      variant="ghost"
                      className="press-feedback"
                      onClick={() => onInspect(proof.id)}
                    >
                      Inspect
                    </Button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
