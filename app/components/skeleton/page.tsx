import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Skeleton, SkeletonText } from "@/components/loaders/skeleton";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-[420px] rounded-lg border border-border-soft bg-surface p-4">
      {children}
    </div>
  );
}

export default function SkeletonPage() {
  return (
    <PlaygroundShell
      title="Skeleton"
      description="Neutral placeholders for content that is still loading. Use sparingly — only on the parts of the screen that change between loads."
      breadcrumb={[{ label: "Skeleton" }]}
    >
      <Section title="Primitives" hint="Atomic shapes">
        <div className="flex max-w-[420px] flex-col gap-3">
          <Skeleton shape="text" width="80%" />
          <Skeleton shape="line" width="60%" />
          <Skeleton shape="rect" width={160} height={32} />
          <Skeleton shape="circle" width={32} height={32} />
        </div>
      </Section>

      <Section title="Text block" hint="Multi-line paragraph">
        <Frame>
          <SkeletonText lines={4} />
        </Frame>
      </Section>

      <Section title="Avatar row" hint="Profile or list-row placeholder">
        <Frame>
          <div className="flex items-center gap-3">
            <Skeleton shape="circle" width={36} height={36} />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton shape="text" width="40%" />
              <Skeleton shape="text" width="70%" />
            </div>
          </div>
        </Frame>
      </Section>

      <Section title="Card" hint="Surface with title, body, action">
        <Frame>
          <div className="flex flex-col gap-3">
            <Skeleton shape="rect" height={120} />
            <Skeleton shape="text" width="55%" />
            <SkeletonText lines={2} />
            <div className="flex gap-2">
              <Skeleton shape="rect" width={84} height={28} />
              <Skeleton shape="rect" width={64} height={28} />
            </div>
          </div>
        </Frame>
      </Section>

      <Section title="Table" hint="Header + four rows">
        <div className="max-w-[640px] overflow-hidden rounded-lg border border-border-soft bg-surface">
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,80px)] gap-4 border-b border-border-soft px-4 py-2.5">
            <Skeleton shape="text" width="40%" />
            <Skeleton shape="text" width="50%" />
            <Skeleton shape="text" width="60%" />
            <Skeleton shape="text" width="60%" />
          </div>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,80px)] items-center gap-4 border-b border-border-soft px-4 py-3 last:border-0"
            >
              <div className="flex items-center gap-2">
                <Skeleton shape="circle" width={20} height={20} />
                <Skeleton shape="text" width="70%" />
              </div>
              <Skeleton shape="text" width="50%" />
              <Skeleton shape="text" width="60%" />
              <Skeleton shape="rect" width={60} height={20} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Form" hint="Two labelled fields and submit">
        <Frame>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Skeleton shape="text" width="30%" />
              <Skeleton shape="rect" height={34} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Skeleton shape="text" width="25%" />
              <Skeleton shape="rect" height={34} />
            </div>
            <Skeleton shape="rect" width={120} height={32} />
          </div>
        </Frame>
      </Section>

      <Section title="Chart" hint="Header, axis, bars">
        <Frame>
          <div className="flex items-center justify-between">
            <Skeleton shape="text" width="35%" />
            <Skeleton shape="rect" width={56} height={22} />
          </div>
          <div className="mt-4 flex h-32 items-end gap-2">
            {[40, 70, 55, 90, 35, 80, 60].map((h) => (
              <Skeleton
                key={h}
                shape="rect"
                width="100%"
                height={`${h}%`}
                className="flex-1"
              />
            ))}
          </div>
        </Frame>
      </Section>

      <Section title="Message bubble" hint="Conversation placeholder">
        <Frame>
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <Skeleton shape="circle" width={24} height={24} />
              <div className="flex flex-1 flex-col gap-2 rounded-lg bg-surface-muted p-3">
                <Skeleton shape="text" width="80%" />
                <Skeleton shape="text" width="55%" />
              </div>
            </div>
            <div className="flex items-start justify-end gap-2.5">
              <div className="flex max-w-[80%] flex-col gap-2 rounded-lg bg-surface-hover p-3">
                <Skeleton shape="text" width="90%" />
                <Skeleton shape="text" width="40%" />
              </div>
            </div>
          </div>
        </Frame>
      </Section>
    </PlaygroundShell>
  );
}
