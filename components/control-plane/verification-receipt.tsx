import * as React from "react";
import { BadgeCheck, Check, Copy, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type VerificationOutcome = "passed" | "failed" | "warning" | "skipped";

export interface VerificationCheck {
  id: string;
  label: string;
  detail?: string;
  outcome: VerificationOutcome;
}

export interface VerificationReceiptProps {
  /** Globally unique receipt id — operator can copy this to chase the audit trail. */
  id: string;
  /** Subject of the verification — a run id, file hash, or commit sha. */
  subject: string;
  /** The thing being attested — e.g. "build artifact", "migration", "decision". */
  artifact: string;
  outcome: VerificationOutcome;
  /** Short one-line summary. */
  summary?: string;
  checks: VerificationCheck[];
  /** Who signed — usually a system name + version. */
  signer: { name: string; key?: string };
  signedAt: string;
  /** Optional content hash. */
  hash?: string;
  /** Optional witness signers. */
  witnesses?: { name: string; key?: string }[];
  /** When provided, renders the "Copy id" button and invokes this with the receipt id. */
  onCopyId?: (id: string) => void;
  className?: string;
}

const OUTCOME_META: Record<
  VerificationOutcome,
  { label: string; bg: string; fg: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
> = {
  passed: { label: "Passed", bg: "bg-success-soft", fg: "text-success-strong", Icon: Check },
  failed: { label: "Failed", bg: "bg-danger-soft", fg: "text-danger-strong", Icon: X },
  warning: { label: "Warning", bg: "bg-warning-bg", fg: "text-warning-fg", Icon: BadgeCheck },
  skipped: { label: "Skipped", bg: "bg-surface-muted", fg: "text-tertiary", Icon: BadgeCheck },
};

export function VerificationReceipt({
  id,
  subject,
  artifact,
  outcome,
  summary,
  checks,
  signer,
  signedAt,
  hash,
  witnesses,
  onCopyId,
  className,
}: VerificationReceiptProps) {
  const meta = OUTCOME_META[outcome];
  const Icon = meta.Icon;
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface",
        outcome === "failed" && "border-danger-strong/50",
        outcome === "passed" && "border-success-strong/40",
        className,
      )}
    >
      <header
        className={cn(
          "flex flex-wrap items-center gap-2 border-b border-border-soft px-3 py-2.5",
          meta.bg,
        )}
      >
        <span
          className={cn(
            "inline-grid h-6 w-6 place-items-center rounded-full bg-surface",
            meta.fg,
          )}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className={cn("text-[12px] font-semibold uppercase tracking-[0.06em]", meta.fg)}>
              Receipt · {meta.label}
            </span>
            <span className={cn("font-mono text-[10px] uppercase tracking-[0.06em]", meta.fg)}>
              {id}
            </span>
          </div>
          {/* Metadata takes the outcome hue (not neutral grey) so it belongs to
              the coloured header rather than reading as grey-on-colour. Hierarchy
              comes from size/weight; skipped's meta.fg is neutral on a neutral bg. */}
          <div className={cn("mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]", meta.fg)}>
            <span>{artifact}</span>
            <span className="font-mono text-[10px] opacity-80">{subject}</span>
          </div>
        </div>
        {onCopyId && (
          <button
            type="button"
            onClick={() => onCopyId(id)}
            className="inline-flex items-center gap-1 rounded-md border border-border-soft bg-surface px-1.5 py-0.5 text-[10px] text-secondary outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50 motion-safe:press-feedback"
            aria-label="Copy receipt id"
          >
            <Copy className="h-2.5 w-2.5" strokeWidth={2} />
            Copy id
          </button>
        )}
      </header>

      {summary && (
        <p className="border-b border-border-soft px-3 py-2 text-pretty text-[12px] text-primary">
          {summary}
        </p>
      )}

      <ul className="divide-y divide-border-soft">
        {checks.map((c, i) => {
          const cm = OUTCOME_META[c.outcome];
          const CIcon = cm.Icon;
          return (
            // One-shot stagger on first mount; stable keys keep it from replaying.
            <li
              key={c.id}
              className="animate-enter-up flex items-start gap-2 px-3 py-2"
              style={{ animationDelay: `${Math.min(i, 5) * 40}ms` }}
            >
              <span
                className={cn(
                  "mt-0.5 inline-grid h-4 w-4 shrink-0 place-items-center rounded-full",
                  cm.bg,
                  cm.fg,
                )}
              >
                <CIcon className="h-2.5 w-2.5" strokeWidth={2.4} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-primary">
                  {c.label}
                </span>
                {c.detail && (
                  <span className="mt-0.5 block text-pretty text-[11px] text-tertiary">{c.detail}</span>
                )}
              </div>
              <span
                className={cn(
                  "shrink-0 text-[10px] font-medium uppercase tracking-[0.06em]",
                  cm.fg,
                )}
              >
                {cm.label}
              </span>
            </li>
          );
        })}
      </ul>

      <footer className="flex flex-col gap-1 border-t border-border-soft bg-surface-hover px-3 py-2 text-[10px] text-tertiary">
        <div className="flex flex-wrap items-center gap-1.5">
          <ShieldCheck className="h-3 w-3" strokeWidth={1.8} />
          <span className="text-[11px] text-secondary">Signed by {signer.name}</span>
          {signer.key && (
            <span className="font-mono">{signer.key}</span>
          )}
          <span className="ml-auto tabular-nums">{signedAt}</span>
        </div>
        {hash && (
          <div className="flex items-center gap-1.5 font-mono">
            <span className="text-tertiary/70">sha256</span>
            <span className="truncate text-secondary">{hash}</span>
          </div>
        )}
        {witnesses && witnesses.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span>Witnessed by</span>
            {witnesses.map((w) => (
              <span key={w.name} className="text-secondary">
                {w.name}
                {w.key && <span className="ml-1 font-mono text-tertiary">{w.key}</span>}
              </span>
            ))}
          </div>
        )}
      </footer>
    </article>
  );
}
