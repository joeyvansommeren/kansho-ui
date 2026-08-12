import { cn } from "@/lib/utils";

/**
 * The canonical A2A-style lifecycle. This row covers the full task journey,
 * including terminal forks (completed / failed / cancelled), which is why it
 * has its own ordered vocabulary rather than reusing the shared TaskState.
 */
export type LifecyclePhase =
  | "created"
  | "submitted"
  | "working"
  | "input-required"
  | "blocked"
  | "completed"
  | "failed"
  | "cancelled";

const PHASE_LABEL: Record<LifecyclePhase, string> = {
  created: "Created",
  submitted: "Submitted",
  working: "Working",
  "input-required": "Input required",
  blocked: "Blocked",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

/** The happy-path spine, in order. Terminal forks branch off `working`. */
const SPINE: LifecyclePhase[] = [
  "created",
  "submitted",
  "working",
  "completed",
];

/** Non-spine phases get an explicit standalone treatment. */
const FORK_TONE: Partial<
  Record<LifecyclePhase, { dot: string; text: string }>
> = {
  "input-required": { dot: "bg-warning-fg", text: "text-warning-fg" },
  blocked: { dot: "bg-warning-fg", text: "text-warning-fg" },
  failed: { dot: "bg-danger-strong", text: "text-danger-strong" },
  cancelled: { dot: "bg-tertiary", text: "text-tertiary" },
};

export interface TaskLifecycleRowProps {
  /** The phase the task is currently in. */
  current: LifecyclePhase;
  className?: string;
}

/**
 * A horizontal lifecycle stepper. The four happy-path phases render as a
 * connected spine; if the task is in a fork state (input required, blocked,
 * failed, cancelled) the spine freezes at `working` and the fork is shown as a
 * trailing chip in its own tone.
 */
export function TaskLifecycleRow({ current, className }: TaskLifecycleRowProps) {
  const fork = FORK_TONE[current];
  const spineActiveIndex = fork ? SPINE.indexOf("working") : SPINE.indexOf(current);

  return (
    <ol className={cn("flex flex-wrap items-center gap-2", className)}>
      {SPINE.map((phase, i) => {
        const done = i < spineActiveIndex;
        const active = i === spineActiveIndex && !fork;
        const frozen = i === spineActiveIndex && !!fork;
        // Textual state so the colour-coded dot isn't the only carrier.
        const stepState = done
          ? "Done"
          : active
            ? "Current"
            : frozen
              ? "Reached"
              : "Upcoming";
        return (
          <li key={phase} className="flex items-center gap-2">
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  "h-px w-5 shrink-0",
                  i <= spineActiveIndex ? "bg-border-default" : "bg-border-soft",
                )}
              />
            )}
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5",
                // The current step binds accent-soft as a quiet pill, mirroring
                // the fork chip's geometry. Colour only — the stepper never moves.
                active && "rounded-full bg-accent-soft px-2 py-0.5",
              )}
            >
              <span
                className={cn(
                  "inline-block h-2 w-2 rounded-full",
                  done && "bg-success-strong",
                  active && "bg-accent",
                  // Frozen = reached but suspended: alpha-encoded tint + a
                  // stroke, instead of an opaque token knocked back by opacity.
                  frozen && "bg-accent-soft ring-1 ring-inset ring-accent/40",
                  i > spineActiveIndex && "bg-surface-muted ring-1 ring-inset ring-border-soft",
                )}
              />
              <span
                className={cn(
                  "text-[11px] font-medium",
                  done && "text-secondary",
                  active && "text-primary",
                  frozen && "text-tertiary",
                  i > spineActiveIndex && "text-tertiary",
                )}
              >
                <span className="sr-only">{stepState}: </span>
                {PHASE_LABEL[phase]}
              </span>
            </span>
          </li>
        );
      })}

      {fork && (
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-px w-5 shrink-0 bg-border-default" />
          <span
            aria-current="step"
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2 py-0.5"
          >
            <span className={cn("inline-block h-2 w-2 rounded-full", fork.dot)} />
            <span className={cn("text-[11px] font-medium", fork.text)}>
              <span className="sr-only">Current: </span>
              {PHASE_LABEL[current]}
            </span>
          </span>
        </li>
      )}
    </ol>
  );
}
