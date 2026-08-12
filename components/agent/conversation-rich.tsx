"use client";

import * as React from "react";
import {
  Copy,
  Download,
  ExternalLink,
  ImageIcon,
  Link2,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UrlFavicon } from "@/components/agent/url-favicon";
import { IconButton } from "@/components/ui/icon-button";

export interface ChatContainerProps {
  title?: string;
  subtitle?: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
  density?: "comfortable" | "compact";
  className?: string;
}

export function ChatContainer({
  title,
  subtitle,
  meta,
  children,
  density = "comfortable",
  className,
}: ChatContainerProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-lg border border-border-soft bg-canvas",
        className,
      )}
    >
      {(title || subtitle || meta) && (
        <header className="flex min-h-11 items-center gap-3 border-b border-border-soft bg-surface px-4">
          <div className="min-w-0 flex-1">
            {title && (
              <h3 className="truncate text-[13px] font-semibold text-primary">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="truncate text-[11px] leading-4 text-tertiary">
                {subtitle}
              </p>
            )}
          </div>
          {meta && <div className="shrink-0">{meta}</div>}
        </header>
      )}
      <div
        className={cn(
          "flex flex-col",
          density === "compact" ? "gap-1.5 p-3" : "gap-3 p-5",
        )}
      >
        {children}
      </div>
    </section>
  );
}

export interface ChatImageAttachmentProps {
  src: string;
  alt: string;
  caption?: string;
  fileName?: string;
  sizeLabel?: string;
  /** Action handlers — each button renders only when its handler is provided. */
  onCopyLink?: () => void;
  onDownload?: () => void;
  onOpen?: () => void;
  onMore?: () => void;
  className?: string;
}

export function ChatImageAttachment({
  src,
  alt,
  caption,
  fileName,
  sizeLabel,
  onCopyLink,
  onDownload,
  onOpen,
  onMore,
  className,
}: ChatImageAttachmentProps) {
  return (
    <figure
      className={cn(
        "max-w-[520px] overflow-hidden rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
      <figcaption className="flex items-center gap-3 border-t border-border-soft px-3 py-2">
        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface-muted text-icon-muted">
          <ImageIcon className="h-3.5 w-3.5" strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium text-primary">
            {caption ?? fileName ?? alt}
          </div>
          {(fileName || sizeLabel) && (
            <div className="truncate text-[11px] text-tertiary">
              {[fileName, sizeLabel].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>
        {(onCopyLink || onDownload || onOpen || onMore) && (
          <div className="flex shrink-0 items-center gap-0.5">
            {onCopyLink && (
              <IconButton aria-label="Copy image link" onClick={onCopyLink}>
                <Link2 />
              </IconButton>
            )}
            {onDownload && (
              <IconButton aria-label="Download image" onClick={onDownload}>
                <Download />
              </IconButton>
            )}
            {onOpen && (
              <IconButton aria-label="Open image" onClick={onOpen}>
                <ExternalLink />
              </IconButton>
            )}
            {onMore && (
              <IconButton aria-label="More image actions" onClick={onMore}>
                <MoreHorizontal />
              </IconButton>
            )}
          </div>
        )}
      </figcaption>
    </figure>
  );
}

export interface SourcePillProps {
  domain: string;
  label?: string;
  href?: string;
  active?: boolean;
  className?: string;
}

export function SourcePill({
  domain,
  label,
  href,
  active = false,
  className,
}: SourcePillProps) {
  const Comp = href ? "a" : "button";
  const text = label ?? domain;

  return (
    <Comp
      {...(href ? { href, target: "_blank", rel: "noreferrer" } : { type: "button" })}
      className={cn(
        "inline-flex h-7 max-w-[180px] items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium text-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
        active
          ? "border-border-default bg-surface-muted text-primary"
          : "border-border-soft bg-surface hover:bg-surface-hover hover:text-primary",
        className,
      )}
    >
      <UrlFavicon seed={domain} shape="full" />
      <span className="truncate">{text}</span>
    </Comp>
  );
}

export function SourcePillGroup({
  sources,
  className,
}: {
  sources: SourcePillProps[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {sources.map((source) => (
        <SourcePill key={`${source.domain}-${source.label ?? ""}`} {...source} />
      ))}
    </div>
  );
}

export function InlineCopyButton({
  label = "Copy",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium text-tertiary press-feedback outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
        className,
      )}
    >
      <Copy className="h-3 w-3" strokeWidth={2} />
      {label}
    </button>
  );
}
