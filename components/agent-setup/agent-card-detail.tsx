import * as React from "react";
import { Globe, KeyRound, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { Tag } from "@/components/ui/tag";
import { StatusPill } from "@/components/agent/status-pill";
import { CONNECTION_META, type ConnectionState } from "./setup-states";
import type { AuthRequirement } from "./agent-registry-row";

const AUTH_LABEL: Record<AuthRequirement, string> = {
  none: "No auth required",
  "api-key": "API key",
  oauth: "OAuth 2.0",
  mtls: "Mutual TLS",
};

export interface AgentCardDetailProps {
  name: string;
  provider: string;
  description: string;
  status: ConnectionState;
  /** Coarse-grained things this agent can do. */
  capabilities: string[];
  /** Named skills / tools. */
  skills?: string[];
  /** Supported input/output modalities, e.g. "text", "image", "audio". */
  modalities?: string[];
  auth: AuthRequirement;
  endpoint: string;
  owner: string;
  className?: string;
}

/**
 * The full identity card for a single agent — the detail panel that opens
 * from a registry row. Quiet sectioned layout, no marketing chrome.
 */
export function AgentCardDetail({
  name,
  provider,
  description,
  status,
  capabilities,
  skills,
  modalities,
  auth,
  endpoint,
  owner,
  className,
}: AgentCardDetailProps) {
  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border-soft bg-surface p-4",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        {/* Optically centre the dot on the title's first line (~22px cap height). */}
        <AgentDot tone="blue" size="md" className="mt-1.5" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-balance text-[15px] font-semibold tracking-[-0.1px] text-primary">
              {name}
            </h3>
            <StatusPill
              status={CONNECTION_META[status].pill}
              label={CONNECTION_META[status].label}
            />
          </div>
          <p className="mt-0.5 text-[11px] text-tertiary">{provider}</p>
        </div>
      </header>

      <p className="text-pretty text-[12px] leading-[18px] text-secondary">{description}</p>

      <DetailGroup label="Capabilities">
        <div className="flex flex-wrap gap-1.5">
          {capabilities.map((c) => (
            <Tag key={c} tone="accent">
              {c}
            </Tag>
          ))}
        </div>
      </DetailGroup>

      {skills && skills.length > 0 && (
        <DetailGroup label="Skills">
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        </DetailGroup>
      )}

      {modalities && modalities.length > 0 && (
        <DetailGroup label="Modalities">
          <div className="flex flex-wrap gap-1.5">
            {modalities.map((m) => (
              <span
                key={m}
                className="rounded-full border border-border-soft bg-surface-hover px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-secondary"
              >
                {m}
              </span>
            ))}
          </div>
        </DetailGroup>
      )}

      <dl className="grid grid-cols-1 gap-2 border-t border-border-soft pt-3 sm:grid-cols-2">
        <MetaRow icon={Globe} label="Endpoint" value={endpoint} mono />
        <MetaRow icon={KeyRound} label="Auth" value={AUTH_LABEL[auth]} />
        <MetaRow icon={UserRound} label="Owner" value={owner} />
      </dl>
    </article>
  );
}

function DetailGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
        {label}
      </span>
      {children}
    </div>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
      <div className="min-w-0">
        <dt className="text-[10px] uppercase tracking-[0.06em] text-tertiary">{label}</dt>
        <dd className={cn("truncate text-[12px] text-primary", mono && "font-mono text-[11px]")}>
          {value}
        </dd>
      </div>
    </div>
  );
}
