import { ArrowUpRight, ChevronRight } from "lucide-react";
import { PROFILE } from "../data/profile";
import HeroWorkbench from "./HeroWorkbench";

export default function Hero() {
  return (
    <section id="top" className="border-b border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_1.08fr] lg:gap-14">
          <div className="min-w-0">
            <p className="reveal-hero font-mono text-xs text-[#A1A1AA]">
              {PROFILE.roleTitle} · {PROFILE.location}
            </p>

            <h1 className="reveal-hero mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#F4F4F5] sm:text-5xl sm:leading-[1.08]">
              {PROFILE.headline}
            </h1>

            <p className="reveal-hero mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA]">
              {PROFILE.subheadline}
            </p>

            <div className="reveal-hero mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#systems"
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F4F4F5] px-4 py-2.5 text-sm font-medium text-[#0B0B0D] transition-opacity ease-craft hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C]"
              >
                <span>Explore systems</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/[0.12] bg-[#121215] px-4 py-2.5 text-sm font-medium text-[#F4F4F5] transition-colors ease-craft hover:border-white/[0.22] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C]"
              >
                <span>GitHub profile</span>
                <ArrowUpRight className="h-4 w-4 text-[#A1A1AA]" strokeWidth={1.5} />
              </a>
            </div>

            <div className="reveal-hero mt-10 grid grid-cols-2 gap-y-4 border-t border-white/[0.08] pt-6 sm:grid-cols-4 sm:divide-x sm:divide-white/[0.08]">
              {PROFILE.quickProof.map((item, idx) => (
                <div
                  key={item.label}
                  className={idx === 0 ? "sm:pr-4" : "sm:px-4"}
                >
                  <p className="text-xs text-[#71717A]">{item.label}</p>
                  <p className="mt-1 font-mono text-sm font-medium tabular text-[#F4F4F5]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="reveal-hero min-w-0">
            <HeroWorkbench />
          </div>
        </div>
      </div>
    </section>
  );
}