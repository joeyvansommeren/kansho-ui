import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { CostChip } from "@/components/agent/cost-chip";

export type HandoffKind =
  | "delegate"
  | "escalate"
  | "complete"
  | "request-help"
  | "approval";

export interface HandoffParty {
  name: string;
  initials?: string;
  role?: string;
  tone?: "neutral" | "accent" | "avatar" | "badge";
  /** When set, marks as a human party (square-ish ring, different default tone). */
  human?: boolean;
}

export interface AgentMessageHandoffCardProps {
  id: string;
  kind: HandoffKind;
  from: HandoffParty;
  to: HandoffParty;
  /** One-paragraph payload — the message body. */
  message: string;
  /** Short objective from the originator. */
  objective?: string;
  /** Optional contract / criteria array shown as a checklist. */
  criteria?: string[];
  attachments?: { label: string; href?: string }[];
  /** Mission this handoff belongs to. */
  mission?: { id: string; label: string };
  timestamp?: string;
  tokens?: number;
  cost?: number;
  className?: string;
}

// Kind reads as quiet tone-coloured text rather than a chip — the colour
// carries the urgency, the label carries the meaning.
const KIND_META: Record<HandoffKind, { label: string; text: string }> = {
  // accent-strong (blue-a11) is the text-grade accent — accent (a9) is a fill.
  delegate: { label: "Delegate", text: "text-accent-strong" },
  escalate: { label: "Escalate", text: "text-warning-fg" },
  complete: { label: "Complete", text: "text-success-strong" },
  "request-help": { label: "Request help", text: "text-warning-fg" },
  approval: { label: "Approval", text: "text-warning-fg" },
};

export function AgentMessageHandoffCard({
  id,
  kind,
  from,
  to,
  message,
  objective,
  criteria,
  attachments,
  mission,
  timestamp,
  tokens,
  cost,
  className,
}: AgentMessageHandoffCardProps) {
  const meta = KIND_META[kind];
  return (
    <article
      className={cn(
        "flex flex-col gap-2 overflow-hidden rounded-xl border border-border-soft bg-surface p-3",
        className,
      )}
    >
      {/* Identity — id · kind · mission, timestamp right-aligned. One quiet line. */}
      <header className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] text-tertiary">
        <span className="font-mono uppercase tracking-[0.06em]">{id}</span>
        <span aria-hidden>·</span>
        <span className={cn("text-[11px] font-medium", meta.text)}>{meta.label}</span>
        {mission && (
          <>
            <span aria-hidden>·</span>
            <span className="font-mono uppercase tracking-[0.06em]">{mission.id}</span>
            <span className="truncate text-[11px] text-secondary">{mission.label}</span>
          </>
        )}
        {timestamp && <span className="ml-auto tabular-nums">{timestamp}</span>}
      </header>

      {/* Parties — the heart of the handoff. Dots + direction kept; role inline. */}
      <div className="flex items-center gap-2">
        <Party party={from} />
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={2} />
        <Party party={to} />
      </div>

      {/* Objective — inline label, no box. */}
      {objective && (
        <p className="text-[12px] text-primary">
          <span className="mr-1.5 text-[10px] uppercase tracking-[0.06em] text-tertiary">
            Objective
          </span>
          <span className="text-pretty">{objective}</span>
        </p>
      )}

      {/* Message */}
      <p className="text-pretty text-[12px] text-secondary">{message}</p>

      {/* Criteria — quiet inline dot-separated run; all criteria stay visible. */}
      {criteria && criteria.length > 0 && (
        <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] text-tertiary">
          {criteria.map((c) => (
            <span key={c} className="inline-flex items-center gap-1">
              <span aria-hidden>·</span>
              <span>{c}</span>
            </span>
          ))}
        </div>
      )}

      {/* Footer — quiet attachment links + cost, no border. */}
      {(attachments?.length || tokens || cost) && (
        <footer className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {attachments?.map((a) => {
            const base = "font-mono text-[10px] text-secondary";
            // A real destination renders a link; a reference without one renders
            // as inert text rather than a dead "#" link.
            return a.href ? (
              <a
                key={a.label}
                href={a.href}
                className={cn(base, "hover:text-primary hover:underline")}
              >
                {a.label}
              </a>
            ) : (
              <span key={a.label} className={cn(base, "cursor-default")}>
                {a.label}
              </span>
            );
          })}
          {(tokens || cost) && (
            <span className="ml-auto">
              <CostChip tokens={tokens} cost={cost} />
            </span>
          )}
        </footer>
      )}
    </article>
  );
}

function Party({ party }: { party: HandoffParty }) {
  // Map legacy tone prop to AgentDot tone
  const dotTone =
    party.tone === "badge" ? "green" as const
    : party.tone === "neutral" ? "neutral" as const
    : "blue" as const;

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {/* Agent parties get a dot; human parties get no indicator */}
      {!party.human && <AgentDot tone={dotTone} size="sm" />}
      <span className="inline-flex min-w-0 items-baseline gap-1">
        <span className="truncate text-[12px] font-medium text-primary">{party.name}</span>
        {party.role && (
          <span className="shrink-0 text-[10px] text-tertiary">· {party.role}</span>
        )}
      </span>
    </span>
  );
}
