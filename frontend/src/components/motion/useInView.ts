"use client";

import { useEffect, useRef } from "react";

/**
 * Elements still waiting to be revealed, and one shared listener that closes the hole
 * IntersectionObserver structurally cannot cover.
 *
 * An observer only notifies when the intersection state *crosses* a threshold. A scroll
 * that carries an element from below the viewport to above it between two frames goes
 * from not-intersecting straight to not-intersecting — the ratio is 0 on both sides, no
 * threshold is crossed, and no callback is ever queued. The element then sits at opacity
 * 0 for good. That is not hypothetical: `html { scroll-behavior: smooth }` turns every
 * anchor jump ("Skip to content", any `#hash` link) into exactly this kind of flight, and
 * a sweep of the homepage at 360px leaves 23 of its reveals permanently invisible.
 *
 * `scrollend` fires once when scrolling settles rather than on every pixel, so this keeps
 * the rule the rest of the site follows: nothing animation-related runs on the scroll path.
 */
const pending = new Set<HTMLElement>();
let listening = false;

function sweepPending() {
  for (const element of pending) {
    // Only ever reveals — never re-hides. If this is wrong the worst case is content
    // that is visible slightly early, which is the safe direction to fail in.
    if (element.getBoundingClientRect().bottom < 0) {
      element.dataset.visible = "true";
      pending.delete(element);
    }
  }
}

function startSweeping() {
  if (listening || typeof window === "undefined") return;
  listening = true;

  // Read into a boolean first. Testing `"onscrollend" in window` inline narrows `window`
  // itself to `never` in the else branch, because the DOM lib has no such property.
  const hasScrollEnd = "onscrollend" in window;

  if (hasScrollEnd) {
    window.addEventListener("scrollend", sweepPending, { passive: true });
    return;
  }

  // Safari before 17.4 has no `scrollend`. Debounced `scroll` is the fallback: the
  // handler itself does nothing but reset a timer, and the rect reads happen once
  // scrolling has stopped.
  let timer = 0;
  window.addEventListener(
    "scroll",
    () => {
      clearTimeout(timer);
      timer = window.setTimeout(sweepPending, 120);
    },
    { passive: true },
  );
}

/**
 * Sets `data-visible="true"` on an element the first time it scrolls into view.
 *
 * One shared IntersectionObserver hook behind every scroll-triggered animation on the
 * site — no component registers a scroll listener, because scroll handlers run on the main
 * thread on every pixel and are the usual cause of stutter on cheap phones.
 *
 * It writes the attribute directly rather than going through React state: the CSS reacts
 * to the attribute, so there is nothing for React to re-render.
 */
export function useInView<T extends HTMLElement>(options?: {
  threshold?: number;
  rootMargin?: string;
  /** Re-hide when it leaves again. Off by default — entrances happen once. */
  repeat?: boolean;
}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        // Reveal when it comes into view — or when it is *already above* the viewport.
        //
        // That second case matters: observers only attach once React hydrates. If the
        // visitor scrolled quickly, or the browser restored a previous scroll position,
        // a section can be past the fold before it is ever observed — and since an
        // entrance only fires on intersect, it would stay invisible forever. Checking
        // the bounding box catches exactly that.
        const alreadyScrolledPast = entry.boundingClientRect.bottom < 0;

        if (entry.isIntersecting || alreadyScrolledPast) {
          element.dataset.visible = "true";
          if (!options?.repeat) {
            pending.delete(element);
            observer.disconnect();
          }
        } else if (options?.repeat) {
          element.dataset.visible = "false";
        }
      },
      {
        threshold: options?.threshold ?? 0.15,
        rootMargin: options?.rootMargin ?? "0px 0px -8% 0px",
      },
    );

    // Before observing, handle the case the observer structurally cannot report.
    //
    // IntersectionObserver only notifies on threshold *crossings*. If the element was
    // already scrolled past before this effect ran — a restored scroll position, a jump to
    // an anchor, or simply scrolling faster than hydration — it goes from non-intersecting
    // to non-intersecting with no crossing, so no callback ever fires and the content would
    // stay hidden permanently. A single rect read at mount closes that hole.
    const rect = element.getBoundingClientRect();
    if (rect.bottom < 0) {
      element.dataset.visible = "true";
      if (!options?.repeat) return;
    }

    // Entrances only: a `repeat` element is meant to re-hide, so force-revealing it from
    // outside the observer would fight its own behaviour.
    if (!options?.repeat) {
      pending.add(element);
      startSweeping();
    }

    observer.observe(element);
    return () => {
      pending.delete(element);
      observer.disconnect();
    };
  }, [options?.threshold, options?.rootMargin, options?.repeat]);

  return ref;
}
