import { STACK_MATRIX } from "../data/projects";

export default function StackMatrix() {
  return (
    <section id="stack" className="reveal-section border-b border-line py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-[1fr_96px] items-center gap-4 pb-10 sm:grid-cols-[1fr_144px] sm:gap-6 lg:grid-cols-12 lg:gap-10 lg:pb-12">
          <div className="min-w-0 lg:col-span-7">
            <p className="font-mono text-[11px] text-accent sm:text-xs">
              Capabilities backed by shipped code
            </p>
            <h2 className="mt-1.5 max-w-xl text-xl font-semibold tracking-[-0.02em] text-ink sm:mt-2 sm:text-3xl lg:text-4xl">
              Engineering stack
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-ink-secondary sm:mt-3 sm:text-base">
              Every language, framework, and runtime below is actively shipped in production repositories across web, Windows desktop, and CI pipelines.
            </p>
          </div>

          <div
            data-astro-dock="stack"
            data-astro-yaw="-0.16"
            className="relative flex h-[126px] items-center justify-end sm:h-[168px] lg:col-span-5 lg:h-[240px]"
          >
            <span
              aria-hidden="true"
              className="select-none font-mono text-5xl font-medium tabular text-ghost sm:text-7xl lg:text-8xl"
            >
              02
            </span>
          </div>
        </div>

        <div className="grid gap-8 rounded-[16px] border border-line stratosphere-panel bg-panel/85 p-6 backdrop-blur-md sm:grid-cols-2 sm:p-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-line">
          {STACK_MATRIX.map((group, idx) => (
            <div
              key={group.title}
              className={idx === 0 ? "lg:pr-6" : idx === STACK_MATRIX.length - 1 ? "lg:pl-6" : "lg:px-6"}
            >
              <h3 className="text-sm font-medium text-ink">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.items.map((item) => (
                  <li key={item} className="font-mono text-xs text-ink-secondary">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}