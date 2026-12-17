import { useEffect, useState } from "react";
import { ArrowDownUp, Layers, Plus, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playCardFlip, playWinFanfare } from "@/lib/soundFx";

type Suit = "S" | "H" | "D" | "C" | "J";
interface RCard {
  id: string;
  suit: Suit;
  rank: number; // 1..13, 0 for Joker
  isJoker?: boolean;
}

const SUIT_SYM: Record<Suit, string> = { S: "♠", H: "♥", D: "♦", C: "♣", J: "★" };

function rankTxt(r: number, joker?: boolean) {
  if (joker) return "JOK";
  if (r === 1) return "A";
  if (r === 11) return "J";
  if (r === 12) return "Q";
  if (r === 13) return "K";
  return String(r);
}

// Authentic 106-card Remi deck: 2x52 + 2 Jokers
function build106Deck(): RCard[] {
  const deck: RCard[] = [];
  const suits: Suit[] = ["S", "H", "D", "C"];
  for (let d = 0; d < 2; d++) {
    for (const suit of suits) {
      for (let rank = 1; rank <= 13; rank++) {
        deck.push({ id: `${d}-${suit}-${rank}`, suit, rank });
      }
    }
  }
  deck.push({ id: "joker-1", suit: "J", rank: 0, isJoker: true });
  deck.push({ id: "joker-2", suit: "J", rank: 0, isJoker: true });

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function isValidMeld(cards: RCard[]): boolean {
  if (cards.length < 3) return false;
  const nonJokers = cards.filter((c) => !c.isJoker);
  const jokers = cards.length - nonJokers.length;
  if (nonJokers.length === 0) return false;

  // Check Set: same rank, distinct suits, length <= 4
  if (cards.length <= 4) {
    const rank = nonJokers[0].rank;
    const suits = new Set(nonJokers.map((c) => c.suit));
    if (nonJokers.every((c) => c.rank === rank) && suits.size === nonJokers.length) {
      return true;
    }
  }

  // Check Run: same suit, consecutive ranks (Ace can be low or high)
  const suit = nonJokers[0].suit;
  if (!nonJokers.every((c) => c.suit === suit)) return false;

  const trySequence = (ranks: number[]) => {
    const sorted = [...ranks].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === sorted[i - 1]) return false;
    }
    const gaps = sorted[sorted.length - 1] - sorted[0] + 1 - sorted.length;
    return gaps <= jokers;
  };

  const baseRanks = nonJokers.map((c) => c.rank);
  if (trySequence(baseRanks)) return true;
  if (baseRanks.includes(1)) {
    const highAce = baseRanks.map((r) => (r === 1 ? 14 : r));
    if (trySequence(highAce)) return true;
  }
  return false;
}

function findBestMeldInHand(hand: RCard[]): RCard[] | null {
  // Check sets first
  const byRank = new Map<number, RCard[]>();
  for (const c of hand) {
    if (c.isJoker) continue;
    const arr = byRank.get(c.rank) || [];
    if (!arr.some((x) => x.suit === c.suit)) arr.push(c);
    byRank.set(c.rank, arr);
  }
  for (const arr of byRank.values()) {
    if (arr.length >= 3) return arr.slice(0, 4);
  }
  // Check runs
  for (const suit of ["S", "H", "D", "C"] as Suit[]) {
    const suited = hand.filter((c) => c.suit === suit).sort((a, b) => a.rank - b.rank);
    const dedup: RCard[] = [];
    for (const c of suited) {
      if (!dedup.some((x) => x.rank === c.rank)) dedup.push(c);
    }
    for (let i = 0; i < dedup.length; i++) {
      const run: RCard[] = [dedup[i]];
      for (let j = i + 1; j < dedup.length; j++) {
        if (dedup[j].rank === run[run.length - 1].rank + 1) run.push(dedup[j]);
        else break;
      }
      if (run.length >= 3) return run;
    }
  }
  return null;
}

export default function RummyGame() {
  const { adjust } = useVipChips();
  const [stock, setStock] = useState<RCard[]>([]);
  const [discard, setDiscard] = useState<RCard[]>([]);
  const [playerHand, setPlayerHand] = useState<RCard[]>([]);
  const [aiHand, setAiHand] = useState<RCard[]>([]);
  const [tableMelds, setTableMelds] = useState<RCard[][]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [turn, setTurn] = useState<"player" | "ai">("player");
  const [hasDrawn, setHasDrawn] = useState(false);
  const [winner, setWinner] = useState<"player" | "ai" | null>(null);
  const [status, setStatus] = useState("Draw from Stock or Discard to begin.");
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [discardHover, setDiscardHover] = useState(false);

  const newGame = () => {
    const deck = build106Deck();
    const p = deck.slice(0, 14);
    const a = deck.slice(14, 28);
    const firstDiscard = deck[28];
    const rest = deck.slice(29);
    setPlayerHand(p);
    setAiHand(a);
    setDiscard([firstDiscard]);
    setStock(rest);
    setTableMelds([]);
    setSelected([]);
    setTurn("player");
    setHasDrawn(false);
    setWinner(null);
    setStatus("106-card Remi dealt (14 cards each). Draw from Stock or Discard!");
  };

  useEffect(() => {
    newGame();
  }, []);

  const sortHand = (by: "rank" | "suit") => {
    setPlayerHand((prev) =>
      [...prev].sort((a, b) => {
        if (a.isJoker) return 1;
        if (b.isJoker) return -1;
        if (by === "suit") {
          return a.suit === b.suit ? a.rank - b.rank : a.suit.localeCompare(b.suit);
        }
        return a.rank === b.rank ? a.suit.localeCompare(b.suit) : a.rank - b.rank;
      })
    );
  };

  const drawFromStock = () => {
    if (turn !== "player" || hasDrawn || winner) return;
    let curStock = [...stock];
    let curDiscard = [...discard];
    if (curStock.length === 0 && curDiscard.length > 1) {
      const top = curDiscard.pop()!;
      curStock = curDiscard.reverse();
      curDiscard = [top];
    }
    if (curStock.length === 0) return;
    const card = curStock[0];
    setStock(curStock.slice(1));
    setDiscard(curDiscard);
    setPlayerHand((prev) => [...prev, card]);
    setHasDrawn(true);
    playCardFlip();
    setStatus("Card drawn! Select melds to lay down, or select 1 card to discard.");
  };

  const drawFromDiscard = () => {
    if (turn !== "player" || hasDrawn || winner || discard.length === 0) return;
    const top = discard[discard.length - 1];
    setDiscard((prev) => prev.slice(0, -1));
    setPlayerHand((prev) => [...prev, top]);
    setHasDrawn(true);
    playCardFlip();
    setStatus(`Picked ${rankTxt(top.rank, top.isJoker)}${SUIT_SYM[top.suit]} from Discard. Meld or discard 1 card.`);
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const layMeld = () => {
    if (turn !== "player" || !hasDrawn || winner) {
      toast.error("Draw a card first on your turn.");
      return;
    }
    const chosen = playerHand.filter((c) => selected.includes(c.id));
    if (!isValidMeld(chosen)) {
      toast.error("Select a valid Set (3–4 same rank) or Run (3+ consecutive same suit).");
      return;
    }
    if (playerHand.length - chosen.length < 1) {
      toast.error("Keep at least 1 card to discard, or discard your final card!");
      return;
    }
    setTableMelds((prev) => [...prev, chosen]);
    setPlayerHand((prev) => prev.filter((c) => !selected.includes(c.id)));
    setSelected([]);
    toast.success("Meld laid on the table!");
  };

  const layOffOntoMeld = (meldIndex: number) => {
    if (turn !== "player" || !hasDrawn || winner || selected.length !== 1) return;
    const card = playerHand.find((c) => c.id === selected[0]);
    if (!card) return;
    const candidate = [...tableMelds[meldIndex], card];
    if (!isValidMeld(candidate)) {
      toast.error("That card does not extend this meld.");
      return;
    }
    if (playerHand.length <= 1) {
      // Going out by laying off final card!
      setTableMelds((prev) => prev.map((m, i) => (i === meldIndex ? candidate : m)));
      setPlayerHand([]);
      setSelected([]);
      setWinner("player");
      adjust(350);
      setStatus("REMI! You emptied your hand and earned +350 VIP Chips!");
      toast.success("REMI Victory! +350 VIP Chips");
      return;
    }
    setTableMelds((prev) => prev.map((m, i) => (i === meldIndex ? candidate : m)));
    setPlayerHand((prev) => prev.filter((c) => c.id !== card.id));
    setSelected([]);
    toast.success("Card laid off!");
  };

  const discardCardById = (cardId: string) => {
    if (turn !== "player" || !hasDrawn || winner) return;
    const card = playerHand.find((c) => c.id === cardId);
    if (!card) return;
    const remaining = playerHand.filter((c) => c.id !== card.id);
    setPlayerHand(remaining);
    setDiscard((prev) => [...prev, card]);
    setSelected((prev) => prev.filter((id) => id !== card.id));
    playCardFlip();

    if (remaining.length === 0) {
      setWinner("player");
      adjust(350);
      playWinFanfare();
      setStatus("REMI! You closed the hand and earned +350 VIP Chips!");
      toast.success("REMI Victory! +350 VIP Chips");
    } else {
      setTurn("ai");
      setHasDrawn(false);
      setStatus("AI is thinking…");
    }
  };

  const discardSelected = () => {
    if (turn !== "player" || !hasDrawn || winner) {
      toast.error("Draw a card first before discarding.");
      return;
    }
    if (selected.length !== 1) {
      toast.error("Select exactly 1 card to discard.");
      return;
    }
    discardCardById(selected[0]);
  };

  const reorderHand = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setPlayerHand((prev) => {
      const fromIdx = prev.findIndex((c) => c.id === fromId);
      const toIdx = prev.findIndex((c) => c.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    playCardFlip();
  };

  // AI Turn
  useEffect(() => {
    if (turn !== "ai" || winner) return;
    const timer = setTimeout(() => {
      let hand = [...aiHand];
      let curStock = [...stock];
      let curDiscard = [...discard];
      let curMelds = [...tableMelds];

      const topDiscard = curDiscard[curDiscard.length - 1];
      let drewDiscard = false;
      if (topDiscard) {
        const testHand = [...hand, topDiscard];
        if (findBestMeldInHand(testHand)) {
          hand = testHand;
          curDiscard = curDiscard.slice(0, -1);
          drewDiscard = true;
        }
      }
      if (!drewDiscard) {
        if (curStock.length === 0 && curDiscard.length > 1) {
          const top = curDiscard.pop()!;
          curStock = curDiscard.reverse();
          curDiscard = [top];
        }
        if (curStock.length > 0) {
          hand.push(curStock[0]);
          curStock = curStock.slice(1);
        }
      }

      // Lay down any valid melds while keeping >= 1 card
      let meldedCount = 0;
      while (hand.length >= 4) {
        const found = findBestMeldInHand(hand);
        if (!found || hand.length - found.length < 1) break;
        curMelds.push(found);
        const ids = new Set(found.map((c) => c.id));
        hand = hand.filter((c) => !ids.has(c.id));
        meldedCount++;
      }

      // Discard highest non-joker card
      hand.sort((a, b) => (a.isJoker ? -1 : b.isJoker ? 1 : a.rank - b.rank));
      const disc = hand.pop()!;
      curDiscard.push(disc);

      setAiHand(hand);
      setStock(curStock);
      setDiscard(curDiscard);
      setTableMelds(curMelds);

      if (hand.length === 0) {
        setWinner("ai");
        setStatus("AI declared Remi! Deal a fresh 106-card hand.");
      } else {
        setTurn("player");
        setHasDrawn(false);
        setStatus(
          `AI ${drewDiscard ? "took Discard" : "drew Stock"}${
            meldedCount > 0 ? `, laid ${meldedCount} meld(s)` : ""
          }, and discarded ${rankTxt(disc.rank, disc.isJoker)}${SUIT_SYM[disc.suit]}. Your turn!`
        );
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [turn, winner, aiHand, stock, discard, tableMelds]);

  const topDiscard = discard[discard.length - 1];

  const renderCard = (c: RCard, isSel: boolean, onClick?: () => void, compact = false) => {
    const red = c.suit === "H" || c.suit === "D";
    return (
      <button
        key={c.id}
        type="button"
        onClick={onClick}
        className={`flex flex-col items-center justify-between rounded-lg border font-bold shadow transition-transform ${
          compact ? "h-12 w-8 p-1 text-[10px]" : "h-16 w-11 p-1.5 text-xs sm:h-[74px] sm:w-12"
        } ${
          c.isJoker
            ? "border-[#FFD147] bg-[#1a2b44] text-[#FFD147]"
            : `bg-[#fffdf5] ${red ? "text-rose-700" : "text-slate-900"} border-slate-300`
        } ${isSel ? "-translate-y-2 ring-2 ring-[#FFD147]" : "hover:-translate-y-0.5"}`}
      >
        <span className="self-start leading-none">{rankTxt(c.rank, c.isJoker)}</span>
        <span className={compact ? "text-xs" : "text-base"}>{SUIT_SYM[c.suit]}</span>
      </button>
    );
  };

  return (
    <div className="space-y-4" dir="ltr">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Professional Rummy / Remi · 106 Cards · AI has {aiHand.length} cards
          </p>
          <p className="mt-0.5 text-xs text-[#D7E3EF]">{status}</p>
        </div>
        <button
          type="button"
          onClick={newGame}
          className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Deal
        </button>
      </div>

      {/* Table */}
      <div className="rounded-[24px] gold-frame p-[2px]">
        <div className="space-y-5 rounded-[22px] bg-[radial-gradient(ellipse_at_center,#0e3354_0%,#051324_100%)] p-4 sm:p-5">
          {/* Stock & Discard */}
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={drawFromStock}
              disabled={turn !== "player" || hasDrawn || !!winner}
              className="flex h-20 w-14 flex-col items-center justify-center rounded-xl border-2 border-[#FFD147] bg-[#0a233d] text-center shadow-lg transition-transform hover:scale-105 disabled:opacity-50"
            >
              <Layers className="h-5 w-5 text-[#FFD147]" />
              <span className="mt-1 text-[9px] font-bold uppercase text-[#FFF3C4]">Stock</span>
              <span className="text-[9px] text-[#9FB3C8]">{stock.length}</span>
            </button>

            <button
              type="button"
              onClick={drawFromDiscard}
              onDragOver={(e) => {
                if (turn === "player" && hasDrawn && !winner && dragId) {
                  e.preventDefault();
                  setDiscardHover(true);
                }
              }}
              onDragLeave={() => setDiscardHover(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDiscardHover(false);
                if (dragId && turn === "player" && hasDrawn && !winner) {
                  discardCardById(dragId);
                }
                setDragId(null);
                setDragOverId(null);
              }}
              disabled={!discardHover && (turn !== "player" || (hasDrawn && !dragId) || !!winner || (!topDiscard && !dragId))}
              className={`flex flex-col items-center gap-1 rounded-xl p-1 transition-all disabled:opacity-60 ${
                discardHover ? "ring-2 ring-[#FFD147] bg-[#FFD147]/20 scale-105" : ""
              }`}
            >
              {topDiscard ? (
                renderCard(topDiscard, false)
              ) : (
                <div className="flex h-16 w-11 items-center justify-center rounded-lg border border-dashed border-[#7E93AB] text-[9px] text-[#7E93AB]">
                  Empty
                </div>
              )}
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#9FB3C8]">
                Discard ({discard.length})
              </span>
            </button>
          </div>

          {/* Table Melds */}
          <div className="min-h-[84px] rounded-2xl border border-[rgba(255,209,71,0.22)] bg-[#051324]/60 p-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#7E93AB]">
              Table Melds {selected.length === 1 && hasDrawn ? "(Tap a meld to lay off your selected card)" : ""}
            </p>
            {tableMelds.length === 0 ? (
              <p className="text-center text-xs text-[#7E93AB]">No melds on table yet</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {tableMelds.map((meld, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => layOffOntoMeld(idx)}
                    className="flex gap-0.5 rounded-xl border border-[rgba(255,209,71,0.28)] bg-[#071b2e] p-1.5 hover:border-[#FFD147]"
                  >
                    {meld.map((c) => renderCard(c, false, undefined, true))}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Player Hand & Actions */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => sortHand("rank")}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[rgba(255,209,71,0.35)] px-3 text-[10px] font-bold uppercase text-[#F2E4BE]"
                >
                  <ArrowDownUp className="h-3 w-3 text-[#FFD147]" />
                  Sort Rank
                </button>
                <button
                  type="button"
                  onClick={() => sortHand("suit")}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[rgba(255,209,71,0.35)] px-3 text-[10px] font-bold uppercase text-[#F2E4BE]"
                >
                  <ArrowDownUp className="h-3 w-3 text-[#FFD147]" />
                  Sort Suit
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={layMeld}
                  disabled={turn !== "player" || !hasDrawn || selected.length < 3}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[#FFD147] px-3.5 text-[10px] font-bold uppercase text-[#FFD147] disabled:opacity-40"
                >
                  <Plus className="h-3 w-3" />
                  Lay Meld ({selected.length})
                </button>
                <button
                  type="button"
                  onClick={discardSelected}
                  disabled={turn !== "player" || !hasDrawn || selected.length !== 1}
                  className="inline-flex h-8 items-center gap-1 rounded-full gold-frame px-4 text-[10px] font-bold uppercase text-[#051324] disabled:opacity-40"
                >
                  <Sparkles className="h-3 w-3" />
                  Discard
                </button>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {playerHand.map((c) => {
                const isDragging = dragId === c.id;
                const isOver = dragOverId === c.id && dragId !== c.id;
                return (
                  <div
                    key={c.id}
                    draggable
                    onDragStart={(e) => {
                      setDragId(c.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragId && dragId !== c.id) setDragOverId(c.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverId === c.id) setDragOverId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragId) reorderHand(dragId, c.id);
                      setDragId(null);
                      setDragOverId(null);
                    }}
                    onDragEnd={() => {
                      setDragId(null);
                      setDragOverId(null);
                      setDiscardHover(false);
                    }}
                    className={`cursor-grab active:cursor-grabbing rounded-lg transition-all ${
                      isDragging ? "opacity-45 scale-95" : ""
                    } ${isOver ? "ring-2 ring-[#FFD147] translate-x-1" : ""}`}
                    title="Click to select or drag to reorder"
                  >
                    {renderCard(c, selected.includes(c.id), () => toggleSelect(c.id))}
                  </div>
                );
              })}
            </div>
            <p className="text-center text-[10px] text-[#9FB3C8]">
              Tip: Drag cards to arrange your hand or drop a card directly onto Discard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
