import { BEYOND_CODE_SLOTS } from "../data/beyondCode";

export default function BeyondCodeSection() {
  return (
    <section id="beyond-code" className="reveal-section border-b border-line py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-[1fr_96px] items-center gap-4 pb-10 sm:grid-cols-[1fr_144px] sm:gap-6 lg:grid-cols-12 lg:gap-10 lg:pb-12">
          <div className="min-w-0 lg:col-span-7">
            <p className="font-mono text-[11px] text-accent sm:text-xs">
              Off the clock
            </p>
            <h2 className="mt-1.5 max-w-xl text-xl font-semibold tracking-[-0.02em] text-ink sm:mt-2 sm:text-3xl lg:text-4xl">
              Beyond code
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-ink-secondary sm:mt-3 sm:text-base">
              Outside software engineering, I spend time on personal 4K video editing, color grading, and 3D motion studies.
            </p>
          </div>

          <div
            data-astro-dock="beyond"
            data-astro-yaw="-0.16"
            className="relative flex h-[126px] items-center justify-end sm:h-[168px] lg:col-span-5 lg:h-[240px]"
          >
            <span
              aria-hidden="true"
              className="select-none font-mono text-5xl font-medium tabular text-ghost sm:text-7xl lg:text-8xl"
            >
              04
            </span>
          </div>
        </div>

        <div
          className={
            BEYOND_CODE_SLOTS.length === 1
              ? "mx-auto max-w-4xl"
              : BEYOND_CODE_SLOTS.length === 2
                ? "grid gap-6 sm:grid-cols-2"
                : BEYOND_CODE_SLOTS.length === 3
                  ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          }
        >
          {BEYOND_CODE_SLOTS.map((slot) => (
            <figure
              key={slot.id}
              className={
                BEYOND_CODE_SLOTS.length === 1
                  ? "min-w-0 overflow-hidden rounded-[16px] border border-line-mid bg-surface/85 shadow-2xl backdrop-blur-md"
                  : "min-w-0 overflow-hidden rounded-[12px] border border-line-mid bg-surface/82 backdrop-blur-md"
              }
            >
              {slot.mediaType === "video" && slot.mediaUrl ? (
                <video
                  src={slot.mediaUrl}
                  poster={slot.posterUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full bg-surface object-cover"
                />
              ) : slot.mediaType === "image" && slot.mediaUrl ? (
                <img
                  src={slot.mediaUrl}
                  alt={slot.title}
                  loading="lazy"
                  className="aspect-video w-full bg-surface object-cover"
                />
              ) : (
                <div className="relative flex aspect-video items-center justify-center bg-surface">
                  <span className="absolute top-2.5 left-2.5 h-2 w-2 border-t border-l border-line-strong" />
                  <span className="absolute top-2.5 right-2.5 h-2 w-2 border-t border-r border-line-strong" />
                  <span className="absolute bottom-2.5 left-2.5 h-2 w-2 border-b border-l border-line-strong" />
                  <span className="absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r border-line-strong" />
                  <span className="font-mono text-xs tabular text-ink-faint">
                    {slot.index} · 16:9
                  </span>
                </div>
              )}

              <figcaption className="flex items-center justify-between gap-2 border-t border-line px-3.5 py-2.5">
                <span className="text-xs font-medium text-ink-body">{slot.title}</span>
                <span className="font-mono text-[11px] text-ink-muted">{slot.medium}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}