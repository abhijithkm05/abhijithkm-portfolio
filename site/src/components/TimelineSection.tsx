import { ArrowUpRight } from "lucide-react";
import { CERTIFICATIONS, TIMELINE } from "../data/timeline";

export default function TimelineSection() {
  return (
    <section id="experience" className="reveal-section border-b border-line py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-[96px_1fr] items-center gap-4 pb-10 sm:grid-cols-[144px_1fr] sm:gap-6 lg:grid-cols-12 lg:gap-10 lg:pb-12">
          <div
            data-astro-dock="experience"
            data-astro-yaw="0.16"
            className="relative flex h-[126px] items-center justify-start sm:h-[168px] lg:col-span-5 lg:h-[240px]"
          >
            <span
              aria-hidden="true"
              className="select-none font-mono text-5xl font-medium tabular text-ghost sm:text-7xl lg:text-8xl"
            >
              03
            </span>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <p className="font-mono text-[11px] tabular text-accent sm:text-xs">
              Verified background (2015 to 2026)
            </p>
            <h2 className="mt-1.5 max-w-xl text-xl font-semibold tracking-[-0.02em] text-ink sm:mt-2 sm:text-3xl lg:text-4xl">
              Experience and education
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-ink-secondary sm:mt-3 sm:text-base">
              Enterprise Systems Engineer foundation at Infosys Limited, B.E. in Electronics and Instrumentation from SIT Tumakuru, and verified technical credentials.
            </p>
          </div>
        </div>

        <div className="rounded-[16px] border border-line stratosphere-panel bg-panel/85 px-5 backdrop-blur-md sm:px-8">
          <div className="divide-y divide-line">
            {TIMELINE.map((entry) => (
              <div
                key={`${entry.period}-${entry.title}`}
                className="grid min-w-0 gap-4 py-8 md:grid-cols-[210px_1fr] md:gap-8"
              >
                <div>
                  <p className="font-mono text-xs tabular text-ink-secondary">{entry.period}</p>
                  <p className="mt-1 text-xs text-ink-muted">{entry.organization}</p>
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-medium text-ink sm:text-lg">
                    {entry.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-body">
                    {entry.summary}
                  </p>
                  {entry.bullets.length > 0 && (
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-secondary">
                      {entry.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-muted" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-line py-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-medium text-ink">
                Verified certifications
              </h3>
              <span className="font-mono text-xs tabular text-ink-muted">
                {CERTIFICATIONS.length} credentials
              </span>
            </div>

            <div className="mt-5 grid gap-x-10 divide-y divide-line border-t border-line md:grid-cols-2">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={`${cert.date}-${cert.title}`}
                  className="flex min-w-0 items-start justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{cert.title}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{cert.issuer}</p>
                    {cert.credentialId && (
                      <p className="mt-1 font-mono text-[11px] text-ink-muted">
                        ID {cert.credentialId}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5 font-mono text-xs tabular">
                    <span className="text-ink-muted">{cert.date}</span>
                    {cert.verifyUrl && (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-ink-secondary transition-colors hover:text-accent"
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
      </div>
    </section>
  );
}