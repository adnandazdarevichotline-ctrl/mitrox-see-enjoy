import { useCallback, useEffect, useState } from "react";
import { Layers, RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { useVipChips } from "@/lib/vipChips";
import { playCardFlip, playError, playWinFanfare } from "@/lib/soundFx";

type UnoColor = "red" | "blue" | "green" | "gold";
type UnoValue = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "skip" | "rev" | "+2" | "wild" | "+4";

interface UnoCard {
  id: string;
  color: UnoColor | "wild";
  value: UnoValue;
}

const COLORS: UnoColor[] = ["red", "blue", "green", "gold"];
const COLOR_BG: Record<UnoColor | "wild", string> = {
  red: "linear-gradient(155deg,#b91c1c,#7f1d1d)",
  blue: "linear-gradient(155deg,#1d4ed8,#1e3a8a)",
  green: "linear-gradient(155deg,#15803d,#14532d)",
  gold: "linear-gradient(155deg,#ca8a04,#854d0e)",
  wild: "linear-gradient(155deg,#1f2937,#090d16)",
};
const COLOR_DOT: Record<UnoColor, string> = {
  red: "#dc2626",
  blue: "#2563eb",
  green: "#16a34a",
  gold: "#eab308",
};

const SEATS = ["You", "Sofia", "Marco", "Lina"] as const;

function valGlyph(v: UnoValue) {
  if (v === "skip") return "⊘";
  if (v === "rev") return "⇄";
  if (v === "wild") return "✦";
  return v;
}

function buildUnoDeck(): UnoCard[] {
  const deck: UnoCard[] = [];
  let seq = 1;
  for (const color of COLORS) {
    deck.push({ id: `u${seq++}`, color, value: "0" });
    const vals: UnoValue[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "skip", "rev", "+2"];
    for (let c = 0; c < 2; c++) {
      for (const value of vals) deck.push({ id: `u${seq++}`, color, value });
    }
  }
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `u${seq++}`, color: "wild", value: "wild" });
    deck.push({ id: `u${seq++}`, color: "wild", value: "+4" });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function canPlay(card: UnoCard, top: UnoCard, activeColor: UnoColor): boolean {
  if (card.color === "wild") return true;
  if (card.color === activeColor) return true;
  return card.value === top.value;
}

export default function UnoGame() {
  const { user } = useAuth();
  const { adjust } = useVipChips();

  const [hands, setHands] = useState<UnoCard[][]>([[], [], [], []]);
  const [drawPile, setDrawPile] = useState<UnoCard[]>([]);
  const [discard, setDiscard] = useState<UnoCard[]>([]);
  const [activeColor, setActiveColor] = useState<UnoColor>("red");
  const [turn, setTurn] = useState(0); // 0 = You
  const [dir, setDir] = useState<1 | -1>(1);
  const [unoArmed, setUnoArmed] = useState(false);
  const [pendingWild, setPendingWild] = useState<UnoCard | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const [status, setStatus] = useState("Your turn — match color, number, or play a Wild.");

  const startMatch = useCallback(() => {
    const d = buildUnoDeck();
    const h = [d.splice(0, 7), d.splice(0, 7), d.splice(0, 7), d.splice(0, 7)];
    let firstIdx = d.findIndex((c) => c.color !== "wild" && !["skip", "rev", "+2"].includes(c.value));
    if (firstIdx < 0) firstIdx = 0;
    const first = d.splice(firstIdx, 1)[0];
    setHands(h);
    setDrawPile(d);
    setDiscard([first]);
    setActiveColor((first.color === "wild" ? "red" : first.color) as UnoColor);
    setTurn(0);
    setDir(1);
    setUnoArmed(false);
    setPendingWild(null);
    setWinner(null);
    setStatus("Fresh UNO VIP hand dealt! Your turn.");
    playCardFlip();
  }, []);

  useEffect(() => {
    startMatch();
  }, [startMatch]);

  const drawFromPile = (pile: UnoCard[], disc: UnoCard[], count: number) => {
    let p = [...pile];
    let d = [...disc];
    const taken: UnoCard[] = [];
    for (let i = 0; i < count; i++) {
      if (p.length === 0 && d.length > 1) {
        const top = d.pop()!;
        p = d.sort(() => Math.random() - 0.5);
        d = [top];
      }
      if (p.length > 0) taken.push(p.pop()!);
    }
    return { taken, pile: p, disc: d };
  };

  const commitPlay = useCallback(
    (seat: number, card: UnoCard, chosenColor?: UnoColor) => {
      const seatName = seat === 0 ? user.name || "You" : SEATS[seat];
      const nextColor: UnoColor = card.color === "wild" ? chosenColor || "gold" : card.color;
      let nextDir: 1 | -1 = dir;
      let step = 1;
      let drawPenalty = 0;

      if (card.value === "rev") nextDir = (dir * -1) as 1 | -1;
      if (card.value === "skip") step = 2;
      if (card.value === "+2") {
        drawPenalty = 2;
        step = 2;
      }
      if (card.value === "+4") {
        drawPenalty = 4;
        step = 2;
      }

      let curPile = [...drawPile];
      let curDisc = [...discard, card];
      const nextHands = hands.map((h, idx) => (idx === seat ? h.filter((c) => c.id !== card.id) : [...h]));

      // UNO forget penalty for human playing 2 -> 1 without arming UNO
      if (seat === 0 && nextHands[0].length === 1 && !unoArmed) {
        const pen = drawFromPile(curPile, curDisc, 2);
        nextHands[0] = [...nextHands[0], ...pen.taken];
        curPile = pen.pile;
        curDisc = pen.disc;
        toast.error("Forgot to call UNO! +2 penalty cards.");
      }
      if (seat === 0) setUnoArmed(false);

      if (drawPenalty > 0) {
        const victim = (seat + nextDir + 4) % 4;
        const pen = drawFromPile(curPile, curDisc, drawPenalty);
        nextHands[victim] = [...nextHands[victim], ...pen.taken];
        curPile = pen.pile;
        curDisc = pen.disc;
      }

      setHands(nextHands);
      setDrawPile(curPile);
      setDiscard(curDisc);
      setActiveColor(nextColor);
      setDir(nextDir);
      playCardFlip();

      if (nextHands[seat].length === 0) {
        setWinner(seatName);
        if (seat === 0) {
          adjust(400);
          playWinFanfare();
          toast.success("UNO VIP Victory! +400 VIP Chips");
        }
        return;
      }

      if (nextHands[seat].length === 1) {
        toast.info(`${seatName} calls UNO!`);
      }

      const nextTurn = (seat + nextDir * step + 8) % 4;
      setTurn(nextTurn);
      const nextName = nextTurn === 0 ? "Your" : `${SEATS[nextTurn]}'s`;
      setStatus(`${seatName} played ${valGlyph(card.value)} (${nextColor}). ${nextName} turn.`);
    },
    [dir, drawPile, discard, hands, unoArmed, user.name, adjust]
  );

  // AI Turn
  useEffect(() => {
    if (winner || pendingWild || turn === 0 || discard.length === 0) return;
    const seat = turn;
    const timer = setTimeout(() => {
      const top = discard[discard.length - 1];
      const hand = hands[seat];
      const playable = hand.filter((c) => canPlay(c, top, activeColor));
      if (playable.length > 0) {
        // Prefer non-wild action cards, then matching cards, then wilds
        playable.sort((a, b) => (a.color === "wild" ? 1 : 0) - (b.color === "wild" ? 1 : 0));
        const pick = playable[0];
        let bestColor: UnoColor = "red";
        if (pick.color === "wild") {
          const counts: Record<UnoColor, number> = { red: 0, blue: 0, green: 0, gold: 0 };
          for (const c of hand) if (c.color !== "wild") counts[c.color]++;
          bestColor = COLORS.sort((a, b) => counts[b] - counts[a])[0];
        }
        commitPlay(seat, pick, bestColor);
      } else {
        const res = drawFromPile(drawPile, discard, 1);
        const nextHands = hands.map((h, idx) => (idx === seat ? [...h, ...res.taken] : h));
        setHands(nextHands);
        setDrawPile(res.pile);
        setDiscard(res.disc);
        const nextTurn = (seat + dir + 4) % 4;
        setTurn(nextTurn);
        setStatus(`${SEATS[seat]} drew a card. ${nextTurn === 0 ? "Your" : `${SEATS[nextTurn]}'s`} turn.`);
        playCardFlip();
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [turn, winner, pendingWild, discard, hands, activeColor, drawPile, dir, commitPlay]);

  const topCard = discard[discard.length - 1];

  const handleHumanCard = (card: UnoCard) => {
    if (turn !== 0 || winner || pendingWild || !topCard) return;
    if (!canPlay(card, topCard, activeColor)) {
      playError();
      return;
    }
    if (card.color === "wild") {
      setPendingWild(card);
    } else {
      commitPlay(0, card);
    }
  };

  const handleHumanDraw = () => {
    if (turn !== 0 || winner || pendingWild) return;
    const res = drawFromPile(drawPile, discard, 1);
    setHands((prev) => prev.map((h, idx) => (idx === 0 ? [...h, ...res.taken] : h)));
    setDrawPile(res.pile);
    setDiscard(res.disc);
    setUnoArmed(false);
    const nextTurn = (0 + dir + 4) % 4;
    setTurn(nextTurn);
    setStatus(`You drew a card. ${SEATS[nextTurn]}'s turn.`);
    playCardFlip();
  };

  const renderUnoCard = (card: UnoCard, playable: boolean, onClick?: () => void, large = false) => (
    <button
      key={card.id}
      type="button"
      disabled={!playable}
      onClick={onClick}
      className={`relative flex flex-col items-center justify-between rounded-xl border-2 border-[#D4AF37] font-black text-[#FFFDF5] shadow-lg transition-transform duration-150 ${
        large ? "h-24 w-16 p-2 text-2xl sm:h-28 sm:w-20" : "h-16 w-11 p-1.5 text-base sm:h-20 sm:w-14 sm:text-xl"
      } ${playable ? "cursor-pointer hover:-translate-y-2 ring-1 ring-[#FFD147]" : "cursor-default opacity-80"}`}
      style={{ background: COLOR_BG[card.color] }}
    >
      <span className="self-start text-[9px] leading-none sm:text-[11px]">{valGlyph(card.value)}</span>
      <span className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.75)]">{valGlyph(card.value)}</span>
      <span className="self-end text-[9px] leading-none sm:text-[11px]">{valGlyph(card.value)}</span>
    </button>
  );

  return (
    <div dir="ltr" className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#06182c]/95 px-3 py-2.5 sm:px-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-display font-bold text-[#FFD147]">UNO VIP</span>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <span className="text-[#C6D5E4]">Direction: {dir === 1 ? "↻ CW" : "↺ CCW"}</span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#E4EDF6]">{status}</p>
        </div>
        <button
          type="button"
          onClick={startMatch}
          className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-3 text-xs font-bold text-[#051324]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Deal
        </button>
      </div>

      {/* Table */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-[radial-gradient(ellipse_at_center,#281224_0%,#061120_100%)] p-4 sm:p-6">
        {/* Opponents */}
        <div className="grid grid-cols-3 gap-2 text-center">
          {[3, 2, 1].map((seatIdx) => (
            <div
              key={seatIdx}
              className={`rounded-xl border px-2 py-2 ${
                turn === seatIdx && !winner
                  ? "border-[#FFD147] bg-[#1c1a2e] shadow-[0_0_16px_rgba(255,209,71,0.35)]"
                  : "border-[#D4AF37]/20 bg-[#071526]/75"
              }`}
            >
              <p className="text-xs font-bold text-[#FFF3C4]">{SEATS[seatIdx]}</p>
              <p className="tabular-nums text-[11px] text-[#9FB3C8]">{hands[seatIdx].length} cards</p>
            </div>
          ))}
        </div>

        {/* Center Draw & Discard */}
        <div className="my-6 flex items-center justify-center gap-5 sm:gap-8">
          <button
            type="button"
            disabled={turn !== 0 || !!winner || !!pendingWild}
            onClick={handleHumanDraw}
            className="flex h-24 w-16 flex-col items-center justify-center rounded-xl border-2 border-[#D4AF37] bg-[#0a1d33] text-[#FFD147] shadow-lg transition-transform hover:-translate-y-1 disabled:opacity-50 sm:h-28 sm:w-20"
          >
            <Layers className="h-6 w-6" />
            <span className="mt-1 text-[10px] font-bold uppercase">Draw</span>
          </button>

          <div className="flex flex-col items-center gap-2">
            {topCard ? renderUnoCard(topCard, false, undefined, true) : null}
            <div className="flex items-center gap-1.5 text-[11px] font-semibold capitalize text-[#E4EDF6]">
              <span
                className="h-3 w-3 rounded-full border border-white/60"
                style={{ backgroundColor: COLOR_DOT[activeColor] }}
              />
              {activeColor}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (hands[0].length <= 2) {
                setUnoArmed(true);
                toast.success("UNO! Armed for your next play!");
              }
            }}
            disabled={hands[0].length > 2 || !!winner}
            className={`flex h-16 w-16 items-center justify-center rounded-full border-2 font-display text-sm font-black tracking-wider transition-all sm:h-20 sm:w-20 sm:text-base ${
              unoArmed
                ? "border-emerald-300 bg-emerald-600 text-white"
                : hands[0].length <= 2 && !winner
                  ? "border-[#FFF3C4] gold-frame text-[#051324] shadow-[0_0_24px_rgba(255,209,71,0.7)] hover:scale-105"
                  : "border-[#D4AF37]/25 bg-[#091829] text-[#7E93AB] opacity-50"
            }`}
          >
            UNO!
          </button>
        </div>

        {/* Player Hand */}
        <div className="space-y-2 text-center">
          <p className="text-[11px] font-semibold text-[#FFD147]">
            {user.name} ({hands[0].length} cards) {turn === 0 && !winner ? "· Your Turn" : ""}
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {hands[0].map((card) =>
              renderUnoCard(
                card,
                turn === 0 && !winner && !pendingWild && !!topCard && canPlay(card, topCard, activeColor),
                () => handleHumanCard(card)
              )
            )}
          </div>
        </div>

        {/* Wild Color Picker */}
        {pendingWild ? (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#040e1a]/85 p-4 backdrop-blur-xs">
            <div className="rounded-2xl border-2 border-[#D4AF37] bg-[#051324] p-5 text-center">
              <p className="font-display text-sm font-bold text-[#FFD147]">Choose Wild Color</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      const card = pendingWild;
                      setPendingWild(null);
                      commitPlay(0, card, col);
                    }}
                    className="h-11 w-24 rounded-xl border border-[#D4AF37] text-xs font-bold capitalize text-white shadow-md hover:scale-105"
                    style={{ background: COLOR_BG[col] }}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Victory Overlay */}
        {winner ? (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#040e1a]/88 p-4 backdrop-blur-xs">
            <div className="rounded-2xl border-2 border-[#D4AF37] bg-[#051324] px-6 py-5 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#FFD147]" />
              <h3 className="mt-2 font-display text-xl font-bold gold-gradient-text">{winner} Wins!</h3>
              <button
                type="button"
                onClick={startMatch}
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
