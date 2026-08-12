import * as React from "react";
import { cn } from "@/lib/utils";

export interface PropRow {
  /** Prop name, e.g. `onRetry`. */
  prop: string;
  /** TypeScript type, rendered monospace, e.g. `(id: string) => void`. */
  type: string;
  /** Default value if the prop is optional and has one. */
  default?: string;
  /** Marks the prop as required (renders a quiet "required" tag). */
  required?: boolean;
  /** One-line plain-English description. */
  description: string;
  /** Owning export, for multi-component pages. When any row sets this, a
   *  leading Component column appears. */
  component?: string;
}

/**
 * Hand-authored props reference for a demo page. Generalises the table that
 * lived inline in `kanban-board/page.tsx`. Rows are written by hand from the
 * component's real TypeScript interface — there is no typed prop metadata to
 * automate from, so accuracy is the author's responsibility.
 */
export function PropsTable({
  rows,
  emptyMessage,
  className,
}: {
  rows: PropRow[];
  /** Explicit explanation for components with no public props or API. */
  emptyMessage?: string;
  className?: string;
}) {
  if (rows.length === 0 && emptyMessage) {
    return (
      <p
        className={cn(
          "rounded-lg border border-border-soft bg-surface px-4 py-3 text-[12px] leading-[18px] text-secondary",
          className,
        )}
      >
        {emptyMessage}
      </p>
    );
  }

  const showComponent = rows.some((r) => r.component);
  const showDefault = rows.some((r) => r.default);

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-lg border border-border-soft",
        className,
      )}
    >
      <table className="w-full text-left text-[12px]">
        <thead>
          <tr className="border-b border-border-soft bg-surface-muted text-[11px] uppercase tracking-wide text-tertiary">
            {showComponent && <th className="px-3 py-2 font-medium">Component</th>}
            <th className="px-3 py-2 font-medium">Prop</th>
            <th className="px-3 py-2 font-medium">Type</th>
            {showDefault && <th className="px-3 py-2 font-medium">Default</th>}
            <th className="px-3 py-2 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="text-secondary">
          {rows.map((row, i) => (
            <tr
              key={`${row.component ?? ""}-${row.prop}`}
              className={cn(i < rows.length - 1 && "border-b border-border-soft")}
            >
              {showComponent && (
                <td className="px-3 py-2 font-mono text-primary">
                  {row.component}
                </td>
              )}
              <td className="px-3 py-2 align-top">
                <span className="font-mono text-primary">{row.prop}</span>
                {row.required && (
                  <span className="ml-1.5 text-[10px] uppercase tracking-wide text-tertiary">
                    required
                  </span>
                )}
              </td>
              <td className="px-3 py-2 align-top font-mono text-[11px]">
                {row.type}
              </td>
              {showDefault && (
                <td className="px-3 py-2 align-top font-mono text-[11px] text-tertiary">
                  {row.default ?? "—"}
                </td>
              )}
              <td className="px-3 py-2 align-top">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
