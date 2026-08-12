import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { Kbd } from "@/components/ui/kbd";

export default function KbdPage() {
  return (
    <PlaygroundShell
      title="Kbd"
      description="The keyboard-shortcut chip. A single presentational primitive for the shortcut hints used in search fields, command inputs, the command palette, and the top nav."
      breadcrumb={[{ label: "Kbd" }]}
    >
      <Section title="Single keys" hint="Symbols and short labels">
        <div className="flex flex-wrap items-center gap-2">
          <Kbd>⌘K</Kbd>
          <Kbd>↵</Kbd>
          <Kbd>esc</Kbd>
          <Kbd>↑↓</Kbd>
          <Kbd>⇧</Kbd>
          <Kbd>/</Kbd>
        </div>
      </Section>

      <Section title="In context" hint="How the chip reads inside supporting copy">
        <p className="max-w-[420px] text-[13px] text-secondary">
          Press <Kbd>⌘K</Kbd> to open the command palette, then <Kbd>↑↓</Kbd> to
          move and <Kbd>↵</Kbd> to run the highlighted command.
        </p>
      </Section>

      <Section title="Inside a control" hint="Trailing hint on a search trigger">
        <button
          type="button"
          className="inline-flex h-7 items-center gap-2 rounded-md border border-border-soft bg-surface px-2 text-[12px] text-tertiary outline-none hover:border-border-default hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span>Search</span>
          <Kbd className="ml-2">⌘K</Kbd>
        </button>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use one chip per key; render a combination as adjacent chips.",
            "Keep labels short — symbols or two or three letters.",
          ]}
          donts={[
            "Wire behaviour onto the chip — it is presentational; wrap it in a real button when clickable.",
            "Pack a whole shortcut string into a single chip.",
          ]}
          whenToUse="Shortcut hints in fields, menus, the command palette, and nav."
          whenNotToUse="Interactive controls — Kbd carries no key handling of its own."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "children", type: "ReactNode", required: true, description: "The key symbol or label to display." },
            { prop: "...HTMLAttributes", type: "kbd props", description: "All native attributes of a <kbd> element, plus className." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
