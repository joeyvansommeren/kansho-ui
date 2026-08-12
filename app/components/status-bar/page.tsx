import { GitBranch } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { StatusBar, StatusBarPath } from "@/components/shell/status-bar";

function BranchChip() {
  return (
    <span className="flex items-center gap-1 text-tertiary">
      <GitBranch className="h-3.5 w-3.5" />
      <span className="text-[12px] text-secondary">dev</span>
    </span>
  );
}

function ConnectionDot() {
  return (
    <span className="flex items-center gap-1.5 text-tertiary">
      <span className="h-1.5 w-1.5 rounded-full bg-success-strong" aria-hidden />
      <span className="text-[12px]">Connected</span>
    </span>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
      {children}
    </div>
  );
}

export default function Page() {
  return (
    <PlaygroundShell
      title="Status bar"
      description="The 28px bar pinned to the bottom of the IDE window. A leading slot (branch, connection) and a trailing slot (file path) over a 1px top border, at 12px. StatusBarPath renders monospace path text."
      breadcrumb={[{ label: "Status bar" }]}
    >
      <Section title="Default" hint="Branch + connection at left, file path at right">
        <Frame>
          <StatusBar
            leading={
              <>
                <BranchChip />
                <ConnectionDot />
              </>
            }
            trailing={
              <StatusBarPath>~/Code/kansho-cockpit/src/app/page.tsx</StatusBarPath>
            }
          />
        </Frame>
      </Section>

      <Section title="Individual slots" hint="Each slot is optional">
        <div className="flex flex-col gap-3">
          <Frame>
            <StatusBar leading={<ConnectionDot />} />
          </Frame>
          <Frame>
            <StatusBar
              trailing={<StatusBarPath>daemon/model/config.ts</StatusBarPath>}
            />
          </Frame>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
