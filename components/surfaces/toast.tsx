"use client";

import * as React from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";

export type ToastTone = "neutral" | "success" | "danger" | "warning";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

// Leading status icon vocabulary, borrowed from Alert (the kit's canonical
// toned-message component) so a toast reads as a floating alert. Only the
// icon carries the tone tint — never the surface (§21: tint tokens are for
// fills inside content, a floating toast stays a quiet surface).
const TONE_MAP: Record<
  ToastTone,
  { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; icon: string }
> = {
  neutral: { Icon: Info, icon: "text-secondary" },
  success: { Icon: CheckCircle2, icon: "text-success-strong" },
  danger: { Icon: XCircle, icon: "text-danger-strong" },
  warning: { Icon: TriangleAlert, icon: "text-warning-fg" },
};

export interface ToastProps {
  tone?: ToastTone;
  title: string;
  description?: string;
  action?: ToastAction;
  onDismiss?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

/**
 * Presentational toast. It enters via `animate-enter-up` (4px rise + fade);
 * the exit choreography lives in the Toaster's card wrapper, which mirrors
 * the enter path (fade + 4px sink) and collapses the toast's height so the
 * rest of the stack glides instead of snapping (§16: exits run faster than
 * enters). Reduced motion is handled globally by the `.animate-enter-up`
 * neutralisation in globals.css, so no `motion-safe:` prefix is needed here.
 */
export function Toast({
  tone = "neutral",
  title,
  description,
  action,
  onDismiss,
  icon,
  className,
}: ToastProps) {
  const { Icon, icon: iconTint } = TONE_MAP[tone];
  // Danger and warning interrupt (assertive), matching Alert's urgency
  // contract; neutral/success wait their turn (polite).
  const interrupts = tone === "danger" || tone === "warning";

  return (
    <div
      role={interrupts ? "alert" : "status"}
      aria-live={interrupts ? undefined : "polite"}
      className={cn(
        // shadow-elevated already carries the 1px ring — no border alongside it
        // (§21). rounded-lg + compact p-3: this is product chrome, not a card.
        "animate-enter-up pointer-events-auto flex w-[360px] max-w-[calc(100vw-32px)] items-start gap-2.5 rounded-lg bg-surface p-3 shadow-elevated",
        className,
      )}
    >
      <span className="mt-px shrink-0" aria-hidden={icon ? undefined : "true"}>
        {icon ?? <Icon className={cn("h-4 w-4", iconTint)} strokeWidth={1.8} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium leading-4 text-primary">{title}</p>
        {description && (
          <p className="mt-0.5 text-pretty text-[12px] leading-4 text-secondary">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Button
          variant="ghost"
          size="xs"
          onClick={action.onClick}
          className="-my-0.5 shrink-0 text-primary"
        >
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <IconButton
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-my-0.5 -mr-1 h-6 w-6"
        >
          <X strokeWidth={1.8} />
        </IconButton>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Toaster + useToast — a lightweight provider/hook pair (React context +
// useState, no external toast library).
// ---------------------------------------------------------------------------

export interface ToastOptions {
  tone?: ToastTone;
  title: string;
  description?: string;
  action?: ToastAction;
  /** ms before auto-dismiss. `Infinity` keeps the toast until dismissed. */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: string;
  /** Set when the toast is animating out; removal follows after EXIT_UNMOUNT_MS. */
  exiting?: boolean;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/** Newest at the bottom; older toasts beyond this count drop off the top. */
const MAX_VISIBLE = 3;
const DEFAULT_DURATION = 5000;
/** Exit transition runs 150ms (75% of the 200ms enter, §16); the unmount
 * waits slightly past it so the last frame is never cut off — the same
 * buffer convention as Alert's dismiss choreography. */
const EXIT_UNMOUNT_MS = 180;

export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a <Toaster>");
  }
  return context;
}

export interface ToasterProps {
  children?: React.ReactNode;
}

export function Toaster({ children }: ToasterProps) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const counter = React.useRef(0);

  // Two-phase removal: `dismiss` (the public API) only marks the toast as
  // exiting so its card can run the exit choreography; `remove` performs the
  // actual unmount once the animation has settled.
  const remove = React.useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id && !item.exiting ? { ...item, exiting: true } : item,
      ),
    );
  }, []);

  const toast = React.useCallback((options: ToastOptions) => {
    const id = `toast-${counter.current++}`;
    setItems((current) => {
      // Newest sits at the end so it renders at the bottom of the stack.
      const next = [...current, { ...options, id }];
      // Toasts already animating out still occupy the DOM briefly but no
      // longer count against the cap.
      const active = next.filter((item) => !item.exiting);
      if (active.length <= MAX_VISIBLE) return next;
      // Evict the oldest toast that may be dropped silently — it animates
      // out like any dismissal rather than vanishing. Persistent toasts
      // (duration: Infinity) and toasts carrying an action (undo) are
      // protected — if every older toast is protected, let the stack
      // exceed the cap rather than destroy one.
      const evictee = active
        .slice(0, -1)
        .find((item) => item.duration !== Infinity && !item.action);
      return evictee
        ? next.map((item) =>
            item.id === evictee.id ? { ...item, exiting: true } : item,
          )
        : next;
    });
    return id;
  }, []);

  const value = React.useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        // Viewport: fixed bottom-right, pointer-events isolated so it never
        // steals clicks from the page — each toast re-enables its own.
        // The stack gap lives inside each card (pt-2) rather than as flex
        // gap, so it collapses together with a dismissed toast's height —
        // and hovering the gap keeps the pause alive (no dead zones).
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col"
      >
        {items.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            onDismiss={dismiss}
            onRemove={remove}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

interface ToastCardProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
  onRemove: (id: string) => void;
}

function ToastCard({ item, onDismiss, onRemove }: ToastCardProps) {
  const { id, tone, title, description, action, duration = DEFAULT_DURATION } = item;
  const exiting = !!item.exiting;
  const [paused, setPaused] = React.useState(false);
  // Remaining time is carried across pauses so hovering doesn't reset the clock.
  const remaining = React.useRef(duration);
  const startedAt = React.useRef(0);

  React.useEffect(() => {
    if (duration === Infinity || paused || exiting) return;
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [paused, duration, id, onDismiss, exiting]);

  // Unmount once the exit transition has settled. Reduced motion applies the
  // exit styles instantly (transition-none), so the wait is imperceptible.
  React.useEffect(() => {
    if (!exiting) return;
    const timer = window.setTimeout(() => onRemove(id), EXIT_UNMOUNT_MS);
    return () => window.clearTimeout(timer);
  }, [exiting, id, onRemove]);

  return (
    <div
      data-toast-item
      data-exiting={exiting || undefined}
      // Out of the accessibility tree the moment it starts leaving — the
      // announcement already happened when the toast entered.
      aria-hidden={exiting || undefined}
      // Height rides grid-template-rows both ways: 0fr→1fr on mount
      // (starting:) so the stack glides apart for a new toast, 1fr→0fr on
      // exit so siblings glide back together. Transitions (not keyframes)
      // keep rapid add/dismiss sequences interruptible.
      className={cn(
        "grid",
        exiting
          ? "pointer-events-none grid-rows-[0fr] translate-y-1 opacity-0 transition-[grid-template-rows,translate,opacity] duration-150 ease-out"
          : "grid-rows-[1fr] transition-[grid-template-rows] duration-200 ease-out-quint starting:grid-rows-[0fr]",
        "motion-reduce:transition-none",
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        // Only resume once focus has actually left the toast, not when it
        // moves between the action and dismiss buttons.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      {/* pt-2 is the stack gap; it collapses with the row. overflow-hidden
          only while exiting — at rest it would clip the toast's shadow. */}
      <div className={cn("min-h-0 pt-2", exiting && "overflow-hidden")}>
        <Toast
          tone={tone}
          title={title}
          description={description}
          action={action}
          onDismiss={() => onDismiss(id)}
        />
      </div>
    </div>
  );
}
