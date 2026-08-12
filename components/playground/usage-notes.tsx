import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Do / don't guidance plus an optional "when to use / when not" line. Quiet by
 * design — documentation should never out-shout the demos above it. Absorbs the
 * register of the inline "Contract:" paragraphs some pages carried.
 */
export function UsageNotes({
  dos,
  donts,
  whenToUse,
  whenNotToUse,
  limitations,
  className,
}: {
  dos?: string[];
  donts?: string[];
  whenToUse?: string;
  whenNotToUse?: string;
  /** Known constraints, or an explicit "None" / "Not applicable" value. */
  limitations?: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      {(dos?.length || donts?.length) && (
        <div className="grid gap-px sm:grid-cols-2">
          {dos && dos.length > 0 && (
            <Column tone="do" heading="Do" items={dos} />
          )}
          {donts && donts.length > 0 && (
            <Column tone="dont" heading="Don't" items={donts} />
          )}
        </div>
      )}
      {(whenToUse || whenNotToUse) && (
        <dl className="border-t border-border-soft px-4 py-3 text-[12px] leading-[18px]">
          {whenToUse && (
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 font-medium text-primary">
                When to use
              </dt>
              <dd className="text-secondary">{whenToUse}</dd>
            </div>
          )}
          {whenNotToUse && (
            <div className="mt-1.5 flex gap-2">
              <dt className="w-28 shrink-0 font-medium text-primary">
                When not to
              </dt>
              <dd className="text-secondary">{whenNotToUse}</dd>
            </div>
          )}
        </dl>
      )}
      {limitations && limitations.length > 0 && (
        <div className="border-t border-border-soft px-4 py-3">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-tertiary">
            Limitations
          </p>
          <ul className="space-y-1 text-[12px] leading-[18px] text-secondary">
            {limitations.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Column({
  tone,
  heading,
  items,
}: {
  tone: "do" | "dont";
  heading: string;
  items: string[];
}) {
  const Icon = tone === "do" ? Check : X;
  return (
    <div className="bg-surface px-4 py-3">
      <div
        className={cn(
          "mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em]",
          tone === "do" ? "text-success-strong" : "text-danger-strong",
        )}
      >
        <Icon className="h-3 w-3" strokeWidth={2.4} aria-hidden />
        {heading}
      </div>
      <ul className="space-y-1 text-[12px] leading-[18px] text-secondary">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
