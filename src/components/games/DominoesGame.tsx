import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Layers, RotateCcw, SkipForward } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playError, playTileClack, playWinFanfare } from "@/lib/soundFx";

interface Domino {
  id: string;
  a: number;
  b: number;
}

interface PlacedDomino {
  id: string;
  left: number; // pips facing left along chain
  right: number; // pips facing right along chain
  isDouble: boolean;
}

function buildDoubleSix(): Domino[] {
  const deck: Domino[] = [];
  for (let a = 0; a <= 6; a++) {
    for (let b = a; b <= 6; b++) {
      deck.push({ id: `d-${a}-${b}`, a, b });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function pipTotal(tiles: Domino[]): number {
  return tiles.reduce((sum, t) => sum + t.a + t.b, 0);
}

const PIP_COORDS: Record<number, Array<[number, number]>> = {
  0: [],
  1: [[50, 50]],
  2: [
    [26, 26],
    [74, 74],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [26, 26],
    [74, 26],
    [26, 74],
    [74, 74],
  ],
  5: [
    [26, 26],
    [74, 26],
    [50, 50],
    [26, 74],
    [74, 74],
  ],
  6: [
    [26, 22],
    [74, 22],
    [26, 50],
    [74, 50],
    [26, 78],
    [74, 78],
  ],
};

function PipFace({ value, pipColor = "#11161f" }: { value: number; pipColor?: string }) {
  const pts = PIP_COORDS[value] || [];
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      {pts.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={11.5}
          fill={pipColor}
        />
      ))}
    </svg>
  );
}

function DominoPiece({
  first,
  second,
  orientation = "vertical",
  size = "md",
  selected = false,
  playable = false,
  onClick,
  ariaLabel,
}: {
  first: number;
  second: number;
  orientation?: "vertical" | "horizontal";
  size?: "sm" | "md";
  selected?: boolean;
  playable?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const isHoriz = orientation === "horizontal";
  const dims = isHoriz
    ? size === "sm"
      ? "h-9 w-[68px] sm:h-10 sm:w-[76px]"
      : "h-12 w-[92px]"
    : size === "sm"
      ? "h-[64px] w-9 sm:h-[72px] sm:w-10"
      : "h-[78px] w-11 sm:h-[88px] sm:w-12";

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`relative shrink-0 select-none rounded-[8px] border transition-all ${dims} ${
        selected
          ? "-translate-y-2.5 border-[#FFD147] ring-2 ring-[#FFD147] shadow-[0_14px_24px_rgba(0,0,0,0.75)]"
          : playable
            ? "border-[#D4AF37]/85 hover:-translate-y-1.5 shadow-[0_6px_0_#171a21,0_10px_18px_rgba(0,0,0,0.6)] cursor-pointer"
            : onClick
              ? "border-[#3a404d] opacity-70 cursor-not-allowed shadow-[0_5px_0_#14171d,0_8px_14px_rgba(0,0,0,0.5)]"
              : "border-[#252a34] shadow-[0_4px_0_#14171d,0_7px_12px_rgba(0,0,0,0.55)]"
      }`}
      style={{
        background: "linear-gradient(155deg, #fffdf7 0%, #f5eedb 65%, #e5dac0 100%)",
      }}
    >
      {/* Inner recessed ebony hairline */}
      <div
        className={`flex h-full w-full items-center justify-between p-[3px] ${
          isHoriz ? "flex-row" : "flex-col"
        }`}
      >
        <div className="flex-1 p-0.5">
          <PipFace value={first} pipColor={first === 6 ? "#10141c" : first === 5 ? "#7c1d26" : "#11161f"} />
        </div>
        <div
          className={`relative shrink-0 bg-[#1a1f28] ${
            isHoriz ? "h-[78%] w-[1.5px]" : "h-[1.5px] w-[78%]"
          }`}
        />
        <div className="flex-1 p-0.5">
          <PipFace value={second} pipColor={second === 6 ? "#10141c" : second === 5 ? "#7c1d26" : "#11161f"} />
        </div>
      </div>

      {/* Brass center spinner pin */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7c5c10]"
        style={{
          background: "radial-gradient(circle at 35% 30%, #fff4c2 0%, #d4af37 55%, #8a6510 100%)",
          boxShadow: "0 1px 2px rgba(0,0,0,0.55)",
        }}
      />
    </Wrapper>
  );
}

export default function DominoesGame() {
  const { chips, adjust } = useVipChips();
  const [playerHand, setPlayerHand] = useState<Domino[]>([]);
  const [aiHand, setAiHand] = useState<Domino[]>([]);
  const [boneyard, setBoneyard] = useState<Domino[]>([]);
  const [chain, setChain] = useState<PlacedDomino[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [turn, setTurn] = useState<"player" | "ai">("player");
  const [consecutivePasses, setConsecutivePasses] = useState(0);
  const [winner, setWinner] = useState<"player" | "ai" | "draw" | null>(null);
  const [status, setStatus] = useState("Play any ivory domino to open the table.");
  const chainScrollRef = useRef<HTMLDivElement | null>(null);

  const startNewGame = useCallback(() => {
    const deck = buildDoubleSix();
    setPlayerHand(deck.slice(0, 7));
    setAiHand(deck.slice(7, 14));
    setBoneyard(deck.slice(14));
    setChain([]);
    setSelectedId(null);
    setTurn("player");
    setConsecutivePasses(0);
    setWinner(null);
    setStatus("Fresh Double-Six set dealt. Play any tile to open.");
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const leftEnd = chain.length > 0 ? chain[0].left : null;
  const rightEnd = chain.length > 0 ? chain[chain.length - 1].right : null;

  const canMatchEnd = useCallback(
    (tile: Domino, end: number | null) => end === null || tile.a === end || tile.b === end,
    []
  );

  const playableIds = useMemo(() => {
    if (turn !== "player" || winner) return new Set<string>();
    const s = new Set<string>();
    for (const t of playerHand) {
      if (canMatchEnd(t, leftEnd) || canMatchEnd(t, rightEnd)) s.add(t.id);
    }
    return s;
  }, [playerHand, turn, winner, leftEnd, rightEnd, canMatchEnd]);

  const resolveBlocked = useCallback(
    (pHand: Domino[], aHand: Domino[]) => {
      const pPips = pipTotal(pHand);
      const aPips = pipTotal(aHand);
      if (pPips < aPips) {
        const reward = 180 + (aPips - pPips) * 10;
        adjust(reward);
        playWinFanfare();
        setWinner("player");
        setStatus(`Blocked! Your ${pPips} pips beat AI's ${aPips}. +${reward} VIP Chips!`);
        toast.success(`Dominoes Victory! +${reward} VIP Chips`);
      } else if (aPips < pPips) {
        setWinner("ai");
        setStatus(`Blocked! AI wins ${aPips} to ${pPips} pips.`);
      } else {
        setWinner("draw");
        setStatus(`Blocked draw at ${pPips} pips each.`);
      }
    },
    [adjust]
  );

  const placeOnChain = useCallback(
    (tile: Domino, side: "left" | "right", actor: "player" | "ai", pHand: Domino[], aHand: Domino[], curChain: PlacedDomino[]) => {
      let nextChain: PlacedDomino[];
      const isDouble = tile.a === tile.b;

      if (curChain.length === 0) {
        nextChain = [{ id: tile.id, left: tile.a, right: tile.b, isDouble }];
      } else if (side === "left") {
        const target = curChain[0].left;
        const oriented: PlacedDomino =
          tile.b === target
            ? { id: tile.id, left: tile.a, right: tile.b, isDouble }
            : { id: tile.id, left: tile.b, right: tile.a, isDouble };
        nextChain = [oriented, ...curChain];
      } else {
        const target = curChain[curChain.length - 1].right;
        const oriented: PlacedDomino =
          tile.a === target
            ? { id: tile.id, left: tile.a, right: tile.b, isDouble }
            : { id: tile.id, left: tile.b, right: tile.a, isDouble };
        nextChain = [...curChain, oriented];
      }

      playTileClack();
      setChain(nextChain);
      setConsecutivePasses(0);
      setSelectedId(null);

      if (actor === "player") {
        const nextP = pHand.filter((t) => t.id !== tile.id);
        setPlayerHand(nextP);
        if (nextP.length === 0) {
          const reward = 250 + pipTotal(aHand) * 8;
          adjust(reward);
          playWinFanfare();
          setWinner("player");
          setStatus(`Domino! You cleared your hand and won +${reward} VIP Chips!`);
          toast.success(`Domino! +${reward} VIP Chips`);
        } else {
          setTurn("ai");
          setStatus(`You played ${tile.a}|${tile.b}. AI is thinking…`);
        }
      } else {
        const nextA = aHand.filter((t) => t.id !== tile.id);
        setAiHand(nextA);
        if (nextA.length === 0) {
          setWinner("ai");
          setStatus(`AI played ${tile.a}|${tile.b} and cleared its hand.`);
        } else {
          setTurn("player");
          setStatus(`AI played ${tile.a}|${tile.b}. Your turn.`);
        }
      }
    },
    [adjust]
  );

  const handlePlayerTileClick = (tile: Domino) => {
    if (turn !== "player" || winner) return;
    if (chain.length === 0) {
      placeOnChain(tile, "right", "player", playerHand, aiHand, chain);
      return;
    }
    const fitsLeft = canMatchEnd(tile, leftEnd);
    const fitsRight = canMatchEnd(tile, rightEnd);
    if (!fitsLeft && !fitsRight) {
      playError();
      return;
    }
    if (fitsLeft && fitsRight && leftEnd !== rightEnd) {
      setSelectedId((prev) => (prev === tile.id ? null : tile.id));
      setStatus(`Choose Left (${leftEnd}) or Right (${rightEnd}) end for ${tile.a}|${tile.b}.`);
      return;
    }
    placeOnChain(tile, fitsRight ? "right" : "left", "player", playerHand, aiHand, chain);
  };

  const selectedTile = useMemo(
    () => playerHand.find((t) => t.id === selectedId) || null,
    [playerHand, selectedId]
  );

  const drawFromBoneyard = () => {
    if (turn !== "player" || winner || boneyard.length === 0 || playableIds.size > 0) return;
    const [drawn, ...rest] = boneyard;
    playTileClack();
    setPlayerHand((prev) => [...prev, drawn]);
    setBoneyard(rest);
    setStatus(`Drew ${drawn.a}|${drawn.b} from the boneyard.`);
  };

  const passTurn = () => {
    if (turn !== "player" || winner || boneyard.length > 0 || playableIds.size > 0) return;
    const nextPasses = consecutivePasses + 1;
    setConsecutivePasses(nextPasses);
    if (nextPasses >= 2) {
      resolveBlocked(playerHand, aiHand);
    } else {
      setTurn("ai");
      setStatus("You passed. AI's turn.");
    }
  };

  // AI Turn
  useEffect(() => {
    if (turn !== "ai" || winner) return;
    const timer = setTimeout(() => {
      let hand = [...aiHand];
      let yard = [...boneyard];
      const lEnd = chain.length > 0 ? chain[0].left : null;
      const rEnd = chain.length > 0 ? chain[chain.length - 1].right : null;

      const findMove = (h: Domino[]) => {
        const candidates: Array<{ tile: Domino; side: "left" | "right"; score: number }> = [];
        for (const t of h) {
          const isDbl = t.a === t.b ? 6 : 0;
          if (lEnd === null) {
            candidates.push({ tile: t, side: "right", score: t.a + t.b + isDbl });
          } else {
            if (t.a === lEnd || t.b === lEnd) {
              candidates.push({ tile: t, side: "left", score: t.a + t.b + isDbl });
            }
            if (t.a === rEnd || t.b === rEnd) {
              candidates.push({ tile: t, side: "right", score: t.a + t.b + isDbl });
            }
          }
        }
        candidates.sort((x, y) => y.score - x.score);
        return candidates[0] || null;
      };

      let move = findMove(hand);
      while (!move && yard.length > 0) {
        hand.push(yard[0]);
        yard = yard.slice(1);
        move = findMove(hand);
      }

      if (yard.length !== boneyard.length) {
        setBoneyard(yard);
        setAiHand(hand);
      }

      if (move) {
        placeOnChain(move.tile, move.side, "ai", playerHand, hand, chain);
      } else {
        const nextPasses = consecutivePasses + 1;
        setConsecutivePasses(nextPasses);
        if (nextPasses >= 2) {
          resolveBlocked(playerHand, hand);
        } else {
          setTurn("player");
          setStatus("AI has no match and passes. Your turn!");
        }
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [turn, winner, aiHand, boneyard, chain, consecutivePasses, playerHand, placeOnChain, resolveBlocked]);

  return (
    <div className="space-y-4" dir="ltr">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Ivory Dominoes · Double-Six · {chips.toLocaleString()} VIP Chips
          </p>
          <p className="mt-0.5 text-xs text-[#D7E3EF]">{status}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[#C6D5E4]">
            AI: <strong className="text-[#FFF3C4]">{aiHand.length}</strong> · Boneyard:{" "}
            <strong className="text-[#FFD147]">{boneyard.length}</strong>
          </span>
          <button
            type="button"
            onClick={startNewGame}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full gold-frame px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Set
          </button>
        </div>
      </div>

      {/* Felt Domino Table */}
      <div className="rounded-[24px] gold-frame p-[3px] shadow-[0_22px_50px_rgba(0,0,0,0.75)]">
        <div className="okey-felt space-y-5 rounded-[21px] p-3.5 sm:p-5">
          {/* AI hidden tiles row */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {aiHand.map((t) => (
              <div
                key={t.id}
                className="flex h-8 w-5 items-center justify-center rounded border border-[#D4AF37]/40 bg-[#141820] shadow-md"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]/60" />
              </div>
            ))}
          </div>

          {/* Open Ends Indicator */}
          {chain.length > 0 ? (
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2E4BE]">
              <span>Left End: {leftEnd}</span>
              <span>Chain: {chain.length} / 28</span>
              <span>Right End: {rightEnd}</span>
            </div>
          ) : null}

          {/* Chain Area */}
          <div
            ref={chainScrollRef}
            className="flex min-h-[150px] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/25 bg-black/20 p-3 sm:min-h-[180px] sm:p-5"
          >
            {chain.length === 0 ? (
              <p className="text-center text-xs font-medium text-[#d8e8dc]">
                Tap any ivory domino below to start the chain
              </p>
            ) : (
              <>
                {selectedTile && canMatchEnd(selectedTile, leftEnd) ? (
                  <button
                    type="button"
                    onClick={() => placeOnChain(selectedTile, "left", "player", playerHand, aiHand, chain)}
                    className="inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-lg border-2 border-dashed border-[#FFD147] bg-[#FFD147]/20 px-2.5 text-[10px] font-bold uppercase text-[#FFF3C4] animate-pulse"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Left ({leftEnd})
                  </button>
                ) : null}

                {chain.map((placed) => (
                  <DominoPiece
                    key={placed.id}
                    first={placed.left}
                    second={placed.right}
                    orientation={placed.isDouble ? "vertical" : "horizontal"}
                    size="sm"
                    ariaLabel={`Domino ${placed.left} by ${placed.right}`}
                  />
                ))}

                {selectedTile && canMatchEnd(selectedTile, rightEnd) ? (
                  <button
                    type="button"
                    onClick={() => placeOnChain(selectedTile, "right", "player", playerHand, aiHand, chain)}
                    className="inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-lg border-2 border-dashed border-[#FFD147] bg-[#FFD147]/20 px-2.5 text-[10px] font-bold uppercase text-[#FFF3C4] animate-pulse"
                  >
                    Right ({rightEnd})
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </>
            )}
          </div>

          {/* Player Action Bar & Hand */}
          <div className="space-y-3">
            {turn === "player" && !winner && playableIds.size === 0 ? (
              <div className="flex justify-center gap-2">
                {boneyard.length > 0 ? (
                  <button
                    type="button"
                    onClick={drawFromBoneyard}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Draw from Boneyard ({boneyard.length})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={passTurn}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#FFD147] bg-[#071b2e] px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFD147]"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    Pass Turn
                  </button>
                )}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {playerHand.map((tile) => (
                <DominoPiece
                  key={tile.id}
                  first={tile.a}
                  second={tile.b}
                  orientation="vertical"
                  size="md"
                  selected={selectedId === tile.id}
                  playable={playableIds.has(tile.id)}
                  onClick={() => handlePlayerTileClick(tile)}
                  ariaLabel={`Play domino ${tile.a} by ${tile.b}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
