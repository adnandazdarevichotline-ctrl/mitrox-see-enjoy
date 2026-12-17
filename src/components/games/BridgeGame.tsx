import { useEffect, useMemo, useState } from "react";
import { Crown, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";

type Suit = "S" | "H" | "D" | "C";
type Seat = "N" | "E" | "S" | "W";
type Denom = "C" | "D" | "H" | "S" | "NT";

interface Card {
  id: string;
  suit: Suit;
  rank: number; // 2..14 (14 = A)
}

interface Bid {
  seat: Seat;
  type: "pass" | "bid";
  level?: number;
  denom?: Denom;
}

const SUIT_SYM: Record<Suit, string> = { S: "♠", H: "♥", D: "♦", C: "♣" };
const DENOM_SYM: Record<Denom, string> = { C: "♣", D: "♦", H: "♥", S: "♠", NT: "NT" };
const SUIT_ORDER: Suit[] = ["S", "H", "D", "C"];
const DENOM_ORDER: Denom[] = ["C", "D", "H", "S", "NT"];
const SEATS: Seat[] = ["S", "W", "N", "E"];
const SEAT_LABEL: Record<Seat, string> = {
  S: "You (South)",
  W: "West (AI)",
  N: "Partner (North)",
  E: "East (AI)",
};

function rankLabel(r: number): string {
  if (r === 14) return "A";
  if (r === 13) return "K";
  if (r === 12) return "Q";
  if (r === 11) return "J";
  return String(r);
}

function isRedSuit(s: Suit) {
  return s === "H" || s === "D";
}

function makeDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUIT_ORDER) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ id: `${suit}${rank}`, suit, rank });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function sortHand(hand: Card[]): Card[] {
  return [...hand].sort((a, b) => {
    const si = SUIT_ORDER.indexOf(a.suit) - SUIT_ORDER.indexOf(b.suit);
    if (si !== 0) return si;
    return b.rank - a.rank;
  });
}

function hcp(hand: Card[]): number {
  return hand.reduce((acc, c) => acc + Math.max(0, c.rank - 10), 0);
}

function suitCounts(hand: Card[]): Record<Suit, number> {
  const counts: Record<Suit, number> = { S: 0, H: 0, D: 0, C: 0 };
  for (const c of hand) counts[c.suit]++;
  return counts;
}

function bidRankValue(level: number, denom: Denom): number {
  return (level - 1) * 5 + DENOM_ORDER.indexOf(denom);
}

function nextSeat(s: Seat): Seat {
  return SEATS[(SEATS.indexOf(s) + 1) % 4];
}

function aiChooseBid(hand: Card[], highest: { level: number; denom: Denom } | null, seat: Seat, history: Bid[]): Bid {
  const points = hcp(hand);
  const counts = suitCounts(hand);
  const bestSuit = (["S", "H", "D", "C"] as Suit[]).sort((a, b) => counts[b] - counts[a])[0];
  const partner: Seat = seat === "N" ? "S" : seat === "S" ? "N" : seat === "E" ? "W" : "E";
  const partnerBids = history.filter((b) => b.seat === partner && b.type === "bid");

  const minNext = highest ? bidRankValue(highest.level, highest.denom) + 1 : 0;

  let desiredLevel = 0;
  let desiredDenom: Denom = "NT";

  if (!highest) {
    if (points >= 12) {
      desiredLevel = 1;
      if (points >= 15 && points <= 17 && Object.values(counts).every((v) => v >= 2 && v <= 4)) {
        desiredDenom = "NT";
      } else {
        desiredDenom = bestSuit;
      }
    }
  } else if (partnerBids.length > 0 && highest.level <= 3) {
    const pLast = partnerBids[partnerBids.length - 1];
    if (pLast.denom && pLast.denom !== "NT" && counts[pLast.denom as Suit] >= 3 && points >= 7) {
      desiredLevel = highest.level + (points >= 12 ? 2 : 1);
      desiredDenom = pLast.denom;
    } else if (points >= 11 && highest.level < 3) {
      desiredLevel = highest.level + 1;
      desiredDenom = "NT";
    }
  } else if (points >= 14 && highest.level === 1) {
    desiredLevel = 2;
    desiredDenom = counts[bestSuit] >= 5 ? bestSuit : "NT";
  }

  if (desiredLevel >= 1 && desiredLevel <= 5) {
    const val = bidRankValue(desiredLevel, desiredDenom);
    if (val >= minNext) {
      return { seat, type: "bid", level: desiredLevel, denom: desiredDenom };
    }
    if (desiredLevel < 4) {
      const bump = desiredLevel + 1;
      if (bidRankValue(bump, desiredDenom) >= minNext && points >= 13) {
        return { seat, type: "bid", level: bump, denom: desiredDenom };
      }
    }
  }

  return { seat, type: "pass" };
}

function chooseAiCard(hand: Card[], trick: Array<{ seat: Seat; card: Card }>, trump: Denom): Card {
  const ledSuit = trick[0]?.card.suit;
  const legal = ledSuit && hand.some((c) => c.suit === ledSuit)
    ? hand.filter((c) => c.suit === ledSuit)
    : hand;

  if (trick.length === 0) {
    const sorted = [...legal].sort((a, b) => b.rank - a.rank);
    return sorted[0];
  }

  // Try to win cheaply if needed, else shed lowest
  const trumpSuit = trump === "NT" ? null : (trump as Suit);
  const currentWin = trick.reduce((best, play) => {
    const bTrump = trumpSuit && best.card.suit === trumpSuit;
    const pTrump = trumpSuit && play.card.suit === trumpSuit;
    if (pTrump && !bTrump) return play;
    if (!pTrump && bTrump) return best;
    if (play.card.suit === best.card.suit && play.card.rank > best.card.rank) return play;
    return best;
  }, trick[0]);

  const winning = legal.filter((c) => {
    if (trumpSuit && c.suit === trumpSuit && currentWin.card.suit !== trumpSuit) return true;
    return c.suit === currentWin.card.suit && c.rank > currentWin.card.rank;
  });

  if (winning.length > 0) {
    return [...winning].sort((a, b) => a.rank - b.rank)[0];
  }
  return [...legal].sort((a, b) => a.rank - b.rank)[0];
}

export default function BridgeGame() {
  const { chips, adjust } = useVipChips();
  const [hands, setHands] = useState<Record<Seat, Card[]>>({ N: [], E: [], S: [], W: [] });
  const [phase, setPhase] = useState<"bidding" | "playing" | "done">("bidding");
  const [turn, setTurn] = useState<Seat>("S");
  const [bids, setBids] = useState<Bid[]>([]);
  const [contract, setContract] = useState<{ level: number; denom: Denom; declarer: Seat } | null>(null);
  const [trick, setTrick] = useState<Array<{ seat: Seat; card: Card }>>([]);
  const [nsTricks, setNsTricks] = useState(0);
  const [ewTricks, setEwTricks] = useState(0);
  const [statusText, setStatusText] = useState("Your bid — open or pass.");

  const dealNew = () => {
    const d = makeDeck();
    setHands({
      S: sortHand(d.slice(0, 13)),
      W: sortHand(d.slice(13, 26)),
      N: sortHand(d.slice(26, 39)),
      E: sortHand(d.slice(39, 52)),
    });
    setPhase("bidding");
    setTurn("S");
    setBids([]);
    setContract(null);
    setTrick([]);
    setNsTricks(0);
    setEwTricks(0);
    setStatusText("New deal! Your turn to bid.");
  };

  useEffect(() => {
    dealNew();
  }, []);

  const highestBid = useMemo(() => {
    const onlyBids = bids.filter((b) => b.type === "bid" && b.level && b.denom);
    return onlyBids.length > 0 ? onlyBids[onlyBids.length - 1] : null;
  }, [bids]);

  // Check if bidding ended
  useEffect(() => {
    if (phase !== "bidding") return;
    if (bids.length >= 4) {
      const lastThree = bids.slice(-3);
      if (lastThree.every((b) => b.type === "pass")) {
        if (!highestBid || !highestBid.level || !highestBid.denom) {
          setStatusText("All passed — dealing fresh cards.");
          const t = setTimeout(dealNew, 900);
          return () => clearTimeout(t);
        }
        const decl = highestBid.seat === "N" ? "S" : highestBid.seat;
        setContract({ level: highestBid.level, denom: highestBid.denom, declarer: decl });
        setPhase("playing");
        const opener = nextSeat(decl);
        setTurn(opener);
        setStatusText(
          `Contract: ${highestBid.level}${DENOM_SYM[highestBid.denom]} by ${SEAT_LABEL[decl]}. ${SEAT_LABEL[opener]} leads.`
        );
        return;
      }
    }

    if (turn !== "S") {
      const timer = setTimeout(() => {
        const aiBid = aiChooseBid(
          hands[turn],
          highestBid ? { level: highestBid.level!, denom: highestBid.denom! } : null,
          turn,
          bids
        );
        setBids((prev) => [...prev, aiBid]);
        setTurn(nextSeat(turn));
      }, 420);
      return () => clearTimeout(timer);
    }
  }, [phase, bids, turn, hands, highestBid]);

  // Resolve completed 4-card trick or AI card play
  useEffect(() => {
    if (phase !== "playing" || !contract) return;

    if (trick.length === 4) {
      const timer = setTimeout(() => {
        const trumpSuit = contract.denom === "NT" ? null : (contract.denom as Suit);
        const winnerPlay = trick.reduce((best, play) => {
          const bTrump = trumpSuit && best.card.suit === trumpSuit;
          const pTrump = trumpSuit && play.card.suit === trumpSuit;
          if (pTrump && !bTrump) return play;
          if (!pTrump && bTrump) return best;
          if (play.card.suit === best.card.suit && play.card.rank > best.card.rank) return play;
          return best;
        }, trick[0]);

        const nextNs = nsTricks + (winnerPlay.seat === "N" || winnerPlay.seat === "S" ? 1 : 0);
        const nextEw = ewTricks + (winnerPlay.seat === "E" || winnerPlay.seat === "W" ? 1 : 0);
        setNsTricks(nextNs);
        setEwTricks(nextEw);
        setTrick([]);

        if (nextNs + nextEw === 13) {
          setPhase("done");
          const target = 6 + contract.level;
          const nsDecl = contract.declarer === "N" || contract.declarer === "S";
          const nsWon = nsDecl ? nextNs >= target : nextEw < target;
          if (nsWon) {
            const reward = 250 + contract.level * 60;
            adjust(reward);
            setStatusText(`Contract won! You & Partner earned +${reward} VIP Chips.`);
            toast.success(`Bridge Victory! +${reward} VIP Chips`);
          } else {
            setStatusText(`Round complete — Opponents took the rubber (${nextNs}–${nextEw}).`);
          }
        } else {
          setTurn(winnerPlay.seat);
          setStatusText(`${SEAT_LABEL[winnerPlay.seat]} won the trick and leads next.`);
        }
      }, 650);
      return () => clearTimeout(timer);
    }

    const nsDeclaring = contract.declarer === "N" || contract.declarer === "S";
    const humanControls = turn === "S" || (turn === "N" && nsDeclaring);

    if (!humanControls && hands[turn].length > 0) {
      const timer = setTimeout(() => {
        const chosen = chooseAiCard(hands[turn], trick, contract.denom);
        setHands((prev) => ({
          ...prev,
          [turn]: prev[turn].filter((c) => c.id !== chosen.id),
        }));
        setTrick((prev) => [...prev, { seat: turn, card: chosen }]);
        setTurn(nextSeat(turn));
      }, 420);
      return () => clearTimeout(timer);
    }
  }, [phase, trick, turn, hands, contract, nsTricks, ewTricks, adjust]);

  const placeHumanBid = (type: "pass" | "bid", level?: number, denom?: Denom) => {
    if (phase !== "bidding" || turn !== "S") return;
    setBids((prev) => [...prev, { seat: "S", type, level, denom }]);
    setTurn(nextSeat("S"));
  };

  const playHumanCard = (seat: Seat, card: Card) => {
    if (phase !== "playing" || !contract || trick.length >= 4 || turn !== seat) return;
    const ledSuit = trick[0]?.card.suit;
    const hand = hands[seat];
    if (ledSuit && hand.some((c) => c.suit === ledSuit) && card.suit !== ledSuit) {
      toast.error(`Must follow led suit (${SUIT_SYM[ledSuit]})`);
      return;
    }
    setHands((prev) => ({
      ...prev,
      [seat]: prev[seat].filter((c) => c.id !== card.id),
    }));
    setTrick((prev) => [...prev, { seat, card }]);
    setTurn(nextSeat(seat));
  };

  const quickBids = useMemo(() => {
    const minVal = highestBid ? bidRankValue(highestBid.level!, highestBid.denom!) + 1 : 0;
    const out: Array<{ level: number; denom: Denom }> = [];
    for (let lvl = 1; lvl <= 4; lvl++) {
      for (const den of DENOM_ORDER) {
        if (bidRankValue(lvl, den) >= minVal) {
          out.push({ level: lvl, denom: den });
          if (out.length >= 8) return out;
        }
      }
    }
    return out;
  }, [highestBid]);

  const nsDeclaring = contract ? contract.declarer === "N" || contract.declarer === "S" : false;
  const dummyVisible = phase !== "bidding" && contract !== null;

  const renderCardPill = (card: Card, playable: boolean, onClick?: () => void) => (
    <button
      key={card.id}
      type="button"
      disabled={!playable}
      onClick={onClick}
      className={`flex h-12 w-9 flex-col items-center justify-between rounded-lg border bg-[#fffdf5] p-1 text-xs font-bold shadow-md transition-transform sm:h-14 sm:w-10 ${
        playable
          ? "cursor-pointer border-[#FFD147] ring-1 ring-[#FFD147]/60 hover:-translate-y-1"
          : "cursor-default border-slate-300/60 opacity-85"
      } ${isRedSuit(card.suit) ? "text-rose-700" : "text-slate-900"}`}
    >
      <span className="self-start text-[10px] leading-none">{rankLabel(card.rank)}</span>
      <span className="text-sm leading-none">{SUIT_SYM[card.suit]}</span>
    </button>
  );

  const ledSuit = trick[0]?.card.suit;
  const canPlaySeat = (seat: Seat) =>
    phase === "playing" &&
    trick.length < 4 &&
    turn === seat &&
    (seat === "S" || (seat === "N" && nsDeclaring));

  return (
    <div className="space-y-4">
      {/* Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Contract Bridge · {chips.toLocaleString()} VIP Chips
          </p>
          <p className="mt-0.5 text-xs text-[#D7E3EF]">{statusText}</p>
        </div>
        <div className="flex items-center gap-3">
          {contract ? (
            <span className="rounded-full border border-[rgba(255,209,71,0.45)] bg-[#051324] px-3 py-1 font-display text-xs font-bold text-[#FFD147]">
              {contract.level}
              {DENOM_SYM[contract.denom]} · NS {nsTricks} / EW {ewTricks}
            </span>
          ) : null}
          <button
            type="button"
            onClick={dealNew}
            className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Deal
          </button>
        </div>
      </div>

      {/* Bridge Table */}
      <div className="rounded-[24px] gold-frame p-[2px]">
        <div className="rounded-[22px] bg-[radial-gradient(ellipse_at_center,#0e3354_0%,#051324_100%)] p-4 sm:p-6">
          {/* North Partner Hand */}
          <div className="text-center">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
              North (Partner) · {hands.N.length} cards {turn === "N" ? "· TURN" : ""}
            </p>
            {dummyVisible ? (
              <div className="flex flex-wrap justify-center gap-1">
                {hands.N.map((c) => {
                  const legal = !ledSuit || !hands.N.some((x) => x.suit === ledSuit) || c.suit === ledSuit;
                  return renderCardPill(c, canPlaySeat("N") && legal, () => playHumanCard("N", c));
                })}
              </div>
            ) : (
              <div className="flex justify-center gap-1">
                {hands.N.map((c) => (
                  <div
                    key={c.id}
                    className="h-9 w-6 rounded border border-[rgba(255,209,71,0.35)] bg-[#0a233d]"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Middle row: West · Trick Felt · East */}
          <div className="my-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-[90px_1fr_90px]">
            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9FB3C8]">
                West {turn === "W" ? "●" : ""}
              </p>
              <p className="text-xs text-[#7E93AB]">{hands.W.length} cards</p>
            </div>

            <div className="min-h-[120px] rounded-2xl border border-[rgba(255,209,71,0.28)] bg-[#051324]/70 p-4 flex flex-col items-center justify-center">
              {phase === "bidding" ? (
                <div className="w-full space-y-3 text-center">
                  <div className="flex flex-wrap justify-center gap-1.5 text-[11px]">
                    {bids.length === 0 ? (
                      <span className="text-[#7E93AB]">Bidding open — choose a contract or Pass</span>
                    ) : (
                      bids.slice(-6).map((b, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-[rgba(255,209,71,0.28)] bg-[#0b2239] px-2.5 py-0.5 text-[#FFF3C4]"
                        >
                          {b.seat}: {b.type === "pass" ? "Pass" : `${b.level}${DENOM_SYM[b.denom!]}`}
                        </span>
                      ))
                    )}
                  </div>
                  {turn === "S" ? (
                    <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => placeHumanBid("pass")}
                        className="h-8 rounded-full border border-[rgba(255,209,71,0.4)] px-3 text-[10px] font-bold uppercase tracking-wider text-[#F2E4BE] hover:border-[#FFD147]"
                      >
                        Pass
                      </button>
                      {quickBids.map((b) => (
                        <button
                          key={`${b.level}${b.denom}`}
                          type="button"
                          onClick={() => placeHumanBid("bid", b.level, b.denom)}
                          className="h-8 rounded-full gold-frame px-3 text-[11px] font-bold text-[#051324]"
                        >
                          {b.level}
                          {DENOM_SYM[b.denom]}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#FFD147]">AI is bidding…</p>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {trick.length === 0 ? (
                    <span className="flex items-center gap-1.5 text-xs text-[#7E93AB]">
                      <Crown className="h-4 w-4 text-[#FFD147]" />
                      {phase === "done" ? "Rubber finished — Deal again!" : `${SEAT_LABEL[turn]} to lead`}
                    </span>
                  ) : (
                    trick.map((t) => (
                      <div key={t.seat} className="flex flex-col items-center gap-1">
                        <span className="text-[9px] font-bold uppercase text-[#9FB3C8]">{t.seat}</span>
                        {renderCardPill(t.card, false)}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9FB3C8]">
                East {turn === "E" ? "●" : ""}
              </p>
              <p className="text-xs text-[#7E93AB]">{hands.E.length} cards</p>
            </div>
          </div>

          {/* South (You) Hand */}
          <div className="text-center">
            <p className="mb-2 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
              <Sparkles className="h-3 w-3" />
              You (South) · {hcp(hands.S)} HCP {turn === "S" ? "· YOUR TURN" : ""}
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {hands.S.map((c) => {
                const legal = !ledSuit || !hands.S.some((x) => x.suit === ledSuit) || c.suit === ledSuit;
                return renderCardPill(c, canPlaySeat("S") && legal, () => playHumanCard("S", c));
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
