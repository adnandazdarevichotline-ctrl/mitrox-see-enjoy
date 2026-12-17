import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";

interface BCard {
  suit: "♠" | "♥" | "♦" | "♣";
  label: string;
  val: number; // baccarat point value 0..9
}

type BetTarget = "player" | "banker" | "tie";

const SUITS: Array<BCard["suit"]> = ["♠", "♥", "♦", "♣"];

function drawCard(): BCard {
  const suit = SUITS[Math.floor(Math.random() * 4)];
  const r = Math.floor(Math.random() * 13) + 1;
  const label = r === 1 ? "A" : r === 11 ? "J" : r === 12 ? "Q" : r === 13 ? "K" : String(r);
  const val = r >= 10 ? 0 : r;
  return { suit, label, val };
}

function handTotal(cards: BCard[]) {
  return cards.reduce((sum, c) => sum + c.val, 0) % 10;
}

export default function BaccaratGame() {
  const { chips, adjust } = useVipChips();
  const [chipSize, setChipSize] = useState(100);
  const [bets, setBets] = useState<Record<BetTarget, number>>({ player: 0, banker: 0, tie: 0 });
  const [playerCards, setPlayerCards] = useState<BCard[]>([]);
  const [bankerCards, setBankerCards] = useState<BCard[]>([]);
  const [outcome, setOutcome] = useState<string>("Place virtual VIP chips on Punto, Banco, or Égalité.");
  const [road, setRoad] = useState<Array<"P" | "B" | "T">>(["B", "P", "B", "B", "P", "T", "P"]);

  const totalBet = bets.player + bets.banker + bets.tie;

  const placeChip = (target: BetTarget) => {
    if (totalBet + chipSize > chips) {
      toast.error("Not enough virtual VIP chips — refill for free above.");
      return;
    }
    setBets((prev) => ({ ...prev, [target]: prev[target] + chipSize }));
  };

  const clearBets = () => setBets({ player: 0, banker: 0, tie: 0 });

  const dealHand = () => {
    if (totalBet <= 0) {
      toast.error("Place at least one virtual VIP chip first.");
      return;
    }
    if (totalBet > chips) {
      toast.error("Bet exceeds your VIP chips balance.");
      return;
    }

    adjust(-totalBet);

    const p: BCard[] = [drawCard(), drawCard()];
    const b: BCard[] = [drawCard(), drawCard()];
    let pTot = handTotal(p);
    let bTot = handTotal(b);

    // Authentic Punto Banco natural & 3rd-card drawing rules
    if (pTot < 8 && bTot < 8) {
      let pThird: BCard | null = null;
      if (pTot <= 5) {
        pThird = drawCard();
        p.push(pThird);
        pTot = handTotal(p);
      }

      if (!pThird) {
        if (bTot <= 5) {
          b.push(drawCard());
          bTot = handTotal(b);
        }
      } else {
        const pv = pThird.val;
        const bankerDraws =
          bTot <= 2 ||
          (bTot === 3 && pv !== 8) ||
          (bTot === 4 && pv >= 2 && pv <= 7) ||
          (bTot === 5 && pv >= 4 && pv <= 7) ||
          (bTot === 6 && (pv === 6 || pv === 7));
        if (bankerDraws) {
          b.push(drawCard());
          bTot = handTotal(b);
        }
      }
    }

    setPlayerCards(p);
    setBankerCards(b);

    let winner: "P" | "B" | "T" = "T";
    if (pTot > bTot) winner = "P";
    else if (bTot > pTot) winner = "B";

    let payout = 0;
    if (winner === "P") {
      payout += bets.player * 2;
    } else if (winner === "B") {
      payout += Math.floor(bets.banker * 1.95);
    } else {
      payout += bets.tie * 9 + bets.player + bets.banker; // Tie pushes Punto/Banco bets
    }

    if (payout > 0) adjust(payout);
    const net = payout - totalBet;

    setRoad((prev) => [winner, ...prev].slice(0, 14));
    const winLabel = winner === "P" ? "Punto (Player)" : winner === "B" ? "Banco (Banker)" : "Égalité (Tie)";
    setOutcome(
      `${winLabel} wins (${pTot} vs ${bTot}). ${
        net > 0 ? `+${net} VIP Chips!` : net === 0 ? "Push." : "Next hand awaits."
      }`
    );
  };

  const renderCard = (c: BCard, idx: number) => {
    const red = c.suit === "♥" || c.suit === "♦";
    return (
      <div
        key={idx}
        className={`flex h-20 w-14 flex-col justify-between rounded-xl border-2 border-[#FFD147] bg-[#fffdf5] p-1.5 font-bold shadow-lg ${
          red ? "text-rose-700" : "text-slate-900"
        }`}
      >
        <span className="text-xs leading-none">{c.label}</span>
        <span className="self-center text-xl leading-none">{c.suit}</span>
        <span className="self-end text-xs leading-none">{c.label}</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Baccarat Punto Banco · {chips.toLocaleString()} VIP Chips
          </p>
          <p className="mt-0.5 text-xs text-[#D7E3EF]">{outcome}</p>
        </div>

        <div className="flex items-center gap-1.5">
          {road.map((r, i) => (
            <span
              key={i}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black ${
                r === "P"
                  ? "bg-sky-500/30 text-sky-200 border border-sky-400/50"
                  : r === "B"
                    ? "bg-amber-500/30 text-[#FFD147] border border-[#FFD147]/60"
                    : "bg-emerald-500/30 text-emerald-200 border border-emerald-400/50"
              }`}
            >
              {r}
            </span>
          ))}
        </div>
      </div>

      {/* Salon Felt */}
      <div className="rounded-[24px] gold-frame p-[2px]">
        <div className="rounded-[22px] bg-[radial-gradient(ellipse_at_center,#0f3556_0%,#051324_100%)] p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[rgba(255,209,71,0.25)] bg-[#051324]/60 p-4 text-center">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                Punto (Player) {playerCards.length > 0 ? `· ${handTotal(playerCards)}` : ""}
              </p>
              <div className="mt-3 flex min-h-[84px] items-center justify-center gap-2">
                {playerCards.length === 0 ? (
                  <span className="text-xs text-[#7E93AB]">Cards ready</span>
                ) : (
                  playerCards.map(renderCard)
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[rgba(255,209,71,0.25)] bg-[#051324]/60 p-4 text-center">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#FFD147]">
                Banco (Banker) {bankerCards.length > 0 ? `· ${handTotal(bankerCards)}` : ""}
              </p>
              <div className="mt-3 flex min-h-[84px] items-center justify-center gap-2">
                {bankerCards.length === 0 ? (
                  <span className="text-xs text-[#7E93AB]">Cards ready</span>
                ) : (
                  bankerCards.map(renderCard)
                )}
              </div>
            </div>
          </div>

          {/* Betting Spots */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {(
              [
                { id: "player", label: "Punto", sub: "1 : 1" },
                { id: "tie", label: "Égalité", sub: "8 : 1" },
                { id: "banker", label: "Banco", sub: "0.95 : 1" },
              ] as const
            ).map((spot) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => placeChip(spot.id)}
                className="rounded-2xl border border-[rgba(255,209,71,0.35)] bg-[#071b2e]/90 p-3 text-center transition-all hover:border-[#FFD147] hover:bg-[#0b2742]"
              >
                <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#FFF3C4] sm:text-sm">
                  {spot.label}
                </p>
                <p className="text-[10px] text-[#9FB3C8]">{spot.sub}</p>
                <p className="mt-1.5 font-mono text-xs font-bold text-[#FFD147]">
                  {bets[spot.id].toLocaleString()}
                </p>
              </button>
            ))}
          </div>

          {/* Chip Selector & Deal */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[50, 100, 250, 500, 1000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setChipSize(v)}
                  className={`h-9 w-11 rounded-full text-[10px] font-black transition-transform ${
                    chipSize === v
                      ? "gold-frame text-[#051324] scale-105 shadow-[0_0_16px_rgba(255,209,71,0.45)]"
                      : "border border-[rgba(255,209,71,0.35)] bg-[#051324] text-[#F2E4BE]"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearBets}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[rgba(255,209,71,0.35)] px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F2E4BE]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#FFD147]" />
                Clear
              </button>
              <button
                type="button"
                onClick={dealHand}
                className="inline-flex h-10 items-center gap-1.5 rounded-full gold-frame px-6 text-[10px] font-bold uppercase tracking-[0.18em] text-[#051324]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Deal ({totalBet})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
