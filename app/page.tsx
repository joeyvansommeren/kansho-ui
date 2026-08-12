import Link from "next/link";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Separator } from "@/components/ui/separator";

const RECENT = [
  {
    label: "Model picker",
    href: "/components/model-picker",
    status: "Initial build",
  },
  {
    label: "Status bar",
    href: "/components/status-bar",
    status: "Initial build",
  },
  {
    label: "Window toolbar",
    href: "/components/window-toolbar",
    status: "Initial build",
  },
  {
    label: "Radio",
    href: "/components/radio",
    status: "Initial build",
  },
  {
    label: "Copyable field",
    href: "/components/copyable-field",
    status: "Initial build",
  },
  {
    label: "Agent plan + activity",
    href: "/components/agent-plan-activity",
    status: "Initial build",
  },
  {
    label: "Inline URL pill",
    href: "/components/inline-url-pill",
    status: "Initial build",
  },
  {
    label: "Question / options",
    href: "/components/question-options",
    status: "Initial build",
  },
  {
    label: "Software connect",
    href: "/components/software-connect",
    status: "Initial build",
  },
  {
    label: "Provider outage",
    href: "/components/provider-outage",
    status: "Initial build",
  },
  {
    label: "MCP servers",
    href: "/components/mcp-servers",
    status: "Initial build",
  },
  {
    label: "Dropdown menu",
    href: "/components/dropdown-menu",
    status: "Initial build",
  },
  {
    label: "Skeleton",
    href: "/components/skeleton",
    status: "Initial build",
  },
  {
    label: "Pagination",
    href: "/components/pagination",
    status: "Initial build",
  },
  {
    label: "Choice card",
    href: "/components/choice-card",
    status: "Initial build",
  },
  {
    label: "Context menu",
    href: "/components/context-menu",
    status: "Initial build",
  },
  {
    label: "Date picker",
    href: "/components/date-picker",
    status: "Initial build",
  },
  {
    label: "Dialog / modal",
    href: "/components/modal",
    status: "Radix-backed",
  },
  {
    label: "Button group",
    href: "/components/button-group",
    status: "Initial build",
  },
  {
    label: "Checkbox",
    href: "/components/checkbox",
    status: "Expanded states",
  },
  {
    label: "Combobox",
    href: "/components/combobox",
    status: "Grouped matrix",
  },
  {
    label: "Breadcrumb",
    href: "/components/breadcrumb",
    status: "Initial build",
  },
  {
    label: "Separator",
    href: "/components/separator",
    status: "Initial build",
  },
  {
    label: "Cards",
    href: "/components/cards",
    status: "Initial build",
  },
];

const NEXT_UP = [
  "Input fields",
  "Switch",
  "Upload field",
  "OTP input",
  "Slider",
];

export default function Home() {
  return (
    <PlaygroundShell
      title="Component docs"
      description="Browse the component playground from the left rail. Each page shows the component in practical states so it can be reviewed locally before it moves into Figma."
    >
      <Section title="Recently added" hint="First backlog slice">
        <div className="max-w-[720px] overflow-hidden rounded-lg border border-border-soft bg-surface">
          {RECENT.map((item, index) => (
            <div key={item.href}>
              <Link
                href={item.href}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-hover"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-primary">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-tertiary">
                    {item.href}
                  </span>
                </span>
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-secondary">
                  {item.status}
                </span>
              </Link>
              {index < RECENT.length - 1 && <Separator />}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Next build order" hint="From component-backlog.md">
        <ol className="max-w-[720px] divide-y divide-border-soft rounded-lg border border-border-soft bg-surface">
          {NEXT_UP.map((item, index) => (
            <li key={item} className="flex items-center gap-3 px-4 py-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface-muted text-[11px] font-medium tabular-nums text-secondary">
                {index + 1}
              </span>
              <span className="text-[13px] font-medium text-primary">{item}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Local workflow" hint="Review in browser first">
        <div className="max-w-[720px] rounded-lg border border-border-soft bg-surface px-4 py-3">
          <p className="text-[13px] leading-[19px] text-secondary">
            Use the left rail to move through component families. Keep each
            component page focused on its state matrix, then add the route to the
            navigation once it is ready for review.
          </p>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
