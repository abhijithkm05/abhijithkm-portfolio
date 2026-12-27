import { useState } from "react";
import { ArrowUpRight, Check, Lock, RotateCcw } from "lucide-react";

type WorkbenchMode = "shadowlist" | "shadowdrive";
type EnergyState = "Energized" | "Steady" | "Tired" | "Scattered";

interface DemoTask {
  id: string;
  title: string;
  tag: string;
  duration: string;
  essential: boolean;
}

const DEMO_TASKS: DemoTask[] = [
  { id: "t1", title: "Verify Neon migration checksum", tag: "backend", duration: "25m", essential: true },
  { id: "t2", title: "Ship VAPID push action test", tag: "pwa", duration: "20m", essential: true },
  { id: "t3", title: "Audit SEO sitemap diff", tag: "web", duration: "30m", essential: false },
  { id: "t4", title: "Clean up draft notes", tag: "ops", duration: "15m", essential: false },
];

const HEADER_SEGMENTS = [
  {
    id: "magic",
    label: "Magic + ver",
    bytes: "0..16",
    size: "17 B",
    flex: 17,
    detail: "Versioned binary framing (HEADER_VERSION = 1) with strict format validation before key derivation",
  },
  {
    id: "slot1",
    label: "Slot 0x01 (Argon2id)",
    bytes: "17..76",
    size: "60 B",
    flex: 60,
    detail: "Bounded Argon2id (64 MiB to 1 GiB) wraps the 256-bit Vault Master Key so passphrase changes finish in under 1 second",
  },
  {
    id: "slot2",
    label: "Slot 0x02 (Recovery)",
    bytes: "77..136",
    size: "60 B",
    flex: 60,
    detail: "Independent Crockford Base32 recovery key slot restores access without re-uploading encrypted cloud shards",
  },
  {
    id: "auth",
    label: "Salt + tag",
    bytes: "137..168",
    size: "32 B",
    flex: 32,
    detail: "Raw binary salt and AEAD authentication tag paired with OneNonceSequence for 4 MiB AES-256-GCM .shad shards",
  },
];

const SHARD_NODES = [
  { drive: "Drive 01", shard: "0x01.shad", size: "4.0 MiB", pct: 34 },
  { drive: "Drive 02", shard: "0x02.shad", size: "4.0 MiB", pct: 34 },
  { drive: "Drive 03", shard: "0x03.shad", size: "2.0 MiB", pct: 20 },
];

export default function HeroWorkbench() {
  const [mode, setMode] = useState<WorkbenchMode>("shadowlist");
  const [energy, setEnergy] = useState<EnergyState>("Tired");
  const [rescued, setRescued] = useState(false);
  const [doneIds, setDoneIds] = useState<string[]>(["t1"]);
  const [activeSegment, setActiveSegment] = useState(1);

  const visibleTasks = rescued ? DEMO_TASKS.filter((t) => t.essential) : DEMO_TASKS;
  const shelteredCount = rescued ? DEMO_TASKS.filter((t) => !t.essential).length : 0;
  const segment = HEADER_SEGMENTS[activeSegment];

  const toggleDone = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="min-w-0 rounded-[14px] border border-white/[0.10] bg-[#0D0E12]/82 p-4 backdrop-blur-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="flex items-center gap-1 rounded-[10px] border border-white/[0.08] bg-[#0B0B0D] p-1">
          <button
            type="button"
            onClick={() => setMode("shadowlist")}
            className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ease-craft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
              mode === "shadowlist"
                ? "bg-[#18181C] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            }`}
          >
            ShadowList
          </button>
          <button
            type="button"
            onClick={() => setMode("shadowdrive")}
            className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ease-craft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
              mode === "shadowdrive"
                ? "bg-[#18181C] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            }`}
          >
            ShadowDrive V2
          </button>
        </div>

        <a
          href={mode === "shadowlist" ? "https://shadowlist.app" : "https://shadowdrive-vault.vercel.app"}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          <span>{mode === "shadowlist" ? "shadowlist.app" : "shadowdrive-vault"}</span>
          <ArrowUpRight className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
        </a>
      </div>

      {mode === "shadowlist" ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#F4F4F5]">Interactive energy dial</p>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Test how Low-Battery Rescue trims a tired afternoon
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRescued((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
                rescued
                  ? "border-[#E59A3C]/50 bg-[#E59A3C]/12 text-[#E59A3C]"
                  : "border-white/[0.12] bg-[#18181C] text-[#F4F4F5] hover:border-white/[0.2]"
              }`}
            >
              {rescued ? (
                <>
                  <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                  <span>Restore backlog ({shelteredCount})</span>
                </>
              ) : (
                <span>Low-Battery Rescue</span>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-[10px] border border-white/[0.08] bg-[#0B0B0D] p-1 sm:grid-cols-4">
            {(["Energized", "Steady", "Tired", "Scattered"] as EnergyState[]).map((level) => {
              const active = energy === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setEnergy(level);
                    setRescued(level === "Tired" || level === "Scattered");
                  }}
                  className={`cursor-pointer rounded-[8px] px-2 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
                    active
                      ? "bg-[#18181C] font-medium text-[#E59A3C]"
                      : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-white/[0.06] rounded-[10px] border border-white/[0.08] bg-[#0B0B0D]">
            {visibleTasks.map((task) => {
              const done = doneIds.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleDone(task.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[#121215]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                        done
                          ? "border-[#E59A3C] bg-[#E59A3C]/15 text-[#E59A3C]"
                          : "border-white/[0.16] text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={2} />
                    </span>
                    <span
                      className={`truncate text-xs ${
                        done ? "text-[#71717A] line-through" : "text-[#F4F4F5]"
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular text-[#71717A]">
                    <span>#{task.tag}</span>
                    <span>{task.duration}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular text-[#71717A]">
            <span>
              Mode: <span className="text-[#A1A1AA]">{energy}</span> · Showing{" "}
              <span className="text-[#F4F4F5]">{visibleTasks.length}</span>/{DEMO_TASKS.length}
            </span>
            <span>0ms localStorage · PUT /api/sync</span>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#F4F4F5]">169-byte two-slot VaultHeader</p>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Click any byte range to inspect Rust key wrapping
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular text-[#A1A1AA]">
              <Lock className="h-4 w-4 text-[#E59A3C]" strokeWidth={1.5} />
              <span>169 B</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:flex">
            {HEADER_SEGMENTS.map((seg, idx) => {
              const selected = idx === activeSegment;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setActiveSegment(idx)}
                  style={{ flexGrow: seg.flex }}
                  className={`cursor-pointer rounded-[8px] border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E59A3C] ${
                    selected
                      ? "border-[#E59A3C]/60 bg-[#E59A3C]/10"
                      : "border-white/[0.08] bg-[#0B0B0D] hover:border-white/[0.16]"
                  }`}
                >
                  <p className="truncate font-mono text-[11px] text-[#F4F4F5]">{seg.size}</p>
                  <p className="mt-0.5 truncate text-[11px] text-[#71717A]">{seg.label}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B0D] p-3.5">
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular">
              <span className="text-[#E59A3C]">{segment.label}</span>
              <span className="text-[#71717A]">Bytes {segment.bytes}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{segment.detail}</p>
          </div>

          <div className="space-y-2 rounded-[10px] border border-white/[0.08] bg-[#0B0B0D] p-3.5">
            <div className="flex items-center justify-between font-mono text-[11px] tabular text-[#71717A]">
              <span>10 MiB file striped into 4 MiB AES-256-GCM shards</span>
              <span className="text-[#A1A1AA]">drive.file</span>
            </div>
            <div className="space-y-1.5">
              {SHARD_NODES.map((node) => (
                <div
                  key={node.shard}
                  className="grid grid-cols-[72px_1fr_56px] items-center gap-2 font-mono text-[11px] tabular"
                >
                  <span className="text-[#A1A1AA]">{node.drive}</span>
                  <div className="h-1.5 overflow-hidden rounded-[4px] bg-[#18181C]">
                    <div
                      className="h-full rounded-[4px] bg-[#E59A3C]/80"
                      style={{ width: `${node.pct * 2.5}%` }}
                    />
                  </div>
                  <span className="text-right text-[#71717A]">{node.size}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular text-[#71717A]">
            <span>14,511 LOC Rust · SQLCipher WAL</span>
            <span>Ed25519 offline SD1 license</span>
          </div>
        </div>
      )}
    </div>
  );
}