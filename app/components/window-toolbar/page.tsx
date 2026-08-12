import { MoreHorizontal, PanelLeft, PanelRight, Search } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { IconButton } from "@/components/ui/icon-button";
import { WindowToolbar } from "@/components/shell/window-toolbar";

function TitleBlock() {
  return (
    <div className="flex min-w-0 items-baseline gap-2">
      <span className="truncate text-[13px] font-medium text-primary">
        Refactor the daemon run catalogue
      </span>
      <span className="truncate text-[13px] text-tertiary">kansho-cockpit</span>
    </div>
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
      title="Window toolbar"
      description="The 40px chrome bar at the top of the IDE window. Pure layout — a leading slot, a centred title slot, and a trailing slot over a 1px bottom border. No business logic of its own."
      breadcrumb={[{ label: "Window toolbar" }]}
    >
      <Section title="Default" hint="Browser window — no traffic-light inset">
        <Frame>
          <WindowToolbar
            leading={
              <>
                <IconButton aria-label="Toggle left rail">
                  <PanelLeft />
                </IconButton>
                <IconButton aria-label="Search">
                  <Search />
                </IconButton>
              </>
            }
            center={<TitleBlock />}
            trailing={
              <>
                <IconButton aria-label="Session menu">
                  <MoreHorizontal />
                </IconButton>
                <IconButton aria-label="Toggle inspector">
                  <PanelRight />
                </IconButton>
              </>
            }
          />
        </Frame>
      </Section>

      <Section
        title="Traffic-light inset"
        hint="Native window — 76px reserved at left for the macOS controls"
      >
        <Frame>
          <WindowToolbar
            trafficLightInset
            leading={
              <IconButton aria-label="Toggle left rail">
                <PanelLeft />
              </IconButton>
            }
            center={<TitleBlock />}
            trailing={
              <IconButton aria-label="Toggle inspector">
                <PanelRight />
              </IconButton>
            }
          />
        </Frame>
      </Section>

      <Section title="Individual slots" hint="Each slot is optional">
        <div className="flex flex-col gap-3">
          <Frame>
            <WindowToolbar
              leading={
                <IconButton aria-label="Toggle left rail">
                  <PanelLeft />
                </IconButton>
              }
            />
          </Frame>
          <Frame>
            <WindowToolbar center={<TitleBlock />} />
          </Frame>
          <Frame>
            <WindowToolbar
              trailing={
                <IconButton aria-label="Toggle inspector">
                  <PanelRight />
                </IconButton>
              }
            />
          </Frame>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
