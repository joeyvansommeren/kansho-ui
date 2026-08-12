"use client";

import * as React from "react";
import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/icon-button";

/** A rectangle in canvas pixel coordinates, used to compute "fit to view". */
export interface CanvasBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorkflowCanvasProps {
  children?: React.ReactNode;
  /** Top-left overlay slot — usually a legend or zoom-level chip. */
  legend?: React.ReactNode;
  /**
   * Top-right overlay slot — usually zoom / fit / lock controls. When
   * `interactive` is set and this is omitted, a default zoom cluster
   * (in / out / reset / fit) wired to the viewport is rendered here.
   */
  controls?: React.ReactNode;
  /** Bottom-right overlay slot — usually a minimap. */
  minimap?: React.ReactNode;
  /** Bottom-left overlay slot — usually a status strip or compile state. */
  status?: React.ReactNode;
  /**
   * Opt into a pan/zoom viewport: ctrl/cmd-wheel (and trackpad pinch) zoom
   * toward the cursor, background drag pans, and the canvas takes keyboard
   * focus for +/- zoom, 0 reset, and arrow-key panning.
   */
  interactive?: boolean;
  /**
   * Fit the content to the viewport once on mount (needs `interactive` and
   * `contentBounds`). Lets a narrow container start with every node in view
   * instead of clipped at the origin.
   */
  initialFit?: boolean;
  /**
   * Bounds of the content, in canvas pixels, used by "fit to view". Without it,
   * fit falls back to resetting the viewport to 1× at the origin.
   */
  contentBounds?: CanvasBounds;
  height?: number | string;
  className?: string;
}

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;
/** Multiplicative step for the buttons and +/- keys. */
const ZOOM_STEP = 1.2;
/** Pixels an arrow-key press pans the viewport. */
const PAN_STEP = 48;
/** Padding kept around the content when fitting. */
const FIT_PADDING = 32;

const clamp = (value: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, value));

/**
 * Roving-focus coordination between the canvas and the `WorkflowNode`s it
 * contains. A node registers itself on mount; arrow keys move focus between
 * nodes in document order, and only one node is a tab stop at a time (roving
 * tabindex). Nodes rendered outside a canvas get `null` and fall back to being
 * a plain focusable button when they are clickable.
 */
export interface WorkflowCanvasNav {
  register: (id: string, el: HTMLElement | null) => void;
  unregister: (id: string) => void;
  /** Called when a node receives focus, so it becomes the single tab stop. */
  focusNode: (id: string) => void;
  /** Move focus to the next (+1) or previous (-1) node in document order. */
  move: (id: string, delta: number) => void;
  /** The node that currently owns the tab stop, or null before first mount. */
  activeId: string | null;
}

export const WorkflowCanvasNavContext =
  React.createContext<WorkflowCanvasNav | null>(null);

/** Sort helper: order registered nodes by their position in the DOM. */
function compareDomOrder(a: HTMLElement, b: HTMLElement): number {
  const pos = a.compareDocumentPosition(b);
  if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}

interface Viewport {
  scale: number;
  tx: number;
  ty: number;
}

const IDENTITY: Viewport = { scale: 1, tx: 0, ty: 0 };

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    React.useCallback((cb: () => void) => {
      if (typeof window === "undefined") return () => {};
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", cb);
      return () => media.removeEventListener("change", cb);
    }, []),
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function WorkflowCanvas({
  children,
  legend,
  controls,
  minimap,
  status,
  interactive = false,
  initialFit = false,
  contentBounds,
  height = 520,
  className,
}: WorkflowCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const panRef = React.useRef<{ id: number; x: number; y: number } | null>(null);

  const [view, setView] = React.useState<Viewport>(IDENTITY);
  // Smooth the discrete changes (buttons / keys) but never the continuous ones
  // (wheel / drag), which must track the input frame-for-frame.
  const [smooth, setSmooth] = React.useState(false);
  const [panning, setPanning] = React.useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const animate = smooth && !prefersReducedMotion;

  // Roving-focus registry for the workflow nodes rendered as children.
  const nodesRef = React.useRef<{ id: string; el: HTMLElement }[]>([]);
  const [activeNodeId, setActiveNodeId] = React.useState<string | null>(null);

  const nav = React.useMemo<WorkflowCanvasNav>(() => {
    const register = (id: string, el: HTMLElement | null) => {
      if (!el) return;
      const list = nodesRef.current;
      if (!list.some((n) => n.id === id)) list.push({ id, el });
      // First node to register owns the tab stop until focus moves.
      setActiveNodeId((current) => current ?? id);
    };
    const unregister = (id: string) => {
      nodesRef.current = nodesRef.current.filter((n) => n.id !== id);
      setActiveNodeId((current) =>
        current === id ? (nodesRef.current[0]?.id ?? null) : current,
      );
    };
    const focusNode = (id: string) => setActiveNodeId(id);
    const move = (id: string, delta: number) => {
      const ordered = nodesRef.current
        .slice()
        .sort((a, b) => compareDomOrder(a.el, b.el));
      const index = ordered.findIndex((n) => n.id === id);
      if (index < 0 || ordered.length === 0) return;
      const next =
        ordered[(index + delta + ordered.length) % ordered.length];
      setActiveNodeId(next.id);
      next.el.focus();
    };
    return { register, unregister, focusNode, move, activeId: activeNodeId };
  }, [activeNodeId]);

  // Zoom so the point (cx, cy) — measured from the container's top-left — stays
  // put as the scale changes. Derived from px - tx' = k·(px - tx).
  const zoomAround = React.useCallback((factor: number, cx: number, cy: number) => {
    setView((v) => {
      const next = clamp(v.scale * factor, MIN_ZOOM, MAX_ZOOM);
      const k = next / v.scale;
      return { scale: next, tx: cx - k * (cx - v.tx), ty: cy - k * (cy - v.ty) };
    });
  }, []);

  const zoomFromCenter = React.useCallback(
    (factor: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setSmooth(true);
      zoomAround(factor, rect.width / 2, rect.height / 2);
    },
    [zoomAround],
  );

  const reset = React.useCallback(() => {
    setSmooth(true);
    setView(IDENTITY);
  }, []);

  const fit = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    setSmooth(true);
    if (!contentBounds) {
      setView(IDENTITY);
      return;
    }
    const rect = el.getBoundingClientRect();
    const scale = clamp(
      Math.min(
        (rect.width - FIT_PADDING * 2) / contentBounds.width,
        (rect.height - FIT_PADDING * 2) / contentBounds.height,
      ),
      MIN_ZOOM,
      MAX_ZOOM,
    );
    setView({
      scale,
      tx: (rect.width - contentBounds.width * scale) / 2 - contentBounds.x * scale,
      ty: (rect.height - contentBounds.height * scale) / 2 - contentBounds.y * scale,
    });
  }, [contentBounds]);

  // Fit once on mount so a narrow container opens with every node in view.
  const didInitialFit = React.useRef(false);
  React.useEffect(() => {
    if (!interactive || !initialFit || didInitialFit.current) return;
    didInitialFit.current = true;
    fit();
  }, [interactive, initialFit, fit]);

  // Wheel needs a non-passive listener to preventDefault the page zoom/scroll.
  React.useEffect(() => {
    if (!interactive) return;
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      // ctrl/cmd wheel is an explicit zoom; trackpad pinch arrives as ctrlKey.
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      setSmooth(false);
      zoomAround(Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [interactive, zoomAround]);

  const isBackground = (target: EventTarget | null) =>
    target === viewportRef.current ||
    target === gridRef.current ||
    target === containerRef.current;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.button !== 0 || !isBackground(e.target)) return;
    panRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setSmooth(false);
    setPanning(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    setView((v) => ({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
  };

  const endPan = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panRef.current?.id !== e.pointerId) return;
    panRef.current = null;
    setPanning(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    switch (e.key) {
      case "+":
      case "=":
        e.preventDefault();
        zoomFromCenter(ZOOM_STEP);
        break;
      case "-":
      case "_":
        e.preventDefault();
        zoomFromCenter(1 / ZOOM_STEP);
        break;
      case "0":
        e.preventDefault();
        reset();
        break;
      case "ArrowUp":
        e.preventDefault();
        setSmooth(true);
        setView((v) => ({ ...v, ty: v.ty - PAN_STEP }));
        break;
      case "ArrowDown":
        e.preventDefault();
        setSmooth(true);
        setView((v) => ({ ...v, ty: v.ty + PAN_STEP }));
        break;
      case "ArrowLeft":
        e.preventDefault();
        setSmooth(true);
        setView((v) => ({ ...v, tx: v.tx - PAN_STEP }));
        break;
      case "ArrowRight":
        e.preventDefault();
        setSmooth(true);
        setView((v) => ({ ...v, tx: v.tx + PAN_STEP }));
        break;
      default:
        break;
    }
  };

  const transition = animate ? "150ms ease-out" : "none";
  const gridStyle: React.CSSProperties = interactive
    ? {
        backgroundImage: "url('/workflow-grid.svg')",
        backgroundSize: `${18 * view.scale}px ${18 * view.scale}px`,
        backgroundPosition: `${view.tx}px ${view.ty}px`,
        transition: `background-size ${transition}, background-position ${transition}`,
      }
    : {
        backgroundImage: "url('/workflow-grid.svg')",
        backgroundSize: "18px 18px",
      };

  const interactiveControls = interactive ? (
    <div className="flex items-center gap-0.5 rounded-md border border-border-soft bg-surface/90 p-0.5 shadow-sm backdrop-blur">
      <IconButton aria-label="Zoom in" onClick={() => zoomFromCenter(ZOOM_STEP)}>
        <Plus strokeWidth={1.8} />
      </IconButton>
      <IconButton aria-label="Zoom out" onClick={() => zoomFromCenter(1 / ZOOM_STEP)}>
        <Minus strokeWidth={1.8} />
      </IconButton>
      <IconButton aria-label="Reset view" onClick={reset}>
        <RotateCcw strokeWidth={1.8} />
      </IconButton>
      <IconButton aria-label="Fit to view" onClick={fit}>
        <Maximize2 strokeWidth={1.8} />
      </IconButton>
    </div>
  ) : null;
  const controlsContent = controls ?? interactiveControls;

  return (
    <div
      ref={containerRef}
      style={{ height }}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "application" : undefined}
      aria-label={interactive ? "Workflow canvas" : undefined}
      onPointerDown={interactive ? onPointerDown : undefined}
      onPointerMove={interactive ? onPointerMove : undefined}
      onPointerUp={interactive ? endPan : undefined}
      onPointerCancel={interactive ? endPan : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border-soft bg-canvas",
        interactive && "cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        panning && "cursor-grabbing",
        className,
      )}
    >
      {/* dark stays at 60% — the grey dots disappear into the black canvas any lower */}
      <div
        ref={gridRef}
        aria-hidden
        className="absolute inset-0 opacity-70 dark:opacity-60"
        style={gridStyle}
      />
      <WorkflowCanvasNavContext.Provider value={nav}>
        {interactive ? (
          <div
            ref={viewportRef}
            className="relative h-full w-full"
            style={{
              transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
              transformOrigin: "0 0",
              transition: animate ? "transform 150ms ease-out" : "none",
            }}
          >
            {children}
          </div>
        ) : (
          <div className="relative h-full w-full">{children}</div>
        )}
      </WorkflowCanvasNavContext.Provider>

      {legend && (
        <div className="pointer-events-none absolute left-3 top-3 flex gap-2">
          <div className="pointer-events-auto">{legend}</div>
        </div>
      )}
      {controlsContent && (
        <div className="pointer-events-none absolute right-3 top-3 flex gap-1">
          <div className="pointer-events-auto">{controlsContent}</div>
        </div>
      )}
      {minimap && (
        <div className="pointer-events-none absolute bottom-3 right-3">
          <div className="pointer-events-auto rounded-md bg-surface/90 p-1 shadow-elevated backdrop-blur">
            {minimap}
          </div>
        </div>
      )}
      {status && (
        <div className="pointer-events-none absolute bottom-3 left-3">
          <div className="pointer-events-auto rounded-full bg-surface/90 px-2.5 py-1 text-[11px] text-secondary shadow-elevated backdrop-blur">
            {status}
          </div>
        </div>
      )}
    </div>
  );
}
