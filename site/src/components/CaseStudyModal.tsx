import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import type { ProjectEntry } from "../data/projects";

type ModalTab = "overview" | "architecture" | "tradeoffs";

interface CaseStudyModalProps {
  project: ProjectEntry | null;
  onClose: () => void;
}

export default function CaseStudyModal({
  project,
  onClose,
}: CaseStudyModalProps) {
  const [tab, setTab] = useState<ModalTab>("overview");
  const [copiedArch, setCopiedArch] = useState(false);

  useEffect(() => {
    if (!project) return;
    setTab("overview");
    setCopiedArch(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const handleCopyArch = async () => {
    try {
      await navigator.clipboard.writeText(project.architectureAscii);
      setCopiedArch(true);
      window.setTimeout(() => setCopiedArch(false), 1800);
    } catch {
      setCopiedArch(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} case study`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        data-lenis-prevent className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[16px] border border-white/[0.12] bg-[#0F0F12] p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="min-w-0">
            <p className="font-mono text-xs text-[#71717A]">
              {project.category} · {project.buildTag}
            </p>
            <h2 className="mt-1.5 break-words text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] sm:text-3xl">
              {project.name}
            </h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">{project.tagline}</p>

            {(project.liveUrl || project.secondaryLiveUrl) && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F4F4F5] px-3.5 py-2 text-xs font-medium text-[#0B0B0D] transition-opacity hover:opacity-90"
                  >
                    <span>Open live product</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                )}
                {project.secondaryLiveUrl && (
                  <a
                    href={project.secondaryLiveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
                  >
                    <span>{project.secondaryLiveLabel || "Secondary live"}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
                  </a>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="shrink-0 cursor-pointer rounded-[8px] border border-white/[0.08] bg-[#18181C] p-2 text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#F4F4F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-b border-white/[0.08] pb-4">
          {(
            [
              ["overview", "Overview and proof"],
              ["architecture", "System architecture"],
              ["tradeoffs", `ADR trade-offs (${project.tradeoffs.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`cursor-pointer rounded-[8px] border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
                tab === key
                  ? "border-[#E59A3C]/50 bg-[#E59A3C]/10 text-[#F4F4F5]"
                  : "border-white/[0.08] bg-[#121215] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-6">
          {tab === "overview" && (
            <>
              {project.demoVideoUrl && (
                <div className="rounded-[12px] border border-white/[0.08] bg-[#0B0B0D] p-4">
                  <p className="font-mono text-xs text-[#A1A1AA]">
                    Product walkthrough
                  </p>
                  <video
                    src={project.demoVideoUrl}
                    poster={project.demoPosterUrl || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="mt-3 aspect-video w-full rounded-[8px] border border-white/[0.08]"
                  />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 rounded-[12px] border border-white/[0.08] bg-[#121215] p-5">
                  <h3 className="text-xs font-medium text-[#A1A1AA]">Problem</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                    {project.problem}
                  </p>
                </div>
                <div className="min-w-0 rounded-[12px] border border-white/[0.08] bg-[#121215] p-5">
                  <h3 className="text-xs font-medium text-[#A1A1AA]">
                    Engineered solution
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                    {project.solution}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#A1A1AA]">
                  Production proof and highlights
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {project.highlights.map((hl) => (
                    <li key={hl} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E59A3C]" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {tab === "architecture" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-medium text-[#A1A1AA]">
                  Runtime topology
                </h3>
                <button
                  type="button"
                  onClick={handleCopyArch}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-[#121215] px-2.5 py-1.5 font-mono text-xs text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#F4F4F5]"
                >
                  {copiedArch ? (
                    <>
                      <Check className="h-4 w-4 text-[#22C55E]" strokeWidth={1.5} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
                      <span>Copy diagram</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-[12px] border border-white/[0.08] bg-[#0B0B0D] p-4 font-mono text-xs leading-relaxed text-[#D4D4D8]">
                {project.architectureAscii}
              </pre>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {project.cardPipeline.map((step, idx) => (
                  <div
                    key={step.stage}
                    className="min-w-0 rounded-[10px] border border-white/[0.08] bg-[#121215] p-4"
                  >
                    <p className="font-mono text-xs tabular text-[#E59A3C]">
                      0{idx + 1} · {step.stage}
                    </p>
                    <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#D4D4D8]">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "tradeoffs" && (
            <div className="divide-y divide-white/[0.08] rounded-[12px] border border-white/[0.08] bg-[#121215]">
              {project.tradeoffs.map((item) => (
                <div key={item.decision} className="p-5">
                  <p className="text-sm font-medium text-[#F4F4F5]">{item.decision}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                    <span className="font-mono text-xs text-[#E59A3C]">Why: </span>
                    {item.why}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                    <span className="font-mono text-xs text-[#71717A]">Trade-off: </span>
                    {item.tradeoff}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-white/[0.08] pt-5">
            <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs tabular text-[#F4F4F5]">
              {project.metrics.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-[#71717A]">
              {project.stack.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}