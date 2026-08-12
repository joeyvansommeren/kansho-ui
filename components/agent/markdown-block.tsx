import * as React from "react";
import { cn } from "@/lib/utils";

export interface MarkdownBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  density?: "comfortable" | "compact";
}

/**
 * Markdown-styled container. Renders its children inside a class scope that
 * styles the standard rendered output of a markdown library (headings,
 * paragraphs, lists, blockquotes, inline code, links). The component itself is
 * not a renderer — pass it already-converted HTML or JSX. The scope keeps
 * markdown styling out of the global stylesheet and away from the rest of the
 * chrome.
 */
export function MarkdownBlock({
  className,
  density = "comfortable",
  children,
  ...rest
}: MarkdownBlockProps) {
  return (
    <div
      className={cn(
        "markdown-block max-w-[680px] text-[13px] text-primary",
        density === "compact" ? "leading-[18px]" : "leading-5",
        // Headings
        "[&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:text-balance [&_h1]:text-[18px] [&_h1]:font-semibold [&_h1]:tracking-[-0.2px]",
        "[&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-balance [&_h2]:text-[15px] [&_h2]:font-semibold [&_h2]:tracking-[-0.1px]",
        "[&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-balance [&_h3]:text-[13px] [&_h3]:font-semibold",
        "[&_h4]:mt-3 [&_h4]:mb-1 [&_h4]:text-balance [&_h4]:text-[12px] [&_h4]:font-semibold [&_h4]:uppercase [&_h4]:tracking-[0.04em] [&_h4]:text-tertiary",
        // Paragraphs — pretty-wrap avoids single-word orphan lines.
        "[&_p]:my-2 [&_p]:text-pretty [&_p:first-child]:mt-0 [&_p:last-child]:mb-0",
        // Inline elements
        "[&_strong]:font-semibold [&_strong]:text-primary",
        "[&_em]:italic",
        "[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-accent-strong",
        "[&_code]:rounded-sm [&_code]:bg-surface-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-primary",
        // Fenced code blocks — a muted panel whose horizontal overflow scrolls
        // INSIDE the block (overflow-x-auto), so a wide line never stretches the
        // surrounding column. The inner <code> resets the inline-code chip styling
        // above (transparent, no padding) so it does not double-decorate.
        "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-surface-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[12px] [&_pre]:leading-[18px] [&_pre]:text-primary",
        "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[12px] [&_pre_code]:text-primary",
        // Lists
        "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5",
        "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5",
        "[&_li]:my-0.5 [&_li::marker]:text-tertiary",
        // Blockquote
        "[&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-border-default [&_blockquote]:pl-3 [&_blockquote]:text-secondary [&_blockquote]:italic",
        // Horizontal rule
        "[&_hr]:my-4 [&_hr]:border-t [&_hr]:border-border-soft",
        // Tables
        "[&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[12px]",
        "[&_th]:border-b [&_th]:border-border-default [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-medium [&_th]:text-secondary",
        "[&_td]:border-b [&_td]:border-border-soft [&_td]:px-2 [&_td]:py-1.5 [&_td]:align-top [&_td]:tabular-nums",
        // Spacing between block elements when stacked
        "[&>*+*]:mt-2",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
