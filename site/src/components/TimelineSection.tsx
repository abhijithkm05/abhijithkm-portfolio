import { ArrowUpRight } from "lucide-react";
import { CERTIFICATIONS, TIMELINE } from "../data/timeline";

export default function TimelineSection() {
  return (
    <section id="experience" className="reveal-section border-b border-white/[0.08] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <p className="font-mono text-xs tabular text-[#71717A]">
          Verified background (2015 to 2026)
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] sm:text-3xl">
          Experience and education
        </h2>

        <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {TIMELINE.map((entry) => (
            <div
              key={`${entry.period}-${entry.title}`}
              className="grid min-w-0 gap-4 py-8 md:grid-cols-[210px_1fr] md:gap-8"
            >
              <div>
                <p className="font-mono text-xs tabular text-[#A1A1AA]">{entry.period}</p>
                <p className="mt-1 text-xs text-[#71717A]">{entry.organization}</p>
              </div>

              <div className="min-w-0">
                <h3 className="text-base font-medium text-[#F4F4F5] sm:text-lg">
                  {entry.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                  {entry.summary}
                </p>
                {entry.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {entry.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-3">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#71717A]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-medium text-[#F4F4F5]">
              Verified certifications
            </h3>
            <span className="font-mono text-xs tabular text-[#71717A]">
              {CERTIFICATIONS.length} credentials
            </span>
          </div>

          <div className="mt-5 grid gap-x-10 divide-y divide-white/[0.08] border-y border-white/[0.08] md:grid-cols-2">
            {CERTIFICATIONS.map((cert) => (
              <div
                key={`${cert.date}-${cert.title}`}
                className="flex min-w-0 items-start justify-between gap-4 py-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F4F4F5]">{cert.title}</p>
                  <p className="mt-0.5 text-xs text-[#A1A1AA]">{cert.issuer}</p>
                  {cert.credentialId && (
                    <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                      ID {cert.credentialId}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5 font-mono text-xs tabular">
                  <span className="text-[#71717A]">{cert.date}</span>
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#A1A1AA] transition-colors hover:text-[#E59A3C]"
                    >
                      <span>Verify</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}