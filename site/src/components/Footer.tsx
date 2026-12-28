import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { PROFILE } from "../data/profile";

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!PROFILE.publicEmail) return;
    try {
      await navigator.clipboard.writeText(PROFILE.publicEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="pt-16 pb-12 sm:pt-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        {/* 04 Centered Finale Stage (modeled on bee landing finale) */}
        <div className="flex flex-col items-center text-center">
          <p className="font-mono text-xs text-[#E59A3C]">Ready to build</p>
          <h2 className="mt-2 max-w-lg text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] sm:text-4xl">
            Let&apos;s build something dependable
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            {PROFILE.availability}
          </p>

          <div
            data-astro-dock="footer"
            data-astro-yaw="0"
            data-astro-wave="true"
            className="mt-4 h-[210px] w-full max-w-sm sm:h-[230px]"
          />
        </div>

        <div className="mt-6 flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <a
              href="#top"
              aria-label="Back to top"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E59A3C]/25 bg-[#0B0B0D] p-1.5 transition-colors hover:border-[#E59A3C]/50"
            >
              <img
                src="/logo.svg"
                alt=""
                width={20}
                height={20}
                className="h-full w-full object-contain"
              />
            </a>
            <div>
              <p className="text-sm font-medium text-[#F4F4F5]">{PROFILE.name}</p>
              <p className="mt-0.5 font-mono text-xs text-[#71717A]">
                {PROFILE.location} {"\u00B7"} abhijithkm.com
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-[#A1A1AA]">
            {PROFILE.publicEmail && (
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#F4F4F5] transition-colors hover:text-[#E59A3C]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#22C55E]" strokeWidth={1.5} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
                    <span>{PROFILE.publicEmail}</span>
                  </>
                )}
              </button>
            )}

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#F4F4F5]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#F4F4F5]"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
            </a>

            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-[#71717A] transition-colors hover:text-[#F4F4F5]"
            >
              <span>/llms.txt</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}