import * as React from "react";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

export interface KeyBinding {
  /** One key token (`Enter`) or a combination rendered as separate chips
   *  (`["Cmd", "K"]`). */
  keys: string | string[];
  /** What the key does. */
  action: string;
}

/**
 * Accessibility reference for a demo page: keyboard map (rendered with the
 * shared `Kbd` chip), what a screen reader announces, and honest caveats about
 * what is not supported. Only pass the sections a component actually earns —
 * never invent announcements the component does not make.
 */
export function A11yNotes({
  keyboard,
  announces,
  notSupported,
  notApplicable,
  className,
}: {
  keyboard?: KeyBinding[];
  announces?: string[];
  notSupported?: string[];
  /** Explicit explanation when no component-specific behavior applies. */
  notApplicable?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-4 rounded-lg border border-border-soft bg-surface px-4 py-3",
        className,
      )}
    >
      {keyboard && keyboard.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-tertiary">
            Keyboard
          </p>
          <dl className="space-y-1.5">
            {keyboard.map((row) => (
              <div
                key={
                  Array.isArray(row.keys) ? row.keys.join("+") : row.keys
                }
                className="flex items-baseline gap-3 text-[12px]"
              >
                <dt className="flex shrink-0 items-center gap-1">
                  {(Array.isArray(row.keys) ? row.keys : [row.keys]).map(
                    (key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ),
                  )}
                </dt>
                <dd className="text-secondary">{row.action}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {announces && announces.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-tertiary">
            Announces
          </p>
          <ul className="space-y-1 text-[12px] leading-[18px] text-secondary">
            {announces.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {notSupported && notSupported.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-tertiary">
            Not supported
          </p>
          <ul className="space-y-1 text-[12px] leading-[18px] text-tertiary">
            {notSupported.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {notApplicable && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-tertiary">
            Not applicable
          </p>
          <p className="text-[12px] leading-[18px] text-secondary">
            {notApplicable}
          </p>
        </div>
      )}
    </div>
  );
}
