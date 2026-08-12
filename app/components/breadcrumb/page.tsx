import { Home } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function BreadcrumbPage() {
  return (
    <PlaygroundShell
      title="Breadcrumb"
      description="A compact route trail for nested product surfaces."
      breadcrumb={[{ label: "Breadcrumb" }]}
    >
      <Section title="Reference" hint="Matches the requested Home / … / Components / Breadcrumb pattern">
        <div className="rounded-xl border border-border-soft bg-canvas px-6 py-5">
          <Breadcrumb
            size="md"
            items={[
              { label: "Home", href: "/" },
              { label: "More", href: "/components", ellipsis: true },
              { label: "Breadcrumb" },
            ]}
          />
        </div>
      </Section>

      <Section title="Sizes" hint="Header and dense table contexts">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-border-soft bg-surface p-4">
            <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">
              Medium
            </div>
            <Breadcrumb
              size="md"
              items={[
                { label: "Runs", href: "/components/run-details" },
                { label: "M-2014", href: "/components/run-summary-card" },
                { label: "Trace" },
              ]}
            />
          </div>
          <div className="rounded-xl border border-border-soft bg-surface p-4">
            <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">
              Small
            </div>
            <Breadcrumb
              items={[
                { label: "Settings", href: "/components/settings" },
                { label: "Workspace", href: "/components/skills-management" },
                { label: "Permissions" },
              ]}
            />
          </div>
        </div>
      </Section>

      <Section title="Truncation" hint="Long labels stay inside the shell">
        <div className="max-w-[540px] rounded-xl border border-border-soft bg-surface p-4">
          <Breadcrumb
            size="md"
            items={[
              { label: "Home", href: "/", icon: <Home className="h-4 w-4" /> },
              { label: "Agent execution playground", href: "/components" },
              {
                label:
                  "Very long component name that should truncate before it breaks layout",
              },
            ]}
          />
        </div>
      </Section>

      <Section title="Custom separator" hint="Legacy slash style remains supported">
        <div className="rounded-xl border border-border-soft bg-surface p-4">
          <Breadcrumb
            separator="/"
            items={[
              { label: "Projects", href: "/components" },
              { label: "Kanshō", href: "/" },
              { label: "Components" },
            ]}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
