import { useEffect, useState } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playDiceRoll, playTileClack, playWinFanfare } from "@/lib/soundFx";

// board[1..24]: positive = Player (Gold, moves 24 -> 1), negative = AI (Obsidian, moves 1 -> 24)
interface BgState {
  board: number[]; // indices 1..24
  barPlayer: number;
  barAi: number;
  offPlayer: number;
  offAi: number;
}

function initialBoard(): BgState {
  const b = Array(25).fill(0);
  b[24] = 2;
  b[13] = 5;
  b[8] = 3;
  b[6] = 5;
  b[1] = -2;
  b[12] = -5;
  b[17] = -3;
  b[19] = -5;
  return { board: b, barPlayer: 0, barAi: 0, offPlayer: 0, offAi: 0 };
}

function cloneState(s: BgState): BgState {
  return { ...s, board: [...s.board] };
}

function canPlayerBearOff(s: BgState): boolean {
  if (s.barPlayer > 0) return false;
  for (let i = 7; i <= 24; i++) {
    if (s.board[i] > 0) return false;
  }
  return true;
}

function canAiBearOff(s: BgState): boolean {
  if (s.barAi > 0) return false;
  for (let i = 1; i <= 18; i++) {
    if (s.board[i] < 0) return false;
  }
  return true;
}

function legalMovesForDie(s: BgState, side: "player" | "ai", die: number): Array<{ from: number; to: number }> {
  const moves: Array<{ from: number; to: number }> = [];
  if (side === "player") {
    if (s.barPlayer > 0) {
      const target = 25 - die;
      if (s.board[target] >= -1) moves.push({ from: 25, to: target });
      return moves;
    }
    const bear = canPlayerBearOff(s);
    for (let pt = 24; pt >= 1; pt--) {
      if (s.board[pt] <= 0) continue;
      const target = pt - die;
      if (target >= 1) {
        if (s.board[target] >= -1) moves.push({ from: pt, to: target });
      } else if (bear) {
        const higherOccupied = Array.from({ length: 6 - pt }, (_, k) => pt + k + 1).some((h) => s.board[h] > 0);
        if (target === 0 || !higherOccupied) moves.push({ from: pt, to: 0 });
      }
    }
  } else {
    if (s.barAi > 0) {
      const target = die;
      if (s.board[target] <= 1) moves.push({ from: 0, to: target });
      return moves;
    }
    const bear = canAiBearOff(s);
    for (let pt = 1; pt <= 24; pt++) {
      if (s.board[pt] >= 0) continue;
      const target = pt + die;
      if (target <= 24) {
        if (s.board[target] <= 1) moves.push({ from: pt, to: target });
      } else if (bear) {
        const lowerOccupied = Array.from({ length: pt - 19 }, (_, k) => 19 + k).some((h) => s.board[h] < 0);
        if (target === 25 || !lowerOccupied) moves.push({ from: pt, to: 25 });
      }
    }
  }
  return moves;
}

function applyMove(s: BgState, side: "player" | "ai", move: { from: number; to: number }): BgState {
  const next = cloneState(s);
  if (side === "player") {
    if (move.from === 25) next.barPlayer--;
    else next.board[move.from]--;
    if (move.to === 0) {
      next.offPlayer++;
    } else {
      if (next.board[move.to] === -1) {
        next.board[move.to] = 0;
        next.barAi++;
      }
      next.board[move.to]++;
    }
  } else {
    if (move.from === 0) next.barAi--;
    else next.board[move.from]++;
    if (move.to === 25) {
      next.offAi++;
    } else {
      if (next.board[move.to] === 1) {
        next.board[move.to] = 0;
        next.barPlayer++;
      }
      next.board[move.to]--;
    }
  }
  return next;
}

function allLegalMoves(s: BgState, side: "player" | "ai", dice: number[]) {
  const uniqueDice = [...new Set(dice)];
  const out: Array<{ from: number; to: number; die: number }> = [];
  for (const d of uniqueDice) {
    for (const m of legalMovesForDie(s, side, d)) {
      out.push({ ...m, die: d });
    }
  }
  return out;
}

export default function BackgammonGame() {
  const { chips, adjust } = useVipChips();
  const [stake, setStake] = useState(250);
  const [state, setState] = useState<BgState>(() => initialBoard());
  const [turn, setTurn] = useState<"player" | "ai">("player");
  const [dice, setDice] = useState<number[]>([]);
  const [selectedFrom, setSelectedFrom] = useState<number | null>(null);
  const [winner, setWinner] = useState<"player" | "ai" | null>(null);
  const [status, setStatus] = useState("Roll the dice to start your turn.");

  const resetMatch = () => {
    setState(initialBoard());
    setTurn("player");
    setDice([]);
    setSelectedFrom(null);
    setWinner(null);
    setStatus("Fresh Royal Backgammon board ready. Roll the dice!");
  };

  const rollDice = () => {
    if (turn !== "player" || dice.length > 0 || winner) return;
    playDiceRoll();
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const rolled = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    const legal = allLegalMoves(state, "player", rolled);
    if (legal.length === 0) {
      setStatus(`Rolled ${d1}-${d2} — no legal moves. AI's turn.`);
      setDice([]);
      setTurn("ai");
    } else {
      setDice(rolled);
      setStatus(`Rolled ${d1} & ${d2}. Select a gold checker (or bar) to move.`);
    }
  };

  // AI Turn execution
  useEffect(() => {
    if (turn !== "ai" || winner) return;
    const timer = setTimeout(() => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      let remDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
      let cur = cloneState(state);

      while (remDice.length > 0 && cur.offAi < 15) {
        const candidates = allLegalMoves(cur, "ai", remDice);
        if (candidates.length === 0) break;
        // Score candidate moves: prefer hitting blots, making points, bearing off, advancing
        candidates.sort((a, b) => {
          const score = (m: typeof a) => {
            let v = m.to - m.from;
            if (m.to === 25) v += 50;
            else if (cur.board[m.to] === 1) v += 40; // hit
            else if (cur.board[m.to] === -1) v += 24; // make point
            return v;
          };
          return score(b) - score(a);
        });
        const best = candidates[0];
        cur = applyMove(cur, "ai", best);
        const idx = remDice.indexOf(best.die);
        remDice.splice(idx, 1);
      }

      setState(cur);
      if (cur.offAi >= 15) {
        setWinner("ai");
        adjust(-Math.min(chips, stake));
        setStatus(`AI rolled ${d1}-${d2} and bore off all 15 checkers.`);
      } else {
        setTurn("player");
        setStatus(`AI rolled ${d1} & ${d2}. Your turn — roll the dice!`);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [turn, winner, state, stake, chips, adjust]);

  const legalMoves = turn === "player" && !winner ? allLegalMoves(state, "player", dice) : [];
  const validTargets = selectedFrom !== null ? legalMoves.filter((m) => m.from === selectedFrom) : [];

  const clickPoint = (pt: number) => {
    if (turn !== "player" || dice.length === 0 || winner) return;

    // Check if clicking a valid destination for already-selected source
    const hitMove = validTargets.find((m) => m.to === pt);
    if (hitMove) {
      const nextState = applyMove(state, "player", hitMove);
      const nextDice = [...dice];
      nextDice.splice(nextDice.indexOf(hitMove.die), 1);
      setState(nextState);
      setSelectedFrom(null);
      playTileClack();

      if (nextState.offPlayer >= 15) {
        const mult = nextState.offAi === 0 ? 2 : 1;
        const winChips = stake * mult;
        adjust(winChips);
        playWinFanfare();
        setWinner("player");
        setDice([]);
        setStatus(
          mult === 2 ? `GAMMON! You won +${winChips} VIP Chips!` : `Victory! You won +${winChips} VIP Chips!`
        );
        toast.success(`Backgammon Victory! +${winChips} VIP Chips`);
        return;
      }

      if (nextDice.length === 0 || allLegalMoves(nextState, "player", nextDice).length === 0) {
        setDice([]);
        setTurn("ai");
        setStatus("Turn complete. AI is rolling…");
      } else {
        setDice(nextDice);
      }
      return;
    }

    // Otherwise select source point (must have legal moves from pt)
    if (legalMoves.some((m) => m.from === pt)) {
      setSelectedFrom(pt === selectedFrom ? null : pt);
    }
  };

  const topPoints = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
  const bottomPoints = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

  const renderPoint = (pt: number, isTop: boolean) => {
    const val = state.board[pt];
    const count = Math.abs(val);
    const isPlayer = val > 0;
    const isSource = legalMoves.some((m) => m.from === pt);
    const isTarget = validTargets.some((m) => m.to === pt);
    const isSelected = selectedFrom === pt;

    const isCreamPoint = pt % 2 === 0;

    return (
      <button
        key={pt}
        type="button"
        onClick={() => clickPoint(pt)}
        className={`relative flex h-28 flex-1 flex-col items-center overflow-hidden ${
          isTop ? "justify-start pt-1" : "justify-end pb-1"
        } transition-colors ${isTarget ? "ring-2 ring-inset ring-[#FFD147] bg-[#FFD147]/18" : ""} ${
          isSelected ? "bg-[#FFD147]/22" : ""
        }`}
      >
        {/* Inlaid triangular cream/mahogany wood point */}
        <svg
          viewBox="0 0 40 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[1px] inset-y-0 h-full w-[calc(100%-2px)]"
        >
          <polygon
            points={isTop ? "0,0 40,0 20,108" : "0,120 40,120 20,12"}
            fill={isCreamPoint ? "#e9dcc0" : "#6c201b"}
            stroke="#3b1d0f"
            strokeWidth="1.2"
          />
        </svg>

        <span
          className={`pointer-events-none relative z-10 text-[8px] font-bold drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)] ${
            isTop ? "mb-0.5" : "order-last mt-0.5"
          } ${isCreamPoint ? "text-[#3a2514]" : "text-[#f2dfc0]"}`}
        >
          {pt}
        </span>

        <div className={`relative z-10 flex flex-col items-center gap-0.5 ${isTop ? "" : "flex-col-reverse"}`}>
          {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
            <span
              key={i}
              className={`flex h-4 w-4 items-center justify-center rounded-full border text-[8px] font-black shadow-[0_2px_4px_rgba(0,0,0,0.65)] sm:h-5 sm:w-5 ${
                isPlayer
                  ? "border-[#fff5cc] text-[#2c1d05]"
                  : "border-[#94a3b8] text-[#f8fafc]"
              } ${isSource && i === Math.min(count, 5) - 1 ? "ring-2 ring-[#FFD147]" : ""}`}
              style={{
                background: isPlayer
                  ? "radial-gradient(circle at 35% 30%, #fff7d1 0%, #e5b83b 58%, #9c7211 100%)"
                  : "radial-gradient(circle at 35% 30%, #475569 0%, #1e293b 55%, #090d14 100%)",
              }}
            >
              {count > 5 && i === 4 ? count : ""}
            </span>
          ))}
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-4" dir="ltr">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Royal Backgammon · {chips.toLocaleString()} VIP Chips
          </p>
          <p className="mt-0.5 text-xs text-[#D7E3EF]">{status}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-[rgba(255,209,71,0.28)] bg-[#051324] px-2 py-1">
            {[100, 250, 500].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setStake(v)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  stake === v ? "bg-[#FFD147] text-[#051324]" : "text-[#9FB3C8]"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={rollDice}
            disabled={turn !== "player" || dice.length > 0 || !!winner}
            className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324] disabled:opacity-40"
          >
            <Dices className="h-3.5 w-3.5" />
            {dice.length > 0 ? `Dice: ${dice.join(" · ")}` : "Roll Dice"}
          </button>

          <button
            type="button"
            onClick={resetMatch}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[rgba(255,209,71,0.35)] px-3 text-[10px] font-bold uppercase tracking-wider text-[#F2E4BE]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#FFD147]" />
            Reset
          </button>
        </div>
      </div>

      {/* Walnut Board */}
      <div className="rounded-[24px] gold-frame p-[3px] shadow-[0_24px_55px_rgba(0,0,0,0.85)]">
        <div className="walnut-board rounded-[21px] border-2 border-[#3b2010] p-2.5 sm:p-4">
          {/* Top half */}
          <div className="grid grid-cols-[1fr_28px_1fr] gap-1.5">
            <div className="flex rounded-t-lg border border-[#3a1f0f]/80 bg-[#2b170b]/45">{topPoints.slice(0, 6).map((p) => renderPoint(p, true))}</div>
            <button
              type="button"
              onClick={() => clickPoint(25)}
              className={`flex flex-col items-center justify-center rounded border border-[#D4AF37]/50 bg-[#221108] text-[9px] font-bold text-[#FFD147] shadow-inner ${
                selectedFrom === 25 ? "ring-2 ring-[#FFD147]" : ""
              }`}
              title="Player Bar"
            >
              <span>BAR</span>
              {state.barPlayer > 0 ? (
                <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full gold-frame text-[#051324]">
                  {state.barPlayer}
                </span>
              ) : null}
            </button>
            <div className="flex rounded-t-lg border border-[#3a1f0f]/80 bg-[#2b170b]/45">{topPoints.slice(6).map((p) => renderPoint(p, true))}</div>
          </div>

          {/* Center tray / Bear off */}
          <div className="my-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#1e0f07]/85 px-3 py-2 text-[11px]">
            <span className="text-[#9FB3C8]">
              Obsidian (AI) Off: <strong className="text-[#FFF3C4]">{state.offAi}/15</strong>{" "}
              {state.barAi > 0 ? `· On Bar: ${state.barAi}` : ""}
            </span>

            {validTargets.some((m) => m.to === 0) ? (
              <button
                type="button"
                onClick={() => clickPoint(0)}
                className="rounded-full gold-frame px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#051324] animate-pulse"
              >
                Bear Off Checker →
              </button>
            ) : null}

            <span className="text-[#FFD147]">
              Gold (You) Off: <strong>{state.offPlayer}/15</strong>
            </span>
          </div>

          {/* Bottom half */}
          <div className="grid grid-cols-[1fr_28px_1fr] gap-1.5">
            <div className="flex rounded-b-lg border border-[#3a1f0f]/80 bg-[#2b170b]/45">{bottomPoints.slice(0, 6).map((p) => renderPoint(p, false))}</div>
            <div className="flex flex-col items-center justify-center rounded border border-[#D4AF37]/50 bg-[#221108] text-[9px] font-bold text-[#D4AF37]/80 shadow-inner">
              <span>HOME</span>
            </div>
            <div className="flex rounded-b-lg border border-[#3a1f0f]/80 bg-[#2b170b]/45">{bottomPoints.slice(6).map((p) => renderPoint(p, false))}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
