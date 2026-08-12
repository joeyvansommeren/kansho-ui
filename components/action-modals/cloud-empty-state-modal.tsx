"use client";

import * as React from "react";
import { ArrowUpRight, Link2 } from "lucide-react";
import {
  ActionModal,
  ActionModalBody,
} from "@/components/action-modals/action-modal";
import { TabsBar, type SourceTab } from "@/components/action-modals/tabs-bar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CLOUD_TABS = [{ id: "cloud" as const, label: "Cloud" }];

interface CloudEmptyStateModalProps {
  open?: boolean;
  className?: string;
  onClose?: () => void;
}

export function CloudEmptyStateModal({
  open = true,
  className,
  onClose,
}: CloudEmptyStateModalProps) {
  const [tab, setTab] = React.useState<SourceTab>("cloud");

  return (
    <ActionModal
      open={open}
      onClose={onClose}
      title="Cloud connections"
      className={cn("h-[286px]", className)}
    >
      <TabsBar
        active={tab}
        onChange={setTab}
        onClose={onClose}
        tabs={CLOUD_TABS}
      />
      <ActionModalBody
        id={`${tab}-panel`}
        role="tabpanel"
        aria-labelledby={`${tab}-tab`}
        className="items-center justify-center px-7 text-center"
      >
        {/* Quiet staggered entrance — 30ms steps, everything settled ≤290ms;
            reduced motion collapses it via the global animate-enter-up rule. */}
        <div className="animate-enter-up mb-4 inline-grid h-9 w-9 place-items-center rounded-full bg-surface-muted text-icon-muted">
          <Link2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </div>
        <p
          style={{ animationDelay: "30ms" }}
          className="animate-enter-up mb-1.5 text-balance text-[15px] font-semibold leading-snug text-primary"
        >
          No connections yet
        </p>
        <p
          style={{ animationDelay: "60ms" }}
          className="animate-enter-up text-pretty text-[12px] leading-[18px] text-secondary"
        >
          You have not connected your cloud yet.
          <br />
          Connect using the Ruli app.
        </p>
        {/* Entrance lives on a wrapper: animate-enter-up fills `both`, and a
            filled transform would override press-feedback's :active scale. */}
        <div style={{ animationDelay: "90ms" }} className="animate-enter-up mt-4">
          <Button variant="secondary" size="md" className="press-feedback">
            <span>Connect cloud</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Button>
        </div>
      </ActionModalBody>
    </ActionModal>
  );
}
