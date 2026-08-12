import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Separator } from "@/components/ui/separator";

export default function SeparatorPage() {
  return (
    <PlaygroundShell
      title="Separator"
      description="A small structural line for grouping content without adding another container."
      breadcrumb={[{ label: "Separator" }]}
    >
      <Section title="Horizontal" hint="Default rule">
        <div className="max-w-[720px] rounded-xl border border-border-soft bg-surface p-5">
          <div className="text-[13px] font-medium text-primary">Workspace</div>
          <p className="mt-1 text-[12px] leading-[18px] text-secondary">
            Settings that apply to every run in this repository.
          </p>
          <Separator className="my-4" />
          <div className="text-[13px] font-medium text-primary">Automation</div>
          <p className="mt-1 text-[12px] leading-[18px] text-secondary">
            Approval rules, retry behavior, and background execution limits.
          </p>
        </div>
      </Section>

      <Section title="Inset" hint="Aligned to row content">
        <div className="max-w-[720px] overflow-hidden rounded-xl border border-border-soft bg-surface">
          {["Repository access", "Browser sessions", "Notification rules"].map(
            (item, index) => (
              <div key={item}>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-[13px] font-medium text-primary">
                    {item}
                  </span>
                  <span className="text-[12px] text-tertiary">Configured</span>
                </div>
                {index < 2 && <Separator className="ml-4 w-[calc(100%-1rem)]" />}
              </div>
            ),
          )}
        </div>
      </Section>

      <Section title="Vertical" hint="Toolbar divider">
        <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-soft bg-surface px-2">
          <button type="button" className="rounded-md px-2 py-1 text-[13px] font-medium text-secondary hover:bg-surface-hover hover:text-primary">
            Run
          </button>
          <button type="button" className="rounded-md px-2 py-1 text-[13px] font-medium text-secondary hover:bg-surface-hover hover:text-primary">
            Pause
          </button>
          <Separator orientation="vertical" className="mx-1 h-5" />
          <button type="button" className="rounded-md px-2 py-1 text-[13px] font-medium text-danger-strong hover:bg-danger-strong/10">
            Stop
          </button>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
