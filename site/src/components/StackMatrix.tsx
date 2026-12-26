import { STACK_MATRIX } from "../data/projects";

export default function StackMatrix() {
  return (
    <section id="stack" className="reveal-section border-b border-white/[0.08] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#71717A]">
              Capabilities backed by shipped code
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] sm:text-3xl">
              Engineering stack
            </h2>
          </div>
        </div>

        <div className="mt-10 grid gap-8 border-t border-white/[0.08] pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/[0.08]">
          {STACK_MATRIX.map((group, idx) => (
            <div
              key={group.title}
              className={idx === 0 ? "lg:pr-6" : idx === STACK_MATRIX.length - 1 ? "lg:pl-6" : "lg:px-6"}
            >
              <h3 className="text-sm font-medium text-[#F4F4F5]">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="font-mono text-xs text-[#A1A1AA]"
                  >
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