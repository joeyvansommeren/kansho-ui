import {
  AppShell,
  AppShellContent,
  AppShellHeader,
} from "@/components/shell/app-shell";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function AppShellPage() {
  return (
    <PlaygroundShell
      title="App shell"
      description="Application frame with a fixed sidebar, sticky inner header, and independently scrolling content area."
      breadcrumb={[{ label: "App shell" }]}
      documentation={{
        sourcePaths: ["components/shell/app-shell.tsx"],
        dependencies: ["react"],
      }}
    >
      <Section title="Representative frame" hint="Constrained preview">
        <div className="overflow-hidden rounded-xl border border-border-soft">
          <AppShell
            className="h-[360px]"
            sidebar={
              <aside className="w-36 shrink-0 p-3" aria-label="Example sidebar">
                <p className="text-[12px] font-medium text-primary">Workspace</p>
                <p className="mt-1 text-[11px] text-secondary">Navigation slot</p>
              </aside>
            }
          >
            <AppShellHeader>
              <p className="text-[12px] font-medium">Project overview</p>
            </AppShellHeader>
            <AppShellContent className="p-4">
              <div className="rounded-lg border border-border-soft bg-surface-muted p-4">
                <p className="text-[13px] font-medium">Main content</p>
                <p className="mt-1 text-[12px] text-secondary">
                  The host application supplies navigation, actions, and page
                  content.
                </p>
              </div>
            </AppShellContent>
          </AppShell>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
