import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, CornerDownLeft, Mail, Moon, Search, Sun, Terminal, X } from "lucide-react";
import { PROFILE } from "../data/profile";
import { PROJECTS, type ProjectEntry } from "../data/projects";
import { toggleTheme, useTheme } from "../utils/theme";

interface CommandItem {
  id: string;
  group: "Case studies" | "Sections" | "Links" | "Contact" | "Appearance";
  title: string;
  subtitle: string;
  keywords: string;
  keepOpen?: boolean;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectEntry) => void;
}

export default function CommandPalette({
  open,
  onClose,
  onSelectProject,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const items = useMemo<CommandItem[]>(() => {
    const scrollTo = (selector: string) => {
      const el = document.querySelector(selector);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    };

    const projectItems: CommandItem[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: "Case studies",
      title: p.name,
      subtitle: `${p.category} \u00B7 ${p.buildTag}`,
      keywords: `${p.name} ${p.category} ${p.stack.join(" ")} ${p.tagline}`.toLowerCase(),
      run: () => onSelectProject(p),
    }));

    const navItems: CommandItem[] = [
      {
        id: "nav-systems",
        group: "Sections",
        title: "Shipped software and AI systems",
        subtitle: "Flagship builds and manifest",
        keywords: "systems projects builds work",
        run: () => scrollTo("#systems"),
      },
      {
        id: "nav-stack",
        group: "Sections",
        title: "Engineering stack",
        subtitle: "Frontend, backend, systems, applied AI",
        keywords: "stack skills tech react rust python postgres",
        run: () => scrollTo("#stack"),
      },
      {
        id: "nav-experience",
        group: "Sections",
        title: "Experience and education",
        subtitle: "Infosys Systems Engineer, SIT B.E., certifications",
        keywords: "experience infosys sit education certifications timeline",
        run: () => scrollTo("#experience"),
      },
      {
        id: "nav-beyond",
        group: "Sections",
        title: "Beyond code",
        subtitle: "Off the clock personal craft",
        keywords: "beyond code creative video 4k grading 3d",
        run: () => scrollTo("#beyond-code"),
      },
    ];

    const appearanceItems: CommandItem[] = [
      {
        id: "appearance-toggle-theme",
        group: "Appearance",
        title: theme === "dark" ? "Switch to Stratosphere (light)" : "Switch to Deep Space (dark)",
        subtitle: theme === "dark" ? "ISS daylight palette + orbital roll" : "Matte graphite space palette",
        keywords: "theme light dark stratosphere space eclipse mode appearance sun moon",
        run: () => {
          toggleTheme(null);
        },
      },
    ];

    const email = PROFILE.publicEmail;
    const contactItems: CommandItem[] = email
      ? [
          {
            id: "contact-copy-email",
            group: "Contact",
            title: "Copy email",
            subtitle: email,
            keywords: `${email.toLowerCase()} email mail contact hello copy abhijithkm`,
            keepOpen: true,
            run: () => {
              void navigator.clipboard.writeText(email);
              setCopiedEmail(true);
              if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current);
              }
              copyTimerRef.current = window.setTimeout(() => {
                setCopiedEmail(false);
                onClose();
              }, 650);
            },
          },
          {
            id: "contact-gmail",
            group: "Contact",
            title: "Compose in Gmail",
            subtitle: email,
            keywords: `${email.toLowerCase()} email mail gmail contact hello send write compose`,
            run: () => {
              const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
              window.open(url, "_blank", "noopener,noreferrer");
            },
          },
          {
            id: "contact-send-email",
            group: "Contact",
            title: "Open default mail app",
            subtitle: `mailto:${email}`,
            keywords: `${email.toLowerCase()} email mail contact hello send write mailto outlook`,
            run: () => {
              const link = document.createElement("a");
              link.href = `mailto:${email}`;
              link.style.display = "none";
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            },
          },
        ]
      : [];

    const extItems: CommandItem[] = [
      {
        id: "ext-shadowlist",
        group: "Links",
        title: "ShadowList live",
        subtitle: "https://shadowlist.app",
        keywords: "shadowlist live app saas",
        run: () => window.open("https://shadowlist.app", "_blank", "noopener,noreferrer"),
      },
      {
        id: "ext-shadowdrive",
        group: "Links",
        title: "ShadowDrive Local Vault",
        subtitle: "https://shadowdrive-vault.vercel.app",
        keywords: "shadowdrive rust tauri vault live",
        run: () => window.open("https://shadowdrive-vault.vercel.app", "_blank", "noopener,noreferrer"),
      },
      {
        id: "ext-github",
        group: "Links",
        title: "GitHub profile",
        subtitle: PROFILE.githubUrl,
        keywords: "github code profile abhijithkm05",
        run: () => window.open(PROFILE.githubUrl, "_blank", "noopener,noreferrer"),
      },
      {
        id: "ext-linkedin",
        group: "Links",
        title: "LinkedIn profile",
        subtitle: PROFILE.linkedinUrl,
        keywords: "linkedin contact profile",
        run: () => window.open(PROFILE.linkedinUrl, "_blank", "noopener,noreferrer"),
      },
      {
        id: "ext-llms",
        group: "Links",
        title: "Open /llms.txt",
        subtitle: "Machine-readable engineering profile",
        keywords: "llms txt crawler summary",
        run: () => window.open("/llms.txt", "_blank", "noopener,noreferrer"),
      },
    ];

    return [...projectItems, ...navItems, ...appearanceItems, ...contactItems, ...extItems];
  }, [onClose, onSelectProject, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      setCopiedEmail(false);
      return;
    }
    setQuery("");
    setActiveIndex(0);
    setCopiedEmail(false);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        chosen.run();
        if (!chosen.keepOpen) onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-overlay px-4 pt-20 backdrop-blur-sm sm:pt-28"
      onClick={onClose}
    >
      <div
        className="stratosphere-panel w-full max-w-xl overflow-hidden rounded-[14px] border border-line-mid bg-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search projects, theme, or hello@abhijithkm.com"
            className="w-full bg-transparent text-sm text-ink placeholder-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-[6px] border border-line p-1 text-ink-secondary hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div data-lenis-prevent className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono text-xs text-ink-muted">
              No matches found
            </p>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIndex;
              const isCopiedRow = item.id === "contact-copy-email" && copiedEmail;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.run();
                    if (!item.keepOpen) onClose();
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors ${
                    active ? "bg-hover text-ink" : "text-ink-secondary hover:bg-elevated"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.id === "appearance-toggle-theme" ? (
                      theme === "dark" ? (
                        <Sun
                          className={`h-4 w-4 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                          strokeWidth={1.5}
                        />
                      ) : (
                        <Moon
                          className={`h-4 w-4 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                          strokeWidth={1.5}
                        />
                      )
                    ) : item.id === "contact-copy-email" ? (
                      isCopiedRow ? (
                        <Check className="h-4 w-4 shrink-0 text-status-ok" strokeWidth={1.5} />
                      ) : (
                        <Copy
                          className={`h-4 w-4 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                          strokeWidth={1.5}
                        />
                      )
                    ) : item.id === "contact-gmail" || item.id === "contact-send-email" ? (
                      <Mail
                        className={`h-4 w-4 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                        strokeWidth={1.5}
                      />
                    ) : item.group === "Links" ? (
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
                    ) : (
                      <Terminal
                        className={`h-4 w-4 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                        strokeWidth={1.5}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {isCopiedRow ? "Copied to clipboard" : item.title}
                      </p>
                      <p className="truncate font-mono text-xs text-ink-muted">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-[11px] ${
                      isCopiedRow ? "text-status-ok" : "text-ink-muted"
                    }`}
                  >
                    {isCopiedRow ? "Copied" : item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface px-4 py-2 font-mono text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <CornerDownLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>Enter to open</span>
          </span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}