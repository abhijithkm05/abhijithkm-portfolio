import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { PROFILE } from "../data/profile";
import { toggleTheme, useTheme } from "../utils/theme";

const NAV_LINKS = [
  { id: "systems", label: "Systems", href: "#systems" },
  { id: "stack", label: "Stack", href: "#stack" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "beyond-code", label: "Beyond code", href: "#beyond-code" },
];

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export default function Navbar({ onOpenCommandPalette }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("systems");
  const theme = useTheme();

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);

      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActiveSection(NAV_LINKS[i].id);
          return;
        }
      }
      setActiveSection("systems");
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const nextThemeLabel =
    theme === "dark" ? "Switch to Stratosphere (light)" : "Switch to Deep Space (dark)";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-nav/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 rounded-[8px] text-sm font-medium text-ink transition-colors hover:text-ink-strong focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-badge-rim bg-badge p-1.5 transition-colors group-hover:border-accent/60">
            <img
              src="/logo.svg"
              alt=""
              width={20}
              height={20}
              className="h-full w-full object-contain"
            />
          </span>
          <span>{PROFILE.name}</span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
                  isActive ? "font-medium text-ink" : "text-ink-secondary hover:text-ink"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <button
            type="button"
            onClick={(e) => toggleTheme(e.currentTarget)}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-line bg-elevated text-ink-secondary transition-colors hover:border-line-strong hover:text-ink active:scale-[0.96] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-line bg-elevated px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <span>Jump</span>
            <kbd className="rounded-[4px] border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
              Ctrl
            </kbd>
            <kbd className="rounded-[4px] border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
              K
            </kbd>
          </button>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-ink-secondary transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
          </a>

          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-ink-secondary transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={(e) => toggleTheme(e.currentTarget)}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-line bg-elevated text-ink-secondary hover:text-ink"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open command palette"
            className="inline-flex cursor-pointer items-center rounded-[8px] border border-line bg-elevated px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary"
          >
            Ctrl K
          </button>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-[8px] border border-line bg-elevated p-2 text-ink-secondary hover:text-ink"
          >
            {open ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-surface px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm text-ink-secondary hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex items-center gap-5 border-t border-line pt-3">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-ink"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-ink"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="h-[1px] w-full bg-transparent">
        <div
          className="h-full bg-accent transition-[width] duration-150 ease-craft"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  );
}