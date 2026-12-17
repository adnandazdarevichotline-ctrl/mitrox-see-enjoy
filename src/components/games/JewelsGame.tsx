import { useCallback, useEffect, useState } from "react";
import { Bomb, Flame, Lightbulb, RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playError, playGemMatch, playWinFanfare } from "@/lib/soundFx";

const SIZE = 8;
type GemKind = 0 | 1 | 2 | 3 | 4 | 5;
type PowerUp = "none" | "rocket-h" | "rocket-v" | "bomb";

interface Cell {
  id: number;
  kind: GemKind;
  power: PowerUp;
}

const GEM_STYLES: Array<{ name: string; fill: string; stroke: string; shape: "diamond" | "hex" | "oct" | "drop" | "square" | "crown" }> = [
  { name: "Ruby", fill: "#dc2626", stroke: "#fca5a5", shape: "diamond" },
  { name: "Sapphire", fill: "#2563eb", stroke: "#93c5fd", shape: "hex" },
  { name: "Emerald", fill: "#059669", stroke: "#6ee7b7", shape: "oct" },
  { name: "Amethyst", fill: "#9333ea", stroke: "#d8b4fe", shape: "drop" },
  { name: "Topaz", fill: "#d97706", stroke: "#fde68a", shape: "square" },
  { name: "Crown", fill: "#eab308", stroke: "#fef9c3", shape: "crown" },
];

let nextCellId = 1;
function randomGem(kind?: GemKind, power: PowerUp = "none"): Cell {
  return {
    id: nextCellId++,
    kind: kind !== undefined ? kind : (Math.floor(Math.random() * 6) as GemKind),
    power,
  };
}

function createInitialGrid(): Cell[][] {
  const g: Cell[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      let cell = randomGem();
      while (
        (c >= 2 && g[r][c - 1].kind === cell.kind && g[r][c - 2].kind === cell.kind) ||
        (r >= 2 && g[r - 1][c].kind === cell.kind && g[r - 2][c].kind === cell.kind)
      ) {
        cell = randomGem();
      }
      g[r][c] = cell;
    }
  }
  return g;
}

interface MatchGroup {
  cells: Array<[number, number]>;
  dir: "h" | "v";
}

function findMatches(g: Cell[][]): MatchGroup[] {
  const groups: MatchGroup[] = [];
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let c = 0;
    while (c < SIZE) {
      let end = c + 1;
      while (end < SIZE && g[r][end].kind === g[r][c].kind) end++;
      if (end - c >= 3) {
        groups.push({
          dir: "h",
          cells: Array.from({ length: end - c }, (_, k) => [r, c + k]),
        });
      }
      c = end;
    }
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let r = 0;
    while (r < SIZE) {
      let end = r + 1;
      while (end < SIZE && g[end][c].kind === g[r][c].kind) end++;
      if (end - r >= 3) {
        groups.push({
          dir: "v",
          cells: Array.from({ length: end - r }, (_, k) => [r + k, c]),
        });
      }
      r = end;
    }
  }
  return groups;
}

function findValidMove(g: Cell[][]): [[number, number], [number, number]] | null {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= SIZE || nc >= SIZE) continue;
        const clone = g.map((row) => [...row]);
        [clone[r][c], clone[nr][nc]] = [clone[nr][nc], clone[r][c]];
        if (findMatches(clone).length > 0) return [[r, c], [nr, nc]];
      }
    }
  }
  return null;
}

function GemSvg({ cell }: { cell: Cell }) {
  const s = GEM_STYLES[cell.kind];
  return (
    <div className="relative flex h-full w-full items-center justify-center p-1 sm:p-1.5">
      <svg viewBox="0 0 40 40" className="h-full w-full drop-shadow-[0_3px_5px_rgba(0,0,0,0.65)]">
        {s.shape === "diamond" && (
          <polygon points="20,3 36,20 20,37 4,20" fill={s.fill} stroke={s.stroke} strokeWidth="2.2" />
        )}
        {s.shape === "hex" && (
          <polygon points="20,3 35,11 35,29 20,37 5,29 5,11" fill={s.fill} stroke={s.stroke} strokeWidth="2.2" />
        )}
        {s.shape === "oct" && (
          <polygon points="13,4 27,4 36,13 36,27 27,36 13,36 4,27 4,13" fill={s.fill} stroke={s.stroke} strokeWidth="2.2" />
        )}
        {s.shape === "drop" && (
          <path d="M20 3 C29 14 35 21 35 27 A15 15 0 0 1 5 27 C5 21 11 14 20 3 Z" fill={s.fill} stroke={s.stroke} strokeWidth="2.2" />
        )}
        {s.shape === "square" && (
          <rect x="6" y="6" width="28" height="28" rx="6" fill={s.fill} stroke={s.stroke} strokeWidth="2.2" />
        )}
        {s.shape === "crown" && (
          <path d="M5 30 L7 12 L15 20 L20 7 L25 20 L33 12 L35 30 Z" fill={s.fill} stroke={s.stroke} strokeWidth="2.2" strokeLinejoin="round" />
        )}
        <polygon points="14,13 22,10 19,17 12,18" fill="rgba(255,255,255,0.45)" />
      </svg>

      {cell.power === "bomb" ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <Bomb className="h-4 w-4 text-[#FFF3C4] drop-shadow-[0_0_6px_#000] sm:h-5 sm:w-5" />
        </span>
      ) : null}
      {cell.power === "rocket-h" ? (
        <span className="absolute inset-x-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#FFF3C4] shadow-[0_0_8px_#FFD147]" />
      ) : null}
      {cell.power === "rocket-v" ? (
        <span className="absolute inset-y-1 left-1/2 w-1 -translate-x-1/2 rounded-full bg-[#FFF3C4] shadow-[0_0_8px_#FFD147]" />
      ) : null}
    </div>
  );
}

export default function JewelsGame() {
  const { adjust } = useVipChips();
  const [grid, setGrid] = useState<Cell[][]>(() => createInitialGrid());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [hint, setHint] = useState<[[number, number], [number, number]] | null>(null);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(25);
  const [combo, setCombo] = useState(0);
  const [busy, setBusy] = useState(false);
  const [swipeStart, setSwipeStart] = useState<{ r: number; c: number; x: number; y: number } | null>(null);

  const target = level * 1500;
  const gameOver = moves <= 0 && !busy;

  const resetGame = (nextLevel = 1) => {
    setGrid(createInitialGrid());
    setSelected(null);
    setHint(null);
    setLevel(nextLevel);
    setScore(nextLevel === 1 ? 0 : score);
    setMoves(25);
    setCombo(0);
    setBusy(false);
  };

  useEffect(() => {
    if (score >= target && !busy) {
      const bonus = 250 + level * 50;
      adjust(bonus);
      playWinFanfare();
      toast.success(`Level ${level} cleared! +${bonus} VIP Chips`);
      setLevel((l) => l + 1);
      setMoves((m) => m + 12);
    }
  }, [score, target, busy, level, adjust]);

  const resolveCascades = useCallback(async (startGrid: Cell[][], pivot?: [number, number]) => {
    setBusy(true);
    let current = startGrid.map((row) => [...row]);
    let chain = 0;

    while (true) {
      const matches = findMatches(current);
      if (matches.length === 0) break;
      chain++;
      setCombo(chain);

      const toClear = new Set<string>();
      const spawnPower: Array<{ r: number; c: number; kind: GemKind; power: PowerUp }> = [];

      // Count overlapping matches for L/T bombs
      const hitCount = new Map<string, number>();
      for (const m of matches) {
        for (const [r, c] of m.cells) {
          const k = `${r}-${c}`;
          hitCount.set(k, (hitCount.get(k) || 0) + 1);
          toClear.add(k);
        }
        const activePivot = pivot;
        const anchor =
          activePivot && m.cells.some(([r, c]) => r === activePivot[0] && c === activePivot[1])
            ? activePivot
            : m.cells[Math.floor(m.cells.length / 2)];
        const kind = current[anchor[0]][anchor[1]].kind;
        if (m.cells.length >= 5) {
          spawnPower.push({ r: anchor[0], c: anchor[1], kind, power: "bomb" });
        } else if (m.cells.length === 4) {
          spawnPower.push({
            r: anchor[0],
            c: anchor[1],
            kind,
            power: m.dir === "h" ? "rocket-h" : "rocket-v",
          });
        }
      }

      for (const [k, cnt] of hitCount.entries()) {
        if (cnt >= 2) {
          const [r, c] = k.split("-").map(Number);
          spawnPower.push({ r, c, kind: current[r][c].kind, power: "bomb" });
        }
      }

      // Trigger existing power-ups inside cleared cells
      const queue = [...toClear];
      while (queue.length > 0) {
        const key = queue.pop()!;
        const [r, c] = key.split("-").map(Number);
        const cell = current[r][c];
        if (!cell) continue;
        if (cell.power === "rocket-h") {
          for (let cc = 0; cc < SIZE; cc++) {
            const nk = `${r}-${cc}`;
            if (!toClear.has(nk)) {
              toClear.add(nk);
              queue.push(nk);
            }
          }
        } else if (cell.power === "rocket-v") {
          for (let rr = 0; rr < SIZE; rr++) {
            const nk = `${rr}-${c}`;
            if (!toClear.has(nk)) {
              toClear.add(nk);
              queue.push(nk);
            }
          }
        } else if (cell.power === "bomb") {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
                const nk = `${nr}-${nc}`;
                if (!toClear.has(nk)) {
                  toClear.add(nk);
                  queue.push(nk);
                }
              }
            }
          }
        }
      }

      const gained = toClear.size * 35 * chain;
      setScore((s) => s + gained);
      playGemMatch(chain);

      // Build next grid with gravity
      const nullable: (Cell | null)[][] = current.map((row) => [...row]);
      for (const k of toClear) {
        const [r, c] = k.split("-").map(Number);
        nullable[r][c] = null;
      }
      for (const sp of spawnPower) {
        nullable[sp.r][sp.c] = randomGem(sp.kind, sp.power);
      }

      const filled: Cell[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
      for (let c = 0; c < SIZE; c++) {
        let writeR = SIZE - 1;
        for (let r = SIZE - 1; r >= 0; r--) {
          if (nullable[r][c]) {
            filled[writeR][c] = nullable[r][c]!;
            writeR--;
          }
        }
        while (writeR >= 0) {
          filled[writeR][c] = randomGem();
          writeR--;
        }
      }

      current = filled;
      setGrid(current);
      pivot = undefined;
      await new Promise((res) => setTimeout(res, 190));
    }

    if (!findValidMove(current)) {
      current = createInitialGrid();
      setGrid(current);
      toast.info("Board reshuffled for fresh moves!");
    }
    setBusy(false);
  }, []);

  const attemptSwap = useCallback(
    async (r1: number, c1: number, r2: number, c2: number) => {
      if (busy || moves <= 0) return;
      if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
      setSelected(null);
      setHint(null);

      const swapped = grid.map((row) => [...row]);
      [swapped[r1][c1], swapped[r2][c2]] = [swapped[r2][c2], swapped[r1][c1]];

      if (findMatches(swapped).length === 0) {
        playError();
        return;
      }
      setGrid(swapped);
      setMoves((m) => m - 1);
      await new Promise((res) => setTimeout(res, 110));
      await resolveCascades(swapped, [r2, c2]);
    },
    [busy, moves, grid, resolveCascades]
  );

  const clickCell = (r: number, c: number) => {
    if (busy || moves <= 0) return;
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    if (selected[0] === r && selected[1] === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(selected[0] - r) + Math.abs(selected[1] - c) === 1) {
      attemptSwap(selected[0], selected[1], r, c);
    } else {
      setSelected([r, c]);
    }
  };

  return (
    <div dir="ltr" className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#06182c]/95 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-display font-bold text-[#FFD147]">Royal Kingdom Jewels</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums text-[#E4EDF6]">Lv {level}</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums font-bold text-[#FFD147]">
            {score.toLocaleString()} / {target.toLocaleString()}
          </span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums text-[#C6D5E4]">Moves: {moves}</span>
          {combo > 1 ? (
            <span className="inline-flex items-center gap-0.5 font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              {combo}×
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHint(findValidMove(grid))}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#081f36] px-2.5 text-xs font-semibold text-[#FFF3C4]"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[#FFD147]" />
            Hint
          </button>
          <button
            type="button"
            onClick={() => resetGame(1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-3 text-xs font-bold text-[#051324]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* 8x8 Luxury Board */}
      <div className="relative mx-auto w-full max-w-[480px] rounded-2xl border-2 border-[#D4AF37] bg-[#040e1a] p-2 shadow-[0_24px_55px_rgba(0,0,0,0.85)]">
        <div
          className="grid grid-cols-8 gap-1"
          style={{ touchAction: "none" }}
          onPointerUp={() => setSwipeStart(null)}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const isSel = selected && selected[0] === r && selected[1] === c;
              const isHint =
                hint &&
                ((hint[0][0] === r && hint[0][1] === c) || (hint[1][0] === r && hint[1][1] === c));
              return (
                <button
                  key={`${r}-${c}-${cell.id}`}
                  type="button"
                  onClick={() => clickCell(r, c)}
                  onPointerDown={(e) => setSwipeStart({ r, c, x: e.clientX, y: e.clientY })}
                  onPointerMove={(e) => {
                    if (!swipeStart || swipeStart.r !== r || swipeStart.c !== c) return;
                    const dx = e.clientX - swipeStart.x;
                    const dy = e.clientY - swipeStart.y;
                    if (Math.hypot(dx, dy) > 18) {
                      setSwipeStart(null);
                      if (Math.abs(dx) > Math.abs(dy)) {
                        attemptSwap(r, c, r, c + (dx > 0 ? 1 : -1));
                      } else {
                        attemptSwap(r, c, r + (dy > 0 ? 1 : -1), c);
                      }
                    }
                  }}
                  aria-label={`${GEM_STYLES[cell.kind].name} jewel`}
                  className={`aspect-square w-full rounded-lg border transition-transform duration-150 ${
                    (r + c) % 2 === 0 ? "bg-[#0d1f35]/90 border-[#D4AF37]/12" : "bg-[#081526]/95 border-[#D4AF37]/8"
                  } ${isSel ? "scale-105 border-[#FFD147] ring-2 ring-[#FFD147]" : ""} ${
                    isHint ? "border-emerald-400 ring-2 ring-emerald-400" : ""
                  }`}
                >
                  <GemSvg cell={cell} />
                </button>
              );
            })
          )}
        </div>

        {gameOver ? (
          <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#040e1a]/88 p-4 backdrop-blur-xs">
            <div className="rounded-2xl border-2 border-[#D4AF37] bg-[#051324] px-6 py-5 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#FFD147]" />
              <h3 className="mt-2 font-display text-xl font-bold gold-gradient-text">Out of Moves</h3>
              <p className="mt-1 text-xs text-[#C6D5E4]">Score: {score.toLocaleString()} · Reached Level {level}</p>
              <button
                type="button"
                onClick={() => resetGame(1)}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg gold-frame px-4 text-xs font-bold text-[#051324]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Play Again
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <p className="text-center text-[11px] text-[#9FB3C8]">
        Swap or swipe adjacent gems · Match 4 for a Rocket (row/col) · Match 5 or L/T for a 3×3 Bomb
      </p>
    </div>
  );
}
