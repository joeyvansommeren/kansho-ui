import * as React from "react";
import { Clock, KeyRound, ShieldOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { InteractiveContainer } from "@/components/ui/interactive-container";
import { StatusPill } from "@/components/agent/status-pill";
import { Time } from "@/components/ui/time";
import { CONNECTION_META, type ConnectionState } from "./setup-states";

export type AuthRequirement = "none" | "api-key" | "oauth" | "mtls";

const AUTH_LABEL: Record<AuthRequirement, string> = {
  none: "No auth",
  "api-key": "API key",
  oauth: "OAuth",
  mtls: "mTLS",
};

export interface AgentRegistryItem {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  status: ConnectionState;
  auth: AuthRequirement;
  /** Machine-parseable values (ISO/epoch/Date) tick live; freeform display
   * strings render untouched. */
  lastSeen?: string | number | Date;
}

export interface AgentRegistryRowProps {
  agent: AgentRegistryItem;
  selected?: boolean;
  onClick?: () => void;
  trailing?: React.ReactNode;
  className?: string;
}

/**
 * One row in an agent registry table: who the agent is, where it lives, how
 * it authenticates, whether it is reachable, and when it was last seen.
 */
export function AgentRegistryRow({
  agent,
  selected = false,
  onClick,
  trailing,
  className,
}: AgentRegistryRowProps) {
  const authNeedsAttention = agent.status === "auth-expired";
  const isDisconnected = agent.status === "disconnected";
  const AuthIcon = agent.auth === "none" ? ShieldOff : KeyRound;
  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      className={cn(
        "flex w-full items-center gap-3 border-b border-border-soft px-4 py-2.5 text-left transition-colors last:border-b-0",
        onClick && !selected && "hover:bg-surface-hover",
        selected && "bg-accent-soft",
        isDisconnected && "opacity-60",
        className,
      )}
    >
      <AgentDot tone={isDisconnected ? "neutral" : "blue"} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("truncate text-[13px] font-medium", isDisconnected ? "text-tertiary" : "text-primary")}>{agent.name}</span>
          <span className="text-[11px] text-tertiary">{agent.provider}</span>
          <StatusPill
            status={CONNECTION_META[agent.status].pill}
            label={CONNECTION_META[agent.status].label}
          />
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-tertiary">
          <span className="truncate font-mono text-[10px]">{agent.endpoint}</span>
          <span
            className={cn(
              "inline-flex items-center gap-1",
              authNeedsAttention && "text-danger-strong",
            )}
          >
            <AuthIcon className="h-3 w-3" strokeWidth={1.8} />
            {AUTH_LABEL[agent.auth]}
          </span>
          {agent.lastSeen !== undefined && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" strokeWidth={1.8} />
              <Time value={agent.lastSeen} />
            </span>
          )}
        </div>
      </div>
      {trailing}
    </InteractiveContainer>
  );
}
