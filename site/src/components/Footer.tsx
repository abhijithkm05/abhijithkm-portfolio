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
    <footer className="py-12">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="text-sm font-medium text-[#F4F4F5]">{PROFILE.name}</p>
          <p className="mt-1 text-xs text-[#A1A1AA]">{PROFILE.availability}</p>
          <p className="mt-1.5 font-mono text-xs text-[#71717A]">
            {PROFILE.location} · abhijithkm.com
          </p>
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
    </footer>
  );
}