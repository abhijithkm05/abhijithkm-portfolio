import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, type ProjectEntry } from "./data/projects";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FlagshipRow from "./components/FlagshipRow";
import ProjectManifestTable from "./components/ProjectManifestTable";
import CaseStudyModal from "./components/CaseStudyModal";
import CommandPalette from "./components/CommandPalette";
import StackMatrix from "./components/StackMatrix";
import TimelineSection from "./components/TimelineSection";
import BeyondCodeSection from "./components/BeyondCodeSection";
import Footer from "./components/Footer";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectEntry | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const flagshipProjects = PROJECTS.slice(0, 2);
  const manifestProjects = PROJECTS.slice(2);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".reveal-hero", {
        y: 10,
        opacity: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 12,
          opacity: 0,
          duration: 0.4,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 90%",
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen overflow-x-clip bg-[#0B0B0D] text-[#F4F4F5]">
      <Navbar onOpenCommandPalette={() => setPaletteOpen(true)} />
      <main>
        <Hero />

        <section id="systems" className="reveal-section border-b border-white/[0.08] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
              <div>
                <p className="font-mono text-xs text-[#71717A]">
                  Selected production builds
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] sm:text-3xl">
                  Shipped software and AI systems
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#A1A1AA]">
                Flagship full-stack and desktop cryptography builds, followed by automated media and serverless pipelines
              </p>
            </div>

            <div>
              {flagshipProjects.map((project, idx) => (
                <FlagshipRow
                  key={project.id}
                  index={String(idx + 1).padStart(2, "0")}
                  project={project}
                  onSelect={setSelectedProject}
                />
              ))}
            </div>

            <ProjectManifestTable
              projects={manifestProjects}
              startIndex={flagshipProjects.length + 1}
              onSelect={setSelectedProject}
            />
          </div>
        </section>

        <StackMatrix />
        <TimelineSection />
        <BeyondCodeSection />
      </main>
      <Footer />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectProject={(project) => setSelectedProject(project)}
      />
    </div>
  );
}