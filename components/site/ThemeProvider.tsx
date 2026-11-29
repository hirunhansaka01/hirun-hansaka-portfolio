'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Theme, ThemeTokens } from '../../lib/types';

type Ctx = { theme: Theme; toggle: (e: React.MouseEvent<HTMLElement>) => void };
const ThemeCtx = createContext<Ctx>({ theme: 'dark', toggle: () => {} });

export function useTheme() {
  return useContext(ThemeCtx);
}

/** Applies admin-configured token overrides on top of the CSS defaults. */
export function TokenStyle({ tokens }: { tokens: ThemeTokens | null }) {
  if (!tokens) return null;
  const map: Record<string, string> = {
    bg: 'bg',
    bgElevated: 'bg-elevated',
    fg: 'fg',
    fgMuted: 'fg-muted',
    line: 'line',
    accent: 'accent',
    accentFg: 'accent-fg',
    card: 'card',
  };
  const build = (mode: 'dark' | 'light') => {
    const group = tokens[mode];
    if (!group) return '';
    const decls = Object.entries(group)
      .filter(([, v]) => typeof v === 'string' && v)
      .map(([k, v]) => `--${map[k] ?? k}: ${v};`)
      .join('');
    if (!decls) return '';
    return mode === 'light' ? `html[data-theme='light']{${decls}}` : `:root{${decls}}`;
  };
  const css = `${build('dark')}\n${build('light')}`;
  if (!css.trim()) return null;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

export default function ThemeProvider({
  defaultTheme,
  tokens,
  children,
}: {
  defaultTheme: Theme;
  tokens: ThemeTokens | null;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let stored: Theme | null = null;
    try { stored = window.localStorage.getItem('hh-theme') as Theme | null; } catch {}
    const next = stored === 'light' || stored === 'dark' ? stored : defaultTheme;
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }, [defaultTheme]);

  const toggle = useCallback(
    async (event: React.MouseEvent<HTMLElement>) => {
      if (busy.current) return;
      const root = document.documentElement;
      const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const rect = event.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const background = tokens?.[next]?.bg || (next === 'dark' ? '#0B0B0B' : '#F5F5F2');
      let committed = false;
      const commit = () => {
        if (committed) return;
        committed = true;
        flushSync(() => { root.dataset.theme = next; setTheme(next); });
        try { localStorage.setItem('hh-theme', next); } catch { /* Theme still works if storage is unavailable. */ }
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
      };
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      busy.current = true;
      root.dataset.themeTransition = 'running';
      const overlay = overlayRef.current;
      try {
        const small = `circle(0px at ${x}px ${y}px)`;
        const large = `circle(${Math.ceil(radius) + 12}px at ${x}px ${y}px)`;
        type Transition = { ready: Promise<void>; finished: Promise<void> };
        const doc = document as Document & { startViewTransition?: (update: () => void) => Transition };
        if (doc.startViewTransition) {
          const transition = doc.startViewTransition(commit);
          const finished = transition.finished.catch(() => {});
          await transition.ready;
          const reveal = root.animate(reduced ? {opacity:[0,1]} : {clipPath:[small,large]}, {
            duration: reduced ? 250 : 850,
            easing: 'cubic-bezier(.4,0,.2,1)',
            fill: 'forwards',
            pseudoElement: '::view-transition-new(root)',
          });
          await reveal.finished;
          await finished;
          reveal.cancel();
        } else {
          // Legacy fallback: no shrinking/closing circle or blank-screen hold.
          if (!overlay) { commit(); return; }
          overlay.style.background = background;
          overlay.style.opacity = '1';
          overlay.style.clipPath = reduced ? 'none' : small;
          await overlay.animate(reduced ? {opacity:[0,1]} : {clipPath:[small,large]}, {
            duration: reduced ? 200 : 650, easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'
          }).finished;
          commit();
          await overlay.animate({opacity:[1,0]},{duration:180,fill:'forwards'}).finished;
        }
      } catch { commit(); }
      finally {
        if (overlay) {
          overlay.style.opacity = '0';
          overlay.style.clipPath = 'circle(0px at 50% 50%)';
          overlay.getAnimations().forEach(a => a.cancel());
        }
        busy.current = false;
        delete root.dataset.themeTransition;
      }
    },
    [tokens]
  );

  return (
    <ThemeCtx.Provider value={{ theme, toggle }}>
      <TokenStyle tokens={tokens} />
      <div className="ink-overlay" ref={overlayRef} aria-hidden="true" />
      {children}
    </ThemeCtx.Provider>
  );
}
