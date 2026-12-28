import { useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

const STORAGE_KEY = "akm-theme";
const EVENT_NAME = "akm-theme-change";

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithTransition = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
};

export function getTheme(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function applyThemeToDom(next: ThemeMode, triggerSpin: boolean): void {
  const root = document.documentElement;
  root.classList.toggle("light", next === "light");
  root.classList.toggle("dark", next === "dark");

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "light" ? "#EBF0F6" : "#0B0B0D");
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage restriction in private browsing
  }

  window.dispatchEvent(
    new CustomEvent(EVENT_NAME, { detail: { theme: next, spin: triggerSpin } })
  );
}

export function toggleTheme(originEl?: HTMLElement | null): ThemeMode {
  const current = getTheme();
  const next: ThemeMode = current === "dark" ? "light" : "dark";
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const doc = document as DocumentWithTransition;
  if (!doc.startViewTransition || prefersReduced) {
    applyThemeToDom(next, !prefersReduced);
    return next;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let x = vw - 84;
  let y = 32;

  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  const maxRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));

  const transition = doc.startViewTransition(() => {
    applyThemeToDom(next, true);
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 520,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // Fall back silently if transition is interrupted
    });

  return next;
}

export function useTheme(): ThemeMode {
  const [theme, setTheme] = useState<ThemeMode>(() => getTheme());

  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<{ theme: ThemeMode }>).detail;
      setTheme(detail?.theme ?? getTheme());
    };
    window.addEventListener(EVENT_NAME, onChange);
    return () => window.removeEventListener(EVENT_NAME, onChange);
  }, []);

  return theme;
}