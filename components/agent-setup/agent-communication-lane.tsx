import * as React from "react";
import { ArrowRight, CornerDownRight, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { HANDOFF_META, type HandoffState } from "./setup-states";

export interface LaneMessage {
  id: string;
  sender: string;
  receiver: string;
  /** The request the sender made. */
  request: string;
  /** The reply, if one has come back. */
  reply?: string;
  /** Artifact produced as part of the reply. */
  artifact?: string;
  status: HandoffState;
  timestamp?: string;
}

export interface AgentCommunicationLaneProps {
  messages: LaneMessage[];
  className?: string;
}

/**
 * The message bus between agents, rendered as a lane of request/reply pairs.
 * Each entry shows who asked whom, the request, the reply, any artifact, and
 * where the exchange stands.
 */
export function AgentCommunicationLane({ messages, className }: AgentCommunicationLaneProps) {
  return (
    <ol
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border-soft bg-surface p-3",
        className,
      )}
    >
      {messages.map((m) => (
        <li key={m.id} className="rounded-md border border-border-soft bg-surface-hover p-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-primary">
            <span className="truncate">{m.sender}</span>
            <ArrowRight className="h-3 w-3 shrink-0 text-tertiary" strokeWidth={2} />
            <span className="truncate">{m.receiver}</span>
            <StatusPill
              status={HANDOFF_META[m.status].pill}
              label={HANDOFF_META[m.status].label}
            />
            {m.timestamp && (
              <span className="ml-auto text-[10px] tabular-nums text-tertiary">{m.timestamp}</span>
            )}
          </div>
          <p className="mt-1 text-pretty text-[12px] text-secondary">{m.request}</p>
          {m.reply && (
            <div className="mt-1.5 flex items-start gap-1.5 border-l-2 border-border-default pl-2">
              <CornerDownRight className="mt-0.5 h-3 w-3 shrink-0 text-tertiary" strokeWidth={1.8} />
              <p className="text-pretty text-[12px] text-secondary">{m.reply}</p>
            </div>
          )}
          {m.artifact && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-border-soft bg-surface px-2 py-0.5 font-mono text-[10px] text-secondary">
              <Paperclip className="h-3 w-3" strokeWidth={1.8} />
              {m.artifact}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
