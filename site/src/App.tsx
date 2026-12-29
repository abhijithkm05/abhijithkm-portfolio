import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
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

const SpaceScene = lazy(() => import("./components/SpaceScene"));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectEntry | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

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

    let lenis: Lenis | null = null;
    let rafTick: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      rafTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafTick);
      gsap.ticker.lagSmoothing(0);
    }

    if (prefersReduced || !rootRef.current) {
      return () => {
        if (rafTick) gsap.ticker.remove(rafTick);
        lenis?.destroy();
        lenisRef.current = null;
      };
    }

    const ctx = gsap.context(() => {
      gsap.from(".reveal-hero", {
        y: 12,
        opacity: 0,
        duration: 0.46,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 16,
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 90%",
            once: true,
          },
        });
      });

      const parallaxShift = window.innerWidth < 768 ? 10 : 18;
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: parallaxShift },
          {
            y: -parallaxShift,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });
    }, rootRef);

    return () => {
      ctx.revert();
      if (rafTick) gsap.ticker.remove(rafTick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedProject || paletteOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedProject, paletteOpen]);

  return (
    <div ref={rootRef} className="relative min-h-screen overflow-x-clip text-ink">
      <Suspense fallback={null}>
        <SpaceScene />
      </Suspense>

      <div className="relative z-10">
        <Navbar onOpenCommandPalette={() => setPaletteOpen(true)} />
        <main>
          <Hero />

          <section id="systems" className="reveal-section border-b border-line py-16 sm:py-24">
            <div className="mx-auto max-w-6xl px-6 sm:px-8">
              {/* 01 Alternating Open Stage (Left = Open Astronaut Dock, Right = Wrapped Copy) */}
              <div className="grid grid-cols-[96px_1fr] items-center gap-4 pb-10 sm:grid-cols-[144px_1fr] sm:gap-6 lg:grid-cols-12 lg:gap-10 lg:pb-12">
                <div
                  data-astro-dock="systems"
                  data-astro-yaw="0.16"
                  className="relative flex h-[126px] items-center justify-start sm:h-[168px] lg:col-span-5 lg:h-[240px]"
                >
                  <span
                    aria-hidden="true"
                    className="select-none font-mono text-5xl font-medium tabular text-ghost sm:text-7xl lg:text-8xl"
                  >
                    01
                  </span>
                </div>

                <div className="min-w-0 lg:col-span-7">
                  <p className="font-mono text-[11px] text-accent sm:text-xs">
                    Selected production builds
                  </p>
                  <h2 className="mt-1.5 max-w-xl text-xl font-semibold tracking-[-0.02em] text-ink sm:mt-2 sm:text-3xl lg:text-4xl">
                    Shipped software and AI systems
                  </h2>
                  <p className="mt-2 max-w-lg text-xs leading-relaxed text-ink-secondary sm:mt-3 sm:text-base">
                    Flagship full-stack and local-first desktop cryptography builds, followed by deterministic media and serverless automation pipelines.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] border border-line stratosphere-panel bg-panel/85 px-5 backdrop-blur-md sm:px-8">
                {flagshipProjects.map((project, idx) => (
                  <FlagshipRow
                    key={project.id}
                    index={String(idx + 1).padStart(2, "0")}
                    project={project}
                    onSelect={setSelectedProject}
                  />
                ))}

                <div className="pb-6">
                  <ProjectManifestTable
                    projects={manifestProjects}
                    startIndex={flagshipProjects.length + 1}
                    onSelect={setSelectedProject}
                  />
                </div>
              </div>
            </div>
          </section>

          <StackMatrix />
          <TimelineSection />
          <BeyondCodeSection />
        </main>
        <Footer />
      </div>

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