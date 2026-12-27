import { ChevronRight } from "lucide-react";
import type { ProjectEntry } from "../data/projects";

interface ProjectManifestTableProps {
  projects: ProjectEntry[];
  startIndex: number;
  onSelect: (project: ProjectEntry) => void;
}

export default function ProjectManifestTable({
  projects,
  startIndex,
  onSelect,
}: ProjectManifestTableProps) {
  return (
    <div className="border-t border-white/[0.08] pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
        <h3 className="text-base font-medium text-[#F4F4F5]">
          Additional production pipelines
        </h3>
        <span className="font-mono text-xs tabular text-[#71717A]">
          Select any row for architecture and ADRs
        </span>
      </div>

      <div className="hidden grid-cols-[52px_1.5fr_1fr_170px_112px] items-center gap-4 border-y border-white/[0.08] py-2.5 font-mono text-xs text-[#71717A] md:grid">
        <span>No.</span>
        <span>System</span>
        <span>Core stack</span>
        <span className="text-right">Verified proof</span>
        <span className="text-right">Detail</span>
      </div>

      <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
        {projects.map((project, idx) => {
          const num = String(startIndex + idx).padStart(2, "0");
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelect(project)}
              className="group grid w-full cursor-pointer grid-cols-1 gap-2 py-5 text-left transition-colors ease-craft hover:bg-[#121216]/80 focus-visible:bg-[#121216]/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] md:grid-cols-[52px_1.5fr_1fr_170px_112px] md:items-center md:gap-4 md:px-2"
            >
              <span className="font-mono text-xs tabular text-[#71717A] group-hover:text-[#E59A3C]">
                {num}
              </span>

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#F4F4F5]">{project.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  {project.tagline}
                </p>
              </div>

              <p className="font-mono text-xs text-[#71717A]">
                {project.stack.slice(0, 4).join(" · ")}
              </p>

              <p className="font-mono text-xs tabular text-[#D4D4D8] md:text-right">
                {project.metrics[0]}
              </p>

              <span className="inline-flex items-center gap-1 font-mono text-xs text-[#A1A1AA] transition-colors group-hover:text-[#F4F4F5] md:justify-end">
                <span>Case study</span>
                <ChevronRight className="h-4 w-4 text-[#71717A] group-hover:text-[#E59A3C]" strokeWidth={1.5} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}