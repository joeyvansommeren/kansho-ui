"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SearchInput, type SearchInputProps } from "@/components/inputs/search-input";

export interface SessionSearchProps extends Omit<SearchInputProps, "size"> {
  className?: string;
  ref?: React.Ref<HTMLInputElement>;
}

/**
 * The large search field anchored at the top of the Session Overview launcher.
 * A thin wrapper over `SearchInput` pinned to the `md` (taller) size with a
 * launcher-appropriate placeholder and shortcut hint.
 */
export function SessionSearch({ className, placeholder = "Search sessions...", shortcutHint = "⌘K", "aria-label": ariaLabel = "Search sessions", ref, ...props }: SessionSearchProps) {
  return (
    <SearchInput
      ref={ref}
      size="md"
      placeholder={placeholder}
      shortcutHint={shortcutHint}
      aria-label={ariaLabel}
      // §15 focus: the border joins the ring in shifting to the accent.
      className={cn("h-10 text-[14px] focus-within:border-accent", className)}
      {...props}
    />
  );
}
