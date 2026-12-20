import * as React from "react";
import {
  CaseSensitive,
  ChevronDown,
  ChevronUp,
  WholeWord,
  X,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Toggle } from "../components/ui/toggle";
import { cn } from "../lib/utils";

/**
 * FindInPage: an in-app Ctrl/Cmd+F search bar.
 *
 * - Highlights every match with the CSS Custom Highlight API (no DOM mutation,
 *   so React is never fighting with injected <mark> tags).
 * - Matches can span inline elements ("hel<b>lo</b>") but not block boundaries.
 * - Falls back to selecting the current match when the Highlight API is missing.
 * - Re-runs automatically when the searched content changes.
 *
 * Needs: shadcn `button`, `input`, `toggle` + `lucide-react`.
 */

const HL_ALL = "find-all";
const HL_CURRENT = "find-current";
const MAX_MATCHES = 5000;
const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "TEXTAREA",
  "SELECT",
  "OPTION",
]);

const HIGHLIGHT_CSS = `
::highlight(${HL_ALL}) { background-color: rgb(250 204 21 / 0.45); }
::highlight(${HL_CURRENT}) { background-color: rgb(249 115 22 / 0.9); color: #000; }
`;

/* ------------------------------------------------------------------ */
/* Search engine                                                       */
/* ------------------------------------------------------------------ */

interface Segment {
  node: Text;
  start: number; // offset of this text node inside the virtual string
}

function blockOf(
  el: Element,
  root: Element,
  cache: Map<Element, Element>,
): Element {
  const cached = cache.get(el);
  if (cached) return cached;
  let cur: Element | null = el;
  while (cur && cur !== root) {
    const display = getComputedStyle(cur).display;
    if (display !== "inline" && display !== "contents") break;
    cur = cur.parentElement;
  }
  const result = cur ?? root;
  cache.set(el, result);
  return result;
}

function isSearchable(parent: Element, cache: Map<Element, boolean>): boolean {
  const cached = cache.get(parent);
  if (cached !== undefined) return cached;
  let ok =
    !SKIP_TAGS.has(parent.tagName) && !parent.closest("[data-find-ignore]");
  if (ok) {
    const el = parent as unknown as {
      checkVisibility?: (o?: object) => boolean;
    };
    ok =
      typeof el.checkVisibility === "function"
        ? el.checkVisibility({ visibilityProperty: true })
        : parent.getClientRects().length > 0;
  }
  cache.set(parent, ok);
  return ok;
}

function findRanges(
  root: HTMLElement,
  query: string,
  opts: { matchCase: boolean; wholeWord: boolean },
): Range[] {
  if (!query) return [];

  const segments: Segment[] = [];
  const blockCache = new Map<Element, Element>();
  const okCache = new Map<Element, boolean>();
  let text = "";
  let prevBlock: Element | null = null;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n as Text;
    const parent = t.parentElement;
    if (!parent || !t.data || !isSearchable(parent, okCache)) continue;
    const block = blockOf(parent, root, blockCache);
    if (prevBlock && block !== prevBlock) text += "\n"; // never match across blocks
    segments.push({ node: t, start: text.length });
    text += t.data;
    prevBlock = block;
  }
  if (!segments.length) return [];

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const word = "[\\p{L}\\p{N}_]";
  const source = opts.wholeWord ? `(?<!${word})${escaped}(?!${word})` : escaped;
  const re = new RegExp(source, opts.matchCase ? "gu" : "giu");

  // last segment whose start <= offset
  const locate = (offset: number) => {
    let lo = 0;
    let hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (segments[mid].start <= offset) lo = mid;
      else hi = mid - 1;
    }
    return segments[lo];
  };

  const ranges: Range[] = [];
  for (const m of text.matchAll(re)) {
    if (!m[0]) continue;
    const s = m.index!;
    const e = s + m[0].length;
    const a = locate(s);
    const b = locate(e - 1);
    const range = document.createRange();
    range.setStart(a.node, s - a.start);
    range.setEnd(b.node, e - b.start);
    ranges.push(range);
    if (ranges.length >= MAX_MATCHES) break;
  }
  return ranges;
}

/* ------------------------------------------------------------------ */
/* Scrolling                                                           */
/* ------------------------------------------------------------------ */

function isScrollable(el: HTMLElement) {
  const { overflowY } = getComputedStyle(el);
  return (
    /(auto|scroll|overlay)/.test(overflowY) && el.scrollHeight > el.clientHeight
  );
}

/** Centers the range in every scrollable ancestor where it is not comfortably visible. */
function scrollRangeIntoView(range: Range) {
  let el: HTMLElement | null = range.startContainer.parentElement;
  const margin = 96; // keeps the match clear of the find bar / edges
  const center = (scroller: Element, top: number, bottom: number) => {
    const rect = range.getBoundingClientRect();
    if (rect.top >= top + margin && rect.bottom <= bottom - margin) return;
    const delta = rect.top + rect.height / 2 - (top + bottom) / 2;
    scroller.scrollBy({ top: delta, behavior: "instant" as ScrollBehavior });
  };
  while (el && el !== document.body && el !== document.documentElement) {
    if (isScrollable(el)) {
      const b = el.getBoundingClientRect();
      center(el, b.top, b.bottom);
    }
    el = el.parentElement;
  }
  center(
    document.scrollingElement ?? document.documentElement,
    0,
    window.innerHeight,
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export interface FindInPageProps {
  /** Element to search in. Defaults to document.body. */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Optional controlled state. Ctrl/Cmd+F always works either way. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function FindInPage({
  containerRef,
  open: openProp,
  onOpenChange,
  className,
}: FindInPageProps) {
  const [innerOpen, setInnerOpen] = React.useState(false);
  const open = openProp ?? innerOpen;
  const setOpen = React.useCallback(
    (v: boolean) => {
      setInnerOpen(v);
      onOpenChange?.(v);
    },
    [onOpenChange],
  );

  const [query, setQuery] = React.useState("");
  const [matchCase, setMatchCase] = React.useState(false);
  const [wholeWord, setWholeWord] = React.useState(false);
  const [ranges, setRanges] = React.useState<Range[]>([]);
  const [index, setIndex] = React.useState(0);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const barRef = React.useRef<HTMLDivElement>(null);
  const scrollRequest = React.useRef(false);

  const activeIndex = ranges.length ? Math.min(index, ranges.length - 1) : 0;

  const search = React.useCallback(
    () =>
      findRanges(containerRef?.current ?? document.body, query, {
        matchCase,
        wholeWord,
      }),
    [containerRef, query, matchCase, wholeWord],
  );

  // Run the search when opening or when the query / options change.
  React.useEffect(() => {
    if (!open) {
      setRanges([]);
      return;
    }
    setRanges(search());
    setIndex(0);
    scrollRequest.current = true;
  }, [open, search]);

  // Re-run (keeping the current index) when the page content changes.
  React.useEffect(() => {
    if (!open || !query) return;
    const root = containerRef?.current ?? document.body;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new MutationObserver((mutations) => {
      const external = mutations.some((m) => {
        const el =
          m.target instanceof Element ? m.target : m.target.parentElement;
        return !el?.closest("[data-find-ignore]");
      });
      if (!external) return;
      clearTimeout(timer);
      timer = setTimeout(() => setRanges(search()), 150);
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [open, query, containerRef, search]);

  // Paint highlights.
  React.useEffect(() => {
    const registry = (CSS as unknown as { highlights?: Map<string, unknown> })
      .highlights;
    const HighlightCtor = (
      window as unknown as {
        Highlight?: new (...r: Range[]) => { priority: number };
      }
    ).Highlight;
    const current = ranges[activeIndex];

    if (!registry || !HighlightCtor) {
      // Fallback: just select the current match.
      if (open && current) {
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(current);
      }
      return;
    }

    registry.delete(HL_ALL);
    registry.delete(HL_CURRENT);
    if (open && ranges.length) {
      registry.set(HL_ALL, new HighlightCtor(...ranges));
      if (current) {
        const h = new HighlightCtor(current);
        h.priority = 1;
        registry.set(HL_CURRENT, h);
      }
    }
    return () => {
      registry.delete(HL_ALL);
      registry.delete(HL_CURRENT);
    };
  }, [open, ranges, activeIndex]);

  // Scroll to the current match, but only after the user navigates or types.
  React.useEffect(() => {
    if (!scrollRequest.current) return;
    const current = ranges[activeIndex];
    if (!current) return;
    scrollRequest.current = false;
    scrollRangeIntoView(current);
  }, [ranges, activeIndex]);

  const go = React.useCallback(
    (dir: 1 | -1) => {
      if (!ranges.length) return;
      scrollRequest.current = true;
      setIndex(
        (i) =>
          (Math.min(i, ranges.length - 1) + dir + ranges.length) %
          ranges.length,
      );
    },
    [ranges.length],
  );

  // Keyboard shortcuts.
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && !e.shiftKey && !e.altKey && key === "f") {
        e.preventDefault();
        const selected = window.getSelection()?.toString().trim() ?? "";
        const focusInBar = barRef.current?.contains(document.activeElement);
        if (
          selected &&
          !focusInBar &&
          !selected.includes("\n") &&
          selected.length <= 200
        ) {
          setQuery(selected);
        }
        setOpen(true);
        requestAnimationFrame(() => {
          inputRef.current?.focus();
          inputRef.current?.select();
        });
      } else if (open && key === "escape") {
        setOpen(false);
      } else if (open && (e.key === "F3" || (mod && key === "g"))) {
        e.preventDefault();
        go(e.shiftKey ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen, go]);

  if (!open) return null;

  const status = !query
    ? ""
    : ranges.length
      ? `${activeIndex + 1} / ${ranges.length}`
      : "No results";

  return (
    <div
      ref={barRef}
      data-find-ignore
      role="search"
      className={cn(
        "fixed right-4 top-4 z-50 flex items-center gap-1 rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-lg",
        "animate-in fade-in-0 slide-in-from-top-2 duration-150",
        className,
      )}
    >
      <style>{HIGHLIGHT_CSS}</style>

      <Input
        ref={inputRef}
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            go(e.shiftKey ? -1 : 1);
          }
        }}
        placeholder="Find in page"
        aria-label="Find in page"
        spellCheck={false}
        autoComplete="off"
        className="h-8 w-56"
      />

      <span
        aria-live="polite"
        className={cn(
          "min-w-[4.5rem] px-1 text-center text-xs tabular-nums text-muted-foreground",
          query && !ranges.length && "text-destructive",
        )}
      >
        {status}
      </span>

      <Toggle
        size="sm"
        pressed={matchCase}
        onPressedChange={setMatchCase}
        aria-label="Match case"
        title="Match case"
        className="size-8 p-0"
      >
        <CaseSensitive className="size-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={wholeWord}
        onPressedChange={setWholeWord}
        aria-label="Whole word"
        title="Whole word"
        className="size-8 p-0"
      >
        <WholeWord className="size-4" />
      </Toggle>

      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => go(-1)}
        disabled={!ranges.length}
        aria-label="Previous match"
        title="Previous match (Shift+Enter)"
      >
        <ChevronUp className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => go(1)}
        disabled={!ranges.length}
        aria-label="Next match"
        title="Next match (Enter)"
      >
        <ChevronDown className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => setOpen(false)}
        aria-label="Close find bar"
        title="Close (Esc)"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
