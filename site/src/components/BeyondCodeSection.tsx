import { BEYOND_CODE_SLOTS } from "../data/beyondCode";

export default function BeyondCodeSection() {
  return (
    <section id="beyond-code" className="reveal-section border-b border-white/[0.08] bg-[#050608]/50 py-16 backdrop-blur-[2px]">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#71717A]">Off the clock</p>
            <h2 className="mt-1.5 text-xl font-medium tracking-[-0.01em] text-[#F4F4F5]">
              Beyond code
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A1A1AA]">
              Outside software engineering, I spend time on personal 4K video editing, color grading, and 3D motion studies.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BEYOND_CODE_SLOTS.map((slot) => (
            <figure
              key={slot.id}
              className="min-w-0 overflow-hidden rounded-[12px] border border-white/[0.10] bg-[#0D0E12]/82 backdrop-blur-md"
            >
              {slot.mediaType === "video" && slot.mediaUrl ? (
                <video
                  src={slot.mediaUrl}
                  poster={slot.posterUrl}
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full bg-[#0B0B0D] object-cover"
                />
              ) : slot.mediaType === "image" && slot.mediaUrl ? (
                <img
                  src={slot.mediaUrl}
                  alt={slot.title}
                  loading="lazy"
                  className="aspect-video w-full bg-[#0B0B0D] object-cover"
                />
              ) : (
                <div className="relative flex aspect-video items-center justify-center bg-[#0B0B0D]">
                  <span className="absolute top-2.5 left-2.5 h-2 w-2 border-t border-l border-white/[0.16]" />
                  <span className="absolute top-2.5 right-2.5 h-2 w-2 border-t border-r border-white/[0.16]" />
                  <span className="absolute bottom-2.5 left-2.5 h-2 w-2 border-b border-l border-white/[0.16]" />
                  <span className="absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r border-white/[0.16]" />
                  <span className="font-mono text-xs tabular text-[#52525B]">
                    {slot.index} · 16:9
                  </span>
                </div>
              )}

              <figcaption className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-3.5 py-2.5">
                <span className="text-xs font-medium text-[#D4D4D8]">{slot.title}</span>
                <span className="font-mono text-[11px] text-[#71717A]">{slot.medium}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}