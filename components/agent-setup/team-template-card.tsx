"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface TeamTemplateRole {
  role: string;
  model: string;
}

export interface TeamTemplateCardProps {
  name: string;
  description: string;
  /** Roles included in the template, in order. */
  roles: TeamTemplateRole[];
  /** Optional category tag, e.g. "Engineering", "Research". */
  category?: string;
  selected?: boolean;
  onUse?: () => void;
  onClick?: () => void;
  className?: string;
}

/**
 * A reusable team setup — code-review crew, research crew, support escalation,
 * and so on. Shows the roles it provisions and a one-click way to use it.
 */
export function TeamTemplateCard({
  name,
  description,
  roles,
  category,
  selected = false,
  onUse,
  onClick,
  className,
}: TeamTemplateCardProps) {
  const cardBody = (
    <>
      <header className="flex items-start gap-2">
        <span className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-md bg-accent-soft text-accent">
          <Users className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-balance text-[14px] font-semibold text-primary">{name}</h3>
            {category && <Badge>{category}</Badge>}
          </div>
          <p className="mt-0.5 text-pretty text-[12px] leading-[17px] text-secondary">{description}</p>
        </div>
      </header>

      <ul className="flex flex-col gap-1">
        {roles.map((r) => (
          <li
            key={r.role}
            className="flex items-center justify-between gap-2 rounded-md bg-surface-hover px-2 py-1"
          >
            <span className="text-[12px] font-medium text-primary">{r.role}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
              {r.model}
            </span>
          </li>
        ))}
      </ul>

      {onUse && !onClick && (
        <Button size="sm" variant="secondary" className="w-full press-feedback" onClick={onUse}>
          Use template
        </Button>
      )}
    </>
  );

  const cardClassName = cn(
    "flex w-full flex-col gap-3 p-4 transition-colors",
    onClick && "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
    selected
      ? "border-accent ring-2 ring-accent/20"
      : "border-border-soft hover:border-border-default",
    // Only fold consumer className into the Card when it IS the outer element.
    !onClick && className,
  );

  if (onClick) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <Card asChild variant="surface" className={cardClassName}>
          <button type="button" onClick={onClick} aria-pressed={selected} className="text-left">
            {cardBody}
          </button>
        </Card>
        {onUse && (
          <Button size="sm" variant="secondary" className="w-full press-feedback" onClick={onUse}>
            Use template
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card variant="surface" className={cardClassName}>
      {cardBody}
    </Card>
  );
}
