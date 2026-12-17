import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export interface LegacyModule {
  html: string;
  css: string;
  init: (
    root: HTMLElement,
    doc: Document,
    win: Window,
    ...timers: unknown[]
  ) => void;
}

type Cleanup = () => void;

/** Proxy that records every listener added so it can be removed on unmount. */
function trackListeners<T extends Document | Window>(
  target: T,
  cleanups: Cleanup[],
): T {
  return new Proxy(target, {
    get(t, key) {
      const value = Reflect.get(t, key, t) as unknown;
      if (key === "addEventListener") {
        return (type: string, fn: EventListener, opts?: unknown) => {
          t.addEventListener(type, fn, opts as AddEventListenerOptions);
          cleanups.push(() =>
            t.removeEventListener(type, fn, opts as AddEventListenerOptions),
          );
        };
      }
      return typeof value === "function"
        ? (value as (...a: unknown[]) => unknown).bind(t)
        : value;
    },
    set(t, key, value) {
      Reflect.set(t, key, value, t);
      return true;
    },
  });
}

/**
 * Hosts one converted legacy explorer. The page markup and its script are
 * generated at build time (scripts/convert_legacy.py); this component mounts
 * them in a scoped root, wires in-app links to the router, and tears down all
 * listeners and timers on unmount.
 */
export const LegacyPage = ({ module }: { module: LegacyModule }) => {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const cleanups: Cleanup[] = [];
    let disposed = false;
    const timeouts = new Set<number>();
    const intervals = new Set<number>();
    const frames = new Set<number>();

    // Static, build-time generated markup from the repository (not user input).
    // eslint-disable-next-line no-unsanitized/property, nounsanitized/property, @microsoft/sdl/no-inner-html
    root.innerHTML = module.html;

    const st = (fn: () => void, ms?: number) => {
      if (disposed) return 0;
      const id = window.setTimeout(fn, ms);
      timeouts.add(id);
      return id;
    };
    const si = (fn: () => void, ms?: number) => {
      if (disposed) return 0;
      const id = window.setInterval(fn, ms);
      intervals.add(id);
      return id;
    };
    const raf = (fn: FrameRequestCallback) => {
      if (disposed) return 0;
      const id = window.requestAnimationFrame(fn);
      frames.add(id);
      return id;
    };

    module.init(
      root,
      trackListeners(document, cleanups),
      trackListeners(window, cleanups),
      st,
      (id: number) => window.clearTimeout(id),
      si,
      (id: number) => window.clearInterval(id),
      raf,
      (id: number) => window.cancelAnimationFrame(id),
    );

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target)
        return;
      const href = a.getAttribute("href") ?? "";
      if (href.startsWith("/") && !href.startsWith("//")) {
        e.preventDefault();
        void navigate(href);
      } else if (href.startsWith("#")) {
        e.preventDefault();
        root.querySelector<HTMLElement>(href)?.focus();
      }
    };
    root.addEventListener("click", onClick);

    return () => {
      disposed = true;
      root.removeEventListener("click", onClick);
      cleanups.forEach((c) => c());
      timeouts.forEach((id) => window.clearTimeout(id));
      intervals.forEach((id) => window.clearInterval(id));
      frames.forEach((id) => window.cancelAnimationFrame(id));
      root.innerHTML = "";
    };
  }, [module, navigate]);

  return (
    <>
      <style>{module.css}</style>
      <div ref={ref} className="lg-root" style={{ flex: 1, minHeight: 0 }} />
    </>
  );
};
