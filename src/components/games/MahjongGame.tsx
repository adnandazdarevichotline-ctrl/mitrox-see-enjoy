import { useCallback, useEffect, useMemo, useState } from "react";
import { Lightbulb, RotateCcw, Shuffle, Trophy, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playError, playTileClack, playWinFanfare } from "@/lib/soundFx";

interface TileDef {
  code: string;
  glyph: string;
  sub: string;
  color: string;
}

const SYMBOLS: TileDef[] = [
  { code: "b1", glyph: "🀐", sub: "1", color: "#0f766e" },
  { code: "b2", glyph: "🀑", sub: "2", color: "#15803d" },
  { code: "b3", glyph: "🀒", sub: "3", color: "#15803d" },
  { code: "b5", glyph: "🀔", sub: "5", color: "#15803d" },
  { code: "b7", glyph: "🀖", sub: "7", color: "#0f766e" },
  { code: "b9", glyph: "🀘", sub: "9", color: "#15803d" },
  { code: "d1", glyph: "🀙", sub: "I", color: "#b91c1c" },
  { code: "d2", glyph: "🀚", sub: "II", color: "#1d4ed8" },
  { code: "d3", glyph: "🀛", sub: "III", color: "#1d4ed8" },
  { code: "d5", glyph: "🀝", sub: "V", color: "#b91c1c" },
  { code: "d8", glyph: "🀠", sub: "VIII", color: "#1d4ed8" },
  { code: "d9", glyph: "🀡", sub: "IX", color: "#1d4ed8" },
  { code: "c1", glyph: "一", sub: "萬", color: "#b91c1c" },
  { code: "c2", glyph: "二", sub: "萬", color: "#b91c1c" },
  { code: "c3", glyph: "三", sub: "萬", color: "#b91c1c" },
  { code: "c5", glyph: "五", sub: "萬", color: "#b91c1c" },
  { code: "c8", glyph: "八", sub: "萬", color: "#b91c1c" },
  { code: "c9", glyph: "九", sub: "萬", color: "#b91c1c" },
  { code: "we", glyph: "東", sub: "E", color: "#1e293b" },
  { code: "ws", glyph: "南", sub: "S", color: "#1e293b" },
  { code: "ww", glyph: "西", sub: "W", color: "#1e293b" },
  { code: "wn", glyph: "北", sub: "N", color: "#1e293b" },
  { code: "dr", glyph: "中", sub: "RED", color: "#c81e1e" },
  { code: "dg", glyph: "發", sub: "JADE", color: "#15803d" },
  { code: "dw", glyph: "白", sub: "GOLD", color: "#a16207" },
  { code: "f1", glyph: "梅", sub: "PLUM", color: "#9333ea" },
  { code: "f2", glyph: "蘭", sub: "ORCH", color: "#0284c7" },
  { code: "f3", glyph: "竹", sub: "BAMB", color: "#059669" },
];

type LayoutId = "pyramid" | "turtle" | "twin";

interface Coord {
  x: number; // grid half-units (1 tile = 2x2 units)
  y: number;
  z: number; // layer 0..3
}

interface MjTile extends Coord {
  id: string;
  def: TileDef;
  removed: boolean;
}

function getLayoutCoords(layout: LayoutId): Coord[] {
  const coords: Coord[] = [];
  if (layout === "pyramid") {
    // Layer 0: 6x4 = 24
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 6; x++) coords.push({ x: x * 2, y: y * 2, z: 0 });
    }
    // Layer 1: 4x3 = 12
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 4; x++) coords.push({ x: 2 + x * 2, y: 1 + y * 2, z: 1 });
    }
    // Layer 2: 2x2 = 4
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) coords.push({ x: 4 + x * 2, y: 2 + y * 2, z: 2 });
    }
    // Layer 3: 2 crown tiles = 2 (total 42)
    coords.push({ x: 4, y: 3, z: 3 }, { x: 6, y: 3, z: 3 });
  } else if (layout === "turtle") {
    // Layer 0: 8x4 = 32 minus 4 corners = 28 + 2 wing tips = 30
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 8; x++) {
        if ((x === 0 || x === 7) && (y === 0 || y === 3)) continue;
        coords.push({ x: x * 2, y: y * 2, z: 0 });
      }
    }
    // Layer 1: 4x4 = 16
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) coords.push({ x: 4 + x * 2, y: y * 2, z: 1 });
    }
    // Layer 2: 2x2 = 4 (total 48)
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) coords.push({ x: 6 + x * 2, y: 2 + y * 2, z: 2 });
    }
  } else {
    // Dragon Twin: two 3x4 towers = 24 base + two 2x2 mid = 8 + 4 bridge + 2 tops = 38
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 3; x++) {
        coords.push({ x: x * 2, y: y * 2, z: 0 });
        coords.push({ x: 10 + x * 2, y: y * 2, z: 0 });
      }
    }
    // Center bridge
    coords.push({ x: 6, y: 2, z: 0 }, { x: 8, y: 2, z: 0 }, { x: 6, y: 4, z: 0 }, { x: 8, y: 4, z: 0 });
    // Layer 1
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        coords.push({ x: 1 + x * 2, y: 2 + y * 2, z: 1 });
        coords.push({ x: 11 + x * 2, y: 2 + y * 2, z: 1 });
      }
    }
    // Layer 2 tops (total 38)
    coords.push({ x: 2, y: 3, z: 2 }, { x: 12, y: 3, z: 2 });
  }
  return coords;
}

function isFree(tile: Coord, active: Coord[]): boolean {
  // Blocked from above?
  for (const o of active) {
    if (o.z > tile.z && Math.abs(o.x - tile.x) < 2 && Math.abs(o.y - tile.y) < 2) {
      return false;
    }
  }
  // Blocked on both left AND right at same z?
  let leftBlocked = false;
  let rightBlocked = false;
  for (const o of active) {
    if (o.z === tile.z && Math.abs(o.y - tile.y) < 2) {
      if (o.x === tile.x - 2) leftBlocked = true;
      if (o.x === tile.x + 2) rightBlocked = true;
    }
  }
  return !(leftBlocked && rightBlocked);
}

function buildSolvableBoard(layout: LayoutId): MjTile[] {
  const coords = getLayoutCoords(layout);
  const pool: TileDef[] = [];
  const shuffledSyms = [...SYMBOLS].sort(() => Math.random() - 0.5);
  const pairCount = Math.floor(coords.length / 2);
  for (let i = 0; i < pairCount; i++) {
    pool.push(shuffledSyms[i % shuffledSyms.length]);
  }

  // Reverse peel to guarantee solvability
  const remaining = coords.map((c, idx) => ({ ...c, idx }));
  const assigned = new Map<number, TileDef>();
  let symPtr = 0;

  while (remaining.length >= 2) {
    const free = remaining.filter((c) => isFree(c, remaining));
    let a: (typeof remaining)[number];
    let b: (typeof remaining)[number];
    if (free.length >= 2) {
      const i1 = Math.floor(Math.random() * free.length);
      let i2 = Math.floor(Math.random() * (free.length - 1));
      if (i2 >= i1) i2++;
      a = free[i1];
      b = free[i2];
    } else {
      a = remaining[0];
      b = remaining[1];
    }
    const def = pool[symPtr++];
    assigned.set(a.idx, def);
    assigned.set(b.idx, def);
    remaining.splice(remaining.indexOf(a), 1);
    remaining.splice(remaining.indexOf(b), 1);
  }

  return coords.map((c, idx) => ({
    ...c,
    id: `mj-${layout}-${idx}`,
    def: assigned.get(idx) || SYMBOLS[0],
    removed: false,
  }));
}

export default function MahjongGame() {
  const { adjust } = useVipChips();
  const [layout, setLayout] = useState<LayoutId>("pyramid");
  const [tiles, setTiles] = useState<MjTile[]>(() => buildSolvableBoard("pyramid"));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hintIds, setHintIds] = useState<[string, string] | null>(null);
  const [undoStack, setUndoStack] = useState<Array<[string, string]>>([]);
  const [score, setScore] = useState(0);
  const [shufflesLeft, setShufflesLeft] = useState(3);
  const [won, setWon] = useState(false);

  const startBoard = useCallback((nextLayout: LayoutId) => {
    setLayout(nextLayout);
    setTiles(buildSolvableBoard(nextLayout));
    setSelectedId(null);
    setHintIds(null);
    setUndoStack([]);
    setScore(0);
    setShufflesLeft(3);
    setWon(false);
  }, []);

  const activeTiles = useMemo(() => tiles.filter((t) => !t.removed), [tiles]);

  const freeSet = useMemo(() => {
    const s = new Set<string>();
    for (const t of activeTiles) {
      if (isFree(t, activeTiles)) s.add(t.id);
    }
    return s;
  }, [activeTiles]);

  const availablePairs = useMemo(() => {
    const free = activeTiles.filter((t) => freeSet.has(t.id));
    const pairs: Array<[string, string]> = [];
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        if (free[i].def.code === free[j].def.code) {
          pairs.push([free[i].id, free[j].id]);
        }
      }
    }
    return pairs;
  }, [activeTiles, freeSet]);

  useEffect(() => {
    if (!won && activeTiles.length === 0 && tiles.length > 0) {
      setWon(true);
      adjust(400);
      playWinFanfare();
      toast.success("Mahjong Pyramid Cleared! +400 VIP Chips");
    }
  }, [activeTiles.length, tiles.length, won, adjust]);

  const clickTile = (tile: MjTile) => {
    if (tile.removed || won) return;
    if (!freeSet.has(tile.id)) {
      playError();
      return;
    }
    setHintIds(null);
    if (!selectedId) {
      setSelectedId(tile.id);
      playTileClack();
      return;
    }
    if (selectedId === tile.id) {
      setSelectedId(null);
      return;
    }
    const first = tiles.find((t) => t.id === selectedId);
    if (first && first.def.code === tile.def.code) {
      setTiles((prev) =>
        prev.map((t) => (t.id === first.id || t.id === tile.id ? { ...t, removed: true } : t))
      );
      setUndoStack((prev) => [...prev, [first.id, tile.id]]);
      setScore((s) => s + 100);
      setSelectedId(null);
      playTileClack();
    } else {
      setSelectedId(tile.id);
      playTileClack();
    }
  };

  const handleHint = () => {
    if (availablePairs.length === 0) {
      playError();
      toast.error("No open pairs left — use Shuffle!");
      return;
    }
    setHintIds(availablePairs[0]);
    setSelectedId(null);
  };

  const handleShuffle = () => {
    if (shufflesLeft <= 0 || activeTiles.length < 2) return;
    const defs = activeTiles.map((t) => t.def).sort(() => Math.random() - 0.5);
    let ptr = 0;
    setTiles((prev) => prev.map((t) => (t.removed ? t : { ...t, def: defs[ptr++] })));
    setShufflesLeft((s) => s - 1);
    setSelectedId(null);
    setHintIds(null);
    playTileClack();
    toast.success("Tiles reshuffled!");
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || won) return;
    const last = undoStack[undoStack.length - 1];
    setTiles((prev) =>
      prev.map((t) => (t.id === last[0] || t.id === last[1] ? { ...t, removed: false } : t))
    );
    setUndoStack((prev) => prev.slice(0, -1));
    setScore((s) => Math.max(0, s - 100));
    setSelectedId(null);
    playTileClack();
  };

  const maxX = Math.max(...tiles.map((t) => t.x)) + 2;
  const maxY = Math.max(...tiles.map((t) => t.y)) + 2;

  return (
    <div dir="ltr" className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#06182c]/95 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-display font-bold text-[#FFD147]">Vita Mahjong VIP</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums text-[#E4EDF6]">Left: {activeTiles.length}</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums text-[#9FB3C8]">Matches: {availablePairs.length}</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums font-bold text-[#FFD147]">{score} pts</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["pyramid", "turtle", "twin"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => startBoard(id)}
              className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold capitalize ${
                layout === id
                  ? "gold-frame font-bold text-[#051324]"
                  : "border border-[#D4AF37]/30 bg-[#081f36] text-[#C6D5E4]"
              }`}
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={handleHint}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#081f36] px-3 text-xs font-semibold text-[#FFF3C4] hover:border-[#FFD147]"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[#FFD147]" />
            Hint
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            disabled={shufflesLeft <= 0}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#081f36] px-3 text-xs font-semibold text-[#FFF3C4] hover:border-[#FFD147] disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#FFD147]" />
            Shuffle ({shufflesLeft})
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0 || won}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#081f36] px-3 text-xs font-semibold text-[#FFF3C4] hover:border-[#FFD147] disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5 text-[#FFD147]" />
            Undo
          </button>
        </div>

        <button
          type="button"
          onClick={() => startBoard(layout)}
          className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-3 text-xs font-bold text-[#051324]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Deal
        </button>
      </div>

      {/* Layered Pyramid Arena */}
      <div className="relative w-full overflow-hidden rounded-2xl border-2 border-[#D4AF37]/50 bg-[radial-gradient(ellipse_at_center,#0f3554_0%,#041221_100%)] p-3 sm:p-6">
        <div
          className="relative mx-auto w-full max-w-[680px]"
          style={{ aspectRatio: `${maxX * 0.9} / ${maxY * 1.05}` }}
        >
          {activeTiles.map((tile) => {
            const free = freeSet.has(tile.id);
            const isSel = selectedId === tile.id;
            const isHint = hintIds ? hintIds[0] === tile.id || hintIds[1] === tile.id : false;
            const leftPct = (tile.x / maxX) * 100;
            const topPct = (tile.y / maxY) * 100;
            const widthPct = (2 / maxX) * 100;
            const heightPct = (2 / maxY) * 100;

            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => clickTile(tile)}
                aria-label={`Mahjong tile ${tile.def.code}`}
                className={`mahjong-tile-3d absolute flex flex-col items-center justify-center rounded-md sm:rounded-lg transition-transform duration-150 ${
                  free ? "cursor-pointer hover:-translate-y-1" : "cursor-default brightness-[0.82]"
                } ${isSel ? "-translate-y-1.5 ring-2 ring-[#FFD147] shadow-[0_0_20px_rgba(255,209,71,0.75)]" : ""} ${
                  isHint ? "ring-2 ring-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.85)]" : ""
                }`}
                style={{
                  left: `calc(${leftPct}% - ${tile.z * 3}px)`,
                  top: `calc(${topPct}% - ${tile.z * 4}px)`,
                  width: `calc(${widthPct}% - 3px)`,
                  height: `calc(${heightPct}% - 3px)`,
                  zIndex: tile.z * 20 + tile.y,
                }}
              >
                <span
                  className="text-lg font-black leading-none sm:text-3xl"
                  style={{ color: tile.def.color }}
                >
                  {tile.def.glyph}
                </span>
                <span className="mt-0.5 text-[7px] font-bold tracking-wider text-slate-600 sm:text-[9px]">
                  {tile.def.sub}
                </span>
              </button>
            );
          })}
        </div>

        {won ? (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#041221]/85 p-4 backdrop-blur-xs">
            <div className="rounded-2xl border-2 border-[#D4AF37] bg-[#051324] px-6 py-5 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#FFD147]" />
              <h3 className="mt-2 font-display text-xl font-bold gold-gradient-text">Board Cleared!</h3>
              <p className="mt-1 text-xs text-[#C6D5E4]">Final score: {score} · +400 VIP Chips</p>
              <button
                type="button"
                onClick={() => startBoard(layout)}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg gold-frame px-4 text-xs font-bold text-[#051324]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Play Again
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
