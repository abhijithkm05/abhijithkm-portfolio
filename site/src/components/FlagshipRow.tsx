import { useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { ProjectEntry } from "../data/projects";

interface FlagshipRowProps {
  index: string;
  project: ProjectEntry;
  onSelect: (project: ProjectEntry) => void;
}

export default function FlagshipRow({
  index,
  project,
  onSelect,
}: FlagshipRowProps) {
  const [activeStage, setActiveStage] = useState(0);
  const currentStep = project.cardPipeline[activeStage] || project.cardPipeline[0];

  return (
    <article className="grid min-w-0 gap-8 border-t border-white/[0.08] py-10 lg:grid-cols-12 lg:gap-10">
      <div className="flex min-w-0 flex-col justify-between lg:col-span-5">
        <div>
          <div className="flex items-center gap-3 font-mono text-xs tabular text-[#71717A]">
            <span className="text-[#E59A3C]">{index}</span>
            <span>{project.category}</span>
          </div>

          <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5]">
            {project.name}
          </h3>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">{project.tagline}</p>

          <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
            {project.summary}
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.08] pt-4 font-mono text-xs tabular text-[#A1A1AA]">
            {project.metrics.slice(0, 3).map((metric) => (
              <span key={metric}>{metric}</span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#F4F4F5] px-4 py-2 text-xs font-medium text-[#0B0B0D] transition-opacity ease-craft hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C]"
          >
            <span>Read case study</span>
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:text-[#E59A3C]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
              <span>Live site</span>
              <ArrowUpRight className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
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
      </div>

      <div data-parallax="panel" className="min-w-0 lg:col-span-7">
        <div className="rounded-[14px] border border-white/[0.10] bg-[#0D0E12]/82 p-5 backdrop-blur-md">
          {project.demoVideoUrl ? (
            <video
              src={project.demoVideoUrl}
              poster={project.demoPosterUrl || undefined}
              controls
              muted
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded-[10px] border border-white/[0.08] bg-[#0B0B0D] object-cover"
            />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3 font-mono text-xs tabular">
                <span className="text-[#A1A1AA]">Runtime pipeline</span>
                <span className="text-[#71717A]">{project.buildTag}</span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {project.cardPipeline.map((step, idx) => {
                  const selected = idx === activeStage;
                  return (
                    <button
                      key={step.stage}
                      type="button"
                      onClick={() => setActiveStage(idx)}
                      className={`cursor-pointer rounded-[10px] border p-3 text-left transition-colors ease-craft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
                        selected
                          ? "border-[#E59A3C]/50 bg-[#18181C]"
                          : "border-white/[0.08] bg-[#0B0B0D] hover:border-white/[0.16]"
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] tabular ${
                          selected ? "text-[#E59A3C]" : "text-[#71717A]"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <p className="mt-1 text-xs font-medium text-[#F4F4F5]">{step.stage}</p>
                    </button>
                  );
                })}
              </div>

              {currentStep && (
                <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B0D] p-4">
                  <p className="font-mono text-xs leading-relaxed text-[#D4D4D8]">
                    <span className="mr-2 text-[#E59A3C]">{currentStep.stage}:</span>
                    {currentStep.detail}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-x-3 gap-y-1.5 border-t border-white/[0.08] pt-3 font-mono text-[11px] text-[#71717A]">
                {project.stack.slice(0, 7).map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}