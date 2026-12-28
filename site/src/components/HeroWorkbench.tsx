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
    <div className="min-w-0 rounded-[14px] border border-line-mid bg-surface/82 p-4 backdrop-blur-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-center gap-1 rounded-[10px] border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setMode("shadowlist")}
            className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ease-craft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
              mode === "shadowlist"
                ? "bg-hover text-ink"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            ShadowList
          </button>
          <button
            type="button"
            onClick={() => setMode("shadowdrive")}
            className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ease-craft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
              mode === "shadowdrive"
                ? "bg-hover text-ink"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            ShadowDrive V2
          </button>
        </div>

        <a
          href={mode === "shadowlist" ? "https://shadowlist.app" : "https://shadowdrive-vault.vercel.app"}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-secondary transition-colors hover:text-ink"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-status-ok" />
          <span>{mode === "shadowlist" ? "shadowlist.app" : "shadowdrive-vault"}</span>
          <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
        </a>
      </div>

      {mode === "shadowlist" ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-ink">Interactive energy dial</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                Test how Low-Battery Rescue trims a tired afternoon
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRescued((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
                rescued
                  ? "border-accent/50 bg-accent/12 text-accent"
                  : "border-line-mid bg-hover text-ink hover:border-line-strong"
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

          <div className="grid grid-cols-2 gap-1.5 rounded-[10px] border border-line bg-surface p-1 sm:grid-cols-4">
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
                  className={`cursor-pointer rounded-[8px] px-2 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
                    active
                      ? "bg-hover font-medium text-accent"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-line-subtle rounded-[10px] border border-line bg-surface">
            {visibleTasks.map((task) => {
              const done = doneIds.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleDone(task.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-elevated"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                        done
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-line-strong text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={2} />
                    </span>
                    <span
                      className={`truncate text-xs ${
                        done ? "text-ink-muted line-through" : "text-ink"
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular text-ink-muted">
                    <span>#{task.tag}</span>
                    <span>{task.duration}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular text-ink-muted">
            <span>
              Mode: <span className="text-ink-secondary">{energy}</span> · Showing{" "}
              <span className="text-ink">{visibleTasks.length}</span>/{DEMO_TASKS.length}
            </span>
            <span>0ms localStorage · PUT /api/sync</span>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-ink">169-byte two-slot VaultHeader</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                Click any byte range to inspect Rust key wrapping
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular text-ink-secondary">
              <Lock className="h-4 w-4 text-accent" strokeWidth={1.5} />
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
                  className={`cursor-pointer rounded-[8px] border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
                    selected
                      ? "border-accent/60 bg-accent/10"
                      : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <p className="truncate font-mono text-[11px] text-ink">{seg.size}</p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-muted">{seg.label}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-[10px] border border-line bg-surface p-3.5">
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular">
              <span className="text-accent">{segment.label}</span>
              <span className="text-ink-muted">Bytes {segment.bytes}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{segment.detail}</p>
          </div>

          <div className="space-y-2 rounded-[10px] border border-line bg-surface p-3.5">
            <div className="flex items-center justify-between font-mono text-[11px] tabular text-ink-muted">
              <span>10 MiB file striped into 4 MiB AES-256-GCM shards</span>
              <span className="text-ink-secondary">drive.file</span>
            </div>
            <div className="space-y-1.5">
              {SHARD_NODES.map((node) => (
                <div
                  key={node.shard}
                  className="grid grid-cols-[72px_1fr_56px] items-center gap-2 font-mono text-[11px] tabular"
                >
                  <span className="text-ink-secondary">{node.drive}</span>
                  <div className="h-1.5 overflow-hidden rounded-[4px] bg-hover">
                    <div
                      className="h-full rounded-[4px] bg-accent/80"
                      style={{ width: `${node.pct * 2.5}%` }}
                    />
                  </div>
                  <span className="text-right text-ink-muted">{node.size}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular text-ink-muted">
            <span>14,511 LOC Rust · SQLCipher WAL</span>
            <span>Ed25519 offline SD1 license</span>
          </div>
        </div>
      )}
    </div>
  );
}