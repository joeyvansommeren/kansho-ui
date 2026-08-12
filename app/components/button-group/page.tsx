import {
  Archive,
  ChevronLeft,
  Clock3,
  MoreHorizontal,
  Play,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export default function ButtonGroupPage() {
  return (
    <PlaygroundShell
      title="Button Group"
      description="Grouped actions for compact toolbars and segmented controls. Items share one outer border and use dividers instead of separate button chrome."
      breadcrumb={[{ label: "Button Group" }]}
    >
      <Section title="Action cluster" hint="Icon, text actions, overflow">
        <ButtonGroup aria-label="Message actions">
          <ButtonGroupItem iconOnly aria-label="Back">
            <ChevronLeft className="h-3.5 w-3.5" />
          </ButtonGroupItem>
          <ButtonGroupItem>
            <Archive className="h-3.5 w-3.5" />
            Archive
          </ButtonGroupItem>
          <ButtonGroupItem>
            <ShieldAlert className="h-3.5 w-3.5" />
            Report
          </ButtonGroupItem>
          <ButtonGroupItem>
            <Clock3 className="h-3.5 w-3.5" />
            Snooze
          </ButtonGroupItem>
          <ButtonGroupItem iconOnly aria-label="More actions">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </ButtonGroupItem>
        </ButtonGroup>
      </Section>

      <Section title="States">
        <StateGrid
          cols={3}
          items={[
            {
              label: "Icon only",
              node: (
                <ButtonGroup size="sm" aria-label="Run navigation">
                  <ButtonGroupItem size="sm" iconOnly aria-label="Previous">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </ButtonGroupItem>
                  <ButtonGroupItem size="sm" iconOnly aria-label="Run">
                    <Play className="h-3.5 w-3.5" />
                  </ButtonGroupItem>
                  <ButtonGroupItem size="sm" iconOnly aria-label="More">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </ButtonGroupItem>
                </ButtonGroup>
              ),
            },
            {
              label: "Segmented text",
              node: (
                <ButtonGroup aria-label="View mode">
                  <ButtonGroupItem active>Runs</ButtonGroupItem>
                  <ButtonGroupItem>Files</ButtonGroupItem>
                  <ButtonGroupItem>Logs</ButtonGroupItem>
                </ButtonGroup>
              ),
            },
            {
              label: "Mixed content",
              node: (
                <ButtonGroup aria-label="Queue actions">
                  <ButtonGroupItem>
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </ButtonGroupItem>
                  <ButtonGroupItem iconOnly aria-label="More">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </ButtonGroupItem>
                </ButtonGroup>
              ),
            },
            {
              label: "Destructive item",
              node: (
                <ButtonGroup aria-label="Permission actions">
                  <ButtonGroupItem>Allow</ButtonGroupItem>
                  <ButtonGroupItem variant="destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                    Deny
                  </ButtonGroupItem>
                  <ButtonGroupItem>Details</ButtonGroupItem>
                </ButtonGroup>
              ),
            },
            {
              label: "Disabled item",
              node: (
                <ButtonGroup aria-label="Disabled permission actions">
                  <ButtonGroupItem>Allow</ButtonGroupItem>
                  <ButtonGroupItem disabled>Deny</ButtonGroupItem>
                  <ButtonGroupItem>Details</ButtonGroupItem>
                </ButtonGroup>
              ),
            },
            {
              label: "Loading item",
              node: (
                <ButtonGroup aria-label="Build actions">
                  <ButtonGroupItem loading>Running</ButtonGroupItem>
                  <ButtonGroupItem>Cancel</ButtonGroupItem>
                </ButtonGroup>
              ),
            },
            {
              label: "Overflow item",
              node: (
                <ButtonGroup aria-label="Compact actions">
                  <ButtonGroupItem>Approve</ButtonGroupItem>
                  <ButtonGroupItem>Comment</ButtonGroupItem>
                  <ButtonGroupItem iconOnly aria-label="More">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </ButtonGroupItem>
                </ButtonGroup>
              ),
            },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
