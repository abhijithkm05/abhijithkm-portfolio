import { ArrowUpRight, ChevronRight } from "lucide-react";
import { PROFILE } from "../data/profile";
import HeroWorkbench from "./HeroWorkbench";

export default function Hero() {
  return (
    <section id="top" className="border-b border-line pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div className="min-w-0 lg:pt-8">
            <div className="grid grid-cols-[1fr_104px] items-center gap-3 sm:grid-cols-[1fr_144px] sm:gap-5 lg:block">
              <div className="min-w-0">
                <p className="reveal-hero font-mono text-[11px] text-ink-secondary sm:text-xs">
                  {PROFILE.roleTitle} · {PROFILE.location}
                </p>

                <h1 className="reveal-hero mt-3 max-w-xl text-2xl font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:mt-4 sm:text-4xl lg:text-5xl lg:leading-[1.08]">
                  {PROFILE.headline}
                </h1>
              </div>

              <div
                data-astro-dock="hero"
                data-astro-yaw="-0.12"
                className="relative flex h-[126px] w-full items-center justify-center sm:h-[164px] lg:hidden"
              />
            </div>

            <p className="reveal-hero mt-5 max-w-lg text-base leading-relaxed text-ink-secondary">
              {PROFILE.subheadline}
            </p>

            <div className="reveal-hero mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#systems"
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-btn-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-opacity ease-craft hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              >
                <span>Explore systems</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-line-mid bg-surface/80 px-4 py-2.5 text-sm font-medium text-ink backdrop-blur-md transition-colors ease-craft hover:border-line-strong active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              >
                <span>GitHub profile</span>
                <ArrowUpRight className="h-4 w-4 text-ink-secondary" strokeWidth={1.5} />
              </a>
            </div>

            <div className="reveal-hero mt-10 grid grid-cols-2 gap-y-4 border-t border-line pt-6 sm:grid-cols-4 sm:divide-x sm:divide-line">
              {PROFILE.quickProof.map((item, idx) => (
                <div
                  key={item.label}
                  className={idx === 0 ? "sm:pr-4" : "sm:px-4"}
                >
                  <p className="text-xs text-ink-muted">{item.label}</p>
                  <p className="mt-1 font-mono text-sm font-medium tabular text-ink">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            {/* Dedicated open orbital stage for the waving chibi astronaut (zero text overlap) */}
            <div
              data-astro-dock="hero"
              data-astro-yaw="-0.12"
              data-astro-wave="true"
              className="relative hidden h-[240px] w-full items-end justify-end lg:flex"
            >
              <span className="font-mono text-[11px] tabular text-ink-faint">
                Scroll to follow orbit
              </span>
            </div>

            <div data-parallax="hero" className="reveal-hero min-w-0">
              <HeroWorkbench />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}