import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { Time } from "@/components/ui/time";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Fixed at render so the relative labels have a stable origin to tick from.
const NOW = Date.now();

export default function TimePage() {
  return (
    <PlaygroundShell
      title="Time"
      description="A live, self-updating relative timestamp. Renders a static absolute label on the server and first paint (hydration-safe), then ticks — every second under a minute, every minute after. The full timestamp is always in the tooltip and the machine-readable dateTime attribute."
      breadcrumb={[{ label: "Time" }]}
    >
      <Section title="Relative tiers" hint="Hover any value for the absolute timestamp">
        <StateGrid
          cols={4}
          items={[
            { label: "Seconds", node: <Time value={NOW - 8 * SECOND} className="text-[13px] text-secondary" /> },
            { label: "Minutes", node: <Time value={NOW - 3 * MINUTE} className="text-[13px] text-secondary" /> },
            { label: "Hours", node: <Time value={NOW - 2 * HOUR} className="text-[13px] text-secondary" /> },
            { label: "Older → date", node: <Time value={NOW - 5 * DAY} className="text-[13px] text-secondary" /> },
          ]}
        />
      </Section>

      <Section title="Accepted inputs" hint="Date, ISO string, or epoch ms — all equivalent">
        <div className="flex flex-col gap-2 text-[13px] text-secondary">
          <span>
            Date object: <Time value={new Date(NOW - 45 * SECOND)} />
          </span>
          <span>
            ISO string: <Time value={new Date(NOW - 12 * MINUTE).toISOString()} />
          </span>
          <span>
            Epoch ms: <Time value={NOW - 4 * HOUR} />
          </span>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
