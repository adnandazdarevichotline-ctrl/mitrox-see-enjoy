import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playError, playGemMatch, playSlotTick, playWinFanfare } from "@/lib/soundFx";

type SymbolId = "seven" | "diamond" | "crown" | "ruby" | "bar" | "bell" | "cherry";

interface SymbolSpec {
  id: SymbolId;
  label: string;
  weight: number;
  payout3: number; // multiplier of bet
  payout4: number;
  payout5: number;
}

const SYMBOLS: SymbolSpec[] = [
  { id: "seven", label: "777", weight: 5, payout3: 15, payout4: 50, payout5: 200 },
  { id: "diamond", label: "Diamond", weight: 7, payout3: 10, payout4: 30, payout5: 100 },
  { id: "crown", label: "Crown", weight: 9, payout3: 6, payout4: 20, payout5: 60 },
  { id: "ruby", label: "Ruby", weight: 12, payout3: 4, payout4: 12, payout5: 35 },
  { id: "bar", label: "Gold Bar", weight: 15, payout3: 3, payout4: 8, payout5: 25 },
  { id: "bell", label: "Bell", weight: 18, payout3: 2, payout4: 6, payout5: 18 },
  { id: "cherry", label: "Cherry", weight: 22, payout3: 1.5, payout4: 4, payout5: 12 },
];

const SYMBOL_MAP: Record<SymbolId, SymbolSpec> = Object.fromEntries(
  SYMBOLS.map((s) => [s.id, s])
) as Record<SymbolId, SymbolSpec>;

const WEIGHTED_POOL: SymbolId[] = SYMBOLS.flatMap((s) => Array(s.weight).fill(s.id) as SymbolId[]);

function randomSymbol(): SymbolId {
  return WEIGHTED_POOL[Math.floor(Math.random() * WEIGHTED_POOL.length)];
}

// 5 reels × 3 rows
type Grid = SymbolId[][];

function randomGrid(): Grid {
  return Array.from({ length: 5 }, () => [randomSymbol(), randomSymbol(), randomSymbol()]);
}

const INITIAL_GRID: Grid = [
  ["crown", "seven", "cherry"],
  ["diamond", "seven", "bell"],
  ["ruby", "diamond", "bar"],
  ["bar", "seven", "crown"],
  ["cherry", "seven", "ruby"],
];

// 5 classic paylines: row index per reel [0..4]
const PAYLINES: Array<{ name: string; rows: [number, number, number, number, number] }> = [
  { name: "Middle", rows: [1, 1, 1, 1, 1] },
  { name: "Top", rows: [0, 0, 0, 0, 0] },
  { name: "Bottom", rows: [2, 2, 2, 2, 2] },
  { name: "Royal V", rows: [0, 1, 2, 1, 0] },
  { name: "Crown Λ", rows: [2, 1, 0, 1, 2] },
];

function evaluateSpin(grid: Grid, bet: number) {
  let totalWin = 0;
  const winningCells = new Set<string>();
  const hits: string[] = [];

  for (const line of PAYLINES) {
    const first = grid[0][line.rows[0]];
    let count = 1;
    for (let reel = 1; reel < 5; reel++) {
      const sym = grid[reel][line.rows[reel]];
      // Diamond acts as Wild? Keep pure matching (plus Diamond bonus) for crisp transparency
      if (sym === first) count++;
      else break;
    }
    if (count >= 3) {
      const spec = SYMBOL_MAP[first];
      const mult = count === 5 ? spec.payout5 : count === 4 ? spec.payout4 : spec.payout3;
      const win = Math.round(bet * mult);
      totalWin += win;
      hits.push(`${line.name}: ${count}× ${spec.label}`);
      for (let r = 0; r < count; r++) {
        winningCells.add(`${r}-${line.rows[r]}`);
      }
    }
  }

  return { totalWin, winningCells, hits };
}

function SlotSymbolIcon({ id }: { id: SymbolId }) {
  switch (id) {
    case "seven":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="777">
          <defs>
            <linearGradient id="s7gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff7c2" />
              <stop offset="50%" stopColor="#ffd147" />
              <stop offset="100%" stopColor="#b8860b" />
            </linearGradient>
          </defs>
          <rect x="6" y="14" width="52" height="36" rx="8" fill="#5e0d1c" stroke="url(#s7gold)" strokeWidth="2.5" />
          <text
            x="32"
            y="41"
            textAnchor="middle"
            fontSize="24"
            fontWeight="900"
            fontFamily="Georgia, serif"
            fill="url(#s7gold)"
          >
            777
          </text>
        </svg>
      );
    case "diamond":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="Diamond">
          <polygon points="18,14 46,14 58,28 32,54 6,28" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="18,14 32,28 46,14" fill="#e0f2fe" />
          <polygon points="6,28 32,28 32,54" fill="#38bdf8" />
          <polygon points="58,28 32,28 32,54" fill="#0284c7" />
          <polygon points="18,14 32,28 6,28" fill="#bae6fd" />
        </svg>
      );
    case "crown":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="Crown">
          <path
            d="M10 46 L14 22 L25 32 L32 16 L39 32 L50 22 L54 46 Z"
            fill="#ffd147"
            stroke="#8a6510"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="10" y="45" width="44" height="6" rx="2" fill="#d4af37" stroke="#8a6510" strokeWidth="1.5" />
          <circle cx="32" cy="14" r="3" fill="#fff3c4" />
          <circle cx="13" cy="20" r="2.5" fill="#fff3c4" />
          <circle cx="51" cy="20" r="2.5" fill="#fff3c4" />
          <circle cx="32" cy="39" r="3" fill="#e11d48" />
        </svg>
      );
    case "ruby":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="Ruby">
          <polygon points="20,12 44,12 54,28 32,54 10,28" fill="#e11d48" stroke="#fecdd3" strokeWidth="2" />
          <polygon points="22,20 42,20 46,28 32,44 18,28" fill="#fb7185" opacity="0.7" />
          <polygon points="20,12 32,28 44,12" fill="#fda4af" opacity="0.5" />
        </svg>
      );
    case "bar":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="Gold Bar">
          <polygon points="10,24 20,16 54,16 44,24" fill="#fff3c4" />
          <rect x="10" y="24" width="34" height="22" rx="3" fill="#d4af37" stroke="#7c5c10" strokeWidth="2" />
          <polygon points="44,24 54,16 54,38 44,46" fill="#9a7212" />
          <text x="27" y="39" textAnchor="middle" fontSize="11" fontWeight="900" fill="#2b1e03">
            BAR
          </text>
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="Bell">
          <path
            d="M32 12 C21 12 16 21 16 34 L12 44 L52 44 L48 34 C48 21 43 12 32 12 Z"
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth="2"
          />
          <circle cx="32" cy="48" r="5" fill="#d97706" />
          <path d="M22 30 C22 22 26 18 30 17" stroke="#fef3c7" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "cherry":
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" aria-label="Cherry">
          <path d="M23 36 C25 22 34 15 44 13" stroke="#86efac" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M41 38 C39 26 39 18 44 13" stroke="#86efac" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="36" cy="14" rx="7" ry="4" transform="rotate(-22 36 14)" fill="#22c55e" />
          <circle cx="22" cy="42" r="10" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx="42" cy="44" r="10" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx="19" cy="39" r="2.6" fill="#fecaca" />
          <circle cx="39" cy="41" r="2.6" fill="#fecaca" />
        </svg>
      );
  }
}

const BET_OPTIONS = [25, 50, 100, 250, 500];

export default function SlotsGame() {
  const { chips, adjust, refill } = useVipChips();
  const [grid, setGrid] = useState<Grid>(INITIAL_GRID);
  const [bet, setBet] = useState(50);
  const [spinningReels, setSpinningReels] = useState<boolean[]>([false, false, false, false, false]);
  const [winningCells, setWinningCells] = useState<Set<string>>(new Set());
  const [lastWin, setLastWin] = useState(0);
  const [headline, setHeadline] = useState("5 Paylines · Free Virtual VIP Chips");
  const [autoSpin, setAutoSpin] = useState(false);

  const timersRef = useRef<number[]>([]);
  const isSpinning = spinningReels.some(Boolean);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const spin = useCallback(() => {
    if (isSpinning) return;
    if (chips < bet) {
      playError();
      setAutoSpin(false);
      toast.error("Not enough free VIP chips — tap Refill +2,500.");
      return;
    }

    adjust(-bet);
    setWinningCells(new Set());
    setLastWin(0);
    setHeadline("Spinning the reels…");
    setSpinningReels([true, true, true, true, true]);

    const finalGrid = randomGrid();
    const locked = [false, false, false, false, false];

    // Fast visual tumble
    const interval = window.setInterval(() => {
      setGrid((prev) =>
        prev.map((col, idx) => (locked[idx] ? finalGrid[idx] : [randomSymbol(), randomSymbol(), randomSymbol()]))
      );
    }, 65);
    timersRef.current.push(interval);

    // Staggered stops left to right
    for (let r = 0; r < 5; r++) {
      const stopAt = 480 + r * 190;
      const t = window.setTimeout(() => {
        locked[r] = true;
        playSlotTick();
        setGrid((prev) => prev.map((col, idx) => (idx === r ? finalGrid[r] : col)));
        setSpinningReels((prev) => prev.map((v, idx) => (idx === r ? false : v)));

        if (r === 4) {
          window.clearInterval(interval);
          const { totalWin, winningCells: cells, hits } = evaluateSpin(finalGrid, bet);
          setWinningCells(cells);
          setLastWin(totalWin);
          if (totalWin > 0) {
            adjust(totalWin);
            if (totalWin >= bet * 15) {
              playWinFanfare();
              toast.success(`ROYAL JACKPOT! +${totalWin.toLocaleString()} VIP Chips`);
            } else {
              playGemMatch(hits.length);
            }
            setHeadline(`WIN +${totalWin.toLocaleString()} · ${hits.slice(0, 2).join(" · ")}`);
          } else {
            setHeadline("No payline hit — spin again.");
          }
        }
      }, stopAt);
      timersRef.current.push(t);
    }
  }, [isSpinning, chips, bet, adjust]);

  // Auto-spin loop
  useEffect(() => {
    if (!autoSpin || isSpinning) return;
    if (chips < bet) {
      setAutoSpin(false);
      return;
    }
    const t = window.setTimeout(() => spin(), 900);
    return () => window.clearTimeout(t);
  }, [autoSpin, isSpinning, chips, bet, spin]);

  return (
    <div className="space-y-4" dir="ltr">
      {/* Top Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Royal 777 Slots · Virtual Chips Only
          </p>
          <p className="mt-0.5 text-xs font-medium text-[#FFF3C4]">{headline}</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="text-right">
            <span className="block text-[9px] uppercase tracking-wider text-[#9FB3C8]">Balance</span>
            <span className="font-mono font-bold text-[#FFD147]">{chips.toLocaleString()}</span>
          </div>
          <div className="h-6 w-px bg-[rgba(255,209,71,0.25)]" />
          <div className="text-right">
            <span className="block text-[9px] uppercase tracking-wider text-[#9FB3C8]">Last Win</span>
            <span className="font-mono font-bold text-emerald-300">+{lastWin.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Slot Cabinet */}
      <div className="mx-auto max-w-2xl rounded-[26px] gold-frame p-[3px] shadow-[0_26px_60px_rgba(0,0,0,0.85)]">
        <div className="rounded-[23px] bg-[linear-gradient(180deg,#122640_0%,#071426_55%,#040c18_100%)] p-3.5 sm:p-5">
          {/* Marquee */}
          <div className="mb-3 flex items-center justify-between border-b border-[#D4AF37]/30 pb-2.5">
            <span className="font-display text-base font-bold tracking-wider gold-gradient-text sm:text-lg">
              ROYAL 777 DIAMOND
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9FB3C8]">
              Max 200× · 5 Lines
            </span>
          </div>

          {/* 5×3 Reel Window */}
          <div className="relative rounded-2xl border-2 border-[#D4AF37]/75 bg-[#030912] p-2 shadow-[inset_0_10px_28px_rgba(0,0,0,0.95)] sm:p-3">
            {/* Subtle center payline guide */}
            <div className="pointer-events-none absolute inset-x-1 top-1/2 h-[2px] -translate-y-1/2 bg-[#FFD147]/20" />

            <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
              {grid.map((col, reelIdx) => (
                <div
                  key={reelIdx}
                  className="flex flex-col gap-1.5 overflow-hidden rounded-xl border border-[#D4AF37]/25 bg-[linear-gradient(180deg,#09172a_0%,#112744_50%,#09172a_100%)] p-1 sm:gap-2 sm:p-1.5"
                >
                  {col.map((sym, rowIdx) => {
                    const isWin = winningCells.has(`${reelIdx}-${rowIdx}`);
                    return (
                      <div
                        key={rowIdx}
                        className={`flex aspect-square items-center justify-center rounded-lg transition-all ${
                          spinningReels[reelIdx]
                            ? "opacity-75 blur-[0.8px] scale-95"
                            : isWin
                              ? "bg-[#FFD147]/25 ring-2 ring-[#FFD147] scale-[1.04] shadow-[0_0_18px_rgba(255,209,71,0.55)]"
                              : "bg-[#05101e]/70"
                        }`}
                      >
                        <SlotSymbolIcon id={sym} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9FB3C8]">Bet</span>
              {BET_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  disabled={isSpinning}
                  onClick={() => setBet(v)}
                  className={`h-8 rounded-full px-2.5 text-[11px] font-bold transition-colors disabled:opacity-50 ${
                    bet === v
                      ? "bg-[#FFD147] text-[#051324]"
                      : "border border-[#D4AF37]/30 bg-[#051324] text-[#C6D5E4] hover:border-[#FFD147]"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {chips < bet ? (
                <button
                  type="button"
                  onClick={() => {
                    refill();
                    toast.success("Added +2,500 free VIP chips!");
                  }}
                  className="inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full border border-emerald-400/60 bg-emerald-950/60 px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-200"
                >
                  +2,500 Free
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => setAutoSpin((a) => !a)}
                className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] ${
                  autoSpin
                    ? "border-amber-300 bg-amber-500/20 text-[#FFD147]"
                    : "border-[#D4AF37]/35 bg-[#051324] text-[#F2E4BE]"
                }`}
              >
                {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                Auto
              </button>

              <button
                type="button"
                disabled={isSpinning}
                onClick={spin}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full gold-frame px-6 text-xs font-black uppercase tracking-[0.2em] text-[#051324] shadow-[0_8px_22px_rgba(255,209,71,0.35)] transition-transform active:scale-95 disabled:opacity-55"
              >
                <Sparkles className="h-4 w-4" />
                Spin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Paytable */}
      <div className="mx-auto max-w-2xl rounded-2xl royal-card p-3.5">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
          Paytable (3 / 4 / 5 of a kind × Bet · For Fun Only)
        </p>
        <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
          {SYMBOLS.map((s) => (
            <div
              key={s.id}
              className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/20 bg-[#051324]/70 px-2 py-1.5"
            >
              <div className="h-7 w-7 shrink-0 [&>svg]:h-full [&>svg]:w-full">
                <SlotSymbolIcon id={s.id} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold text-[#FFF3C4]">{s.label}</p>
                <p className="font-mono text-[10px] text-[#9FB3C8]">
                  {s.payout3}×/{s.payout4}×/{s.payout5}×
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
