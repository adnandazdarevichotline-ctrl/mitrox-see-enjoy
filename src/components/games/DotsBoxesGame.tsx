import { useEffect, useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playGemMatch, playTileClack, playWinFanfare } from "@/lib/soundFx";

type Owner = "player" | "ai" | null;
type EdgeId = `h-${number}-${number}` | `v-${number}-${number}`;

function getBoxEdges(r: number, c: number): EdgeId[] {
  return [`h-${r}-${c}`, `h-${r + 1}-${c}`, `v-${r}-${c}`, `v-${r}-${c + 1}`];
}

export default function DotsBoxesGame() {
  const { adjust } = useVipChips();
  const [size, setSize] = useState(4); // number of boxes per side (4..6)
  const [edges, setEdges] = useState<Record<string, Owner>>({});
  const [boxes, setBoxes] = useState<Record<string, Owner>>({});
  const [turn, setTurn] = useState<"player" | "ai">("player");
  const [winner, setWinner] = useState<"player" | "ai" | "draw" | null>(null);

  const totalBoxes = size * size;
  const playerScore = Object.values(boxes).filter((b) => b === "player").length;
  const aiScore = Object.values(boxes).filter((b) => b === "ai").length;

  const reset = (nextSize = size) => {
    setSize(nextSize);
    setEdges({});
    setBoxes({});
    setTurn("player");
    setWinner(null);
  };

  const applyEdge = (id: EdgeId, who: "player" | "ai", curEdges: Record<string, Owner>, curBoxes: Record<string, Owner>) => {
    const nextEdges = { ...curEdges, [id]: who };
    const nextBoxes = { ...curBoxes };
    let claimed = 0;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const bk = `${r}-${c}`;
        if (nextBoxes[bk]) continue;
        if (getBoxEdges(r, c).every((eid) => !!nextEdges[eid])) {
          nextBoxes[bk] = who;
          claimed++;
        }
      }
    }

    setEdges(nextEdges);
    setBoxes(nextBoxes);

    const pSum = Object.values(nextBoxes).filter((b) => b === "player").length;
    const aSum = Object.values(nextBoxes).filter((b) => b === "ai").length;
    if (pSum + aSum === totalBoxes) {
      if (pSum > aSum) {
        setWinner("player");
        const reward = 200 + size * 30;
        adjust(reward);
        playWinFanfare();
        toast.success(`Dots & Boxes Victory! +${reward} VIP Chips`);
      } else if (aSum > pSum) {
        setWinner("ai");
      } else {
        setWinner("draw");
      }
      return;
    }

    if (claimed > 0) {
      playGemMatch(claimed);
      // Same player keeps turn!
    } else {
      playTileClack();
      setTurn(who === "player" ? "ai" : "player");
    }
  };

  // Smart AI
  useEffect(() => {
    if (turn !== "ai" || winner) return;
    const timer = setTimeout(() => {
      const all: EdgeId[] = [];
      for (let r = 0; r <= size; r++) {
        for (let c = 0; c < size; c++) {
          const id: EdgeId = `h-${r}-${c}`;
          if (!edges[id]) all.push(id);
        }
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c <= size; c++) {
          const id: EdgeId = `v-${r}-${c}`;
          if (!edges[id]) all.push(id);
        }
      }
      if (all.length === 0) return;

      const countBoxSides = (r: number, c: number, testEdges: Record<string, Owner>) =>
        getBoxEdges(r, c).filter((e) => !!testEdges[e]).length;

      // 1. Take any scoring move (completes a 3-sided box)
      for (const e of all) {
        const test = { ...edges, [e]: "ai" as Owner };
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!boxes[`${r}-${c}`] && countBoxSides(r, c, test) === 4) {
              applyEdge(e, "ai", edges, boxes);
              return;
            }
          }
        }
      }

      // 2. Prefer safe moves that do NOT create a 3-sided box for player
      const safe = all.filter((e) => {
        const test = { ...edges, [e]: "ai" as Owner };
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!boxes[`${r}-${c}`] && countBoxSides(r, c, test) === 3) return false;
          }
        }
        return true;
      });

      const pool = safe.length > 0 ? safe : all;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      applyEdge(pick, "ai", edges, boxes);
    }, 380);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, winner, edges, boxes, size]);

  const dots = size + 1;
  const step = 64;
  const pad = 28;
  const vb = (dots - 1) * step + pad * 2;

  return (
    <div dir="ltr" className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#06182c]/95 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-display font-bold text-[#FFD147]">Dots &amp; Boxes VIP</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums font-bold text-[#FFD147]">You: {playerScore}</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="tabular-nums font-bold text-emerald-400">AI: {aiScore}</span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
          <span className="text-[#C6D5E4]">
            {winner ? "Match Over" : turn === "player" ? "Your Turn" : "AI Thinking…"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => reset(n)}
              className={`h-8 rounded-lg px-2.5 text-xs font-semibold ${
                size === n
                  ? "gold-frame font-bold text-[#051324]"
                  : "border border-[#D4AF37]/30 bg-[#081f36] text-[#C6D5E4]"
              }`}
            >
              {n}×{n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => reset(size)}
            className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-3 text-xs font-bold text-[#051324]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[460px] rounded-2xl border-2 border-[#D4AF37] bg-[#04111f] p-3 shadow-[0_24px_55px_rgba(0,0,0,0.85)]">
        <svg viewBox={`0 0 ${vb} ${vb}`} className="h-auto w-full select-none">
          {/* Completed Boxes */}
          {Array.from({ length: size }).map((_, r) =>
            Array.from({ length: size }).map((__, c) => {
              const owner = boxes[`${r}-${c}`];
              if (!owner) return null;
              return (
                <g key={`box-${r}-${c}`}>
                  <rect
                    x={pad + c * step + 6}
                    y={pad + r * step + 6}
                    width={step - 12}
                    height={step - 12}
                    rx={8}
                    fill={owner === "player" ? "rgba(255,209,71,0.22)" : "rgba(16,185,129,0.22)"}
                  />
                  <text
                    x={pad + c * step + step / 2}
                    y={pad + r * step + step / 2 + 6}
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="800"
                    fill={owner === "player" ? "#FFD147" : "#34d399"}
                  >
                    {owner === "player" ? "★" : "AI"}
                  </text>
                </g>
              );
            })
          )}

          {/* Horizontal edges */}
          {Array.from({ length: dots }).map((_, r) =>
            Array.from({ length: size }).map((__, c) => {
              const id: EdgeId = `h-${r}-${c}`;
              const owner = edges[id];
              const x1 = pad + c * step;
              const x2 = pad + (c + 1) * step;
              const y = pad + r * step;
              return (
                <g
                  key={id}
                  className={!owner && turn === "player" && !winner ? "cursor-pointer" : ""}
                  onClick={() => {
                    if (!owner && turn === "player" && !winner) applyEdge(id, "player", edges, boxes);
                  }}
                >
                  <line x1={x1} y1={y} x2={x2} y2={y} stroke="transparent" strokeWidth={24} />
                  <line
                    x1={x1 + 7}
                    y1={y}
                    x2={x2 - 7}
                    y2={y}
                    stroke={owner === "player" ? "#FFD147" : owner === "ai" ? "#34d399" : "rgba(159,179,200,0.22)"}
                    strokeWidth={owner ? 6 : 4}
                    strokeLinecap="round"
                  />
                </g>
              );
            })
          )}

          {/* Vertical edges */}
          {Array.from({ length: size }).map((_, r) =>
            Array.from({ length: dots }).map((__, c) => {
              const id: EdgeId = `v-${r}-${c}`;
              const owner = edges[id];
              const x = pad + c * step;
              const y1 = pad + r * step;
              const y2 = pad + (r + 1) * step;
              return (
                <g
                  key={id}
                  className={!owner && turn === "player" && !winner ? "cursor-pointer" : ""}
                  onClick={() => {
                    if (!owner && turn === "player" && !winner) applyEdge(id, "player", edges, boxes);
                  }}
                >
                  <line x1={x} y1={y1} x2={x} y2={y2} stroke="transparent" strokeWidth={24} />
                  <line
                    x1={x}
                    y1={y1 + 7}
                    x2={x}
                    y2={y2 - 7}
                    stroke={owner === "player" ? "#FFD147" : owner === "ai" ? "#34d399" : "rgba(159,179,200,0.22)"}
                    strokeWidth={owner ? 6 : 4}
                    strokeLinecap="round"
                  />
                </g>
              );
            })
          )}

          {/* Golden Dots */}
          {Array.from({ length: dots }).map((_, r) =>
            Array.from({ length: dots }).map((__, c) => (
              <circle
                key={`dot-${r}-${c}`}
                cx={pad + c * step}
                cy={pad + r * step}
                r={7}
                fill="#FFD147"
                stroke="#051324"
                strokeWidth={2}
              />
            ))
          )}
        </svg>

        {winner ? (
          <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#04111f]/88 p-4 backdrop-blur-xs">
            <div className="rounded-2xl border-2 border-[#D4AF37] bg-[#051324] px-6 py-5 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#FFD147]" />
              <h3 className="mt-2 font-display text-xl font-bold gold-gradient-text">
                {winner === "player" ? "You Win!" : winner === "ai" ? "AI Wins" : "Draw!"}
              </h3>
              <p className="mt-1 text-xs text-[#C6D5E4]">
                Final score: {playerScore} – {aiScore}
              </p>
              <button
                type="button"
                onClick={() => reset(size)}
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
