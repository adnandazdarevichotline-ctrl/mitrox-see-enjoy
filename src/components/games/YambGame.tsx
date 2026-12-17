import { useState } from "react";
import { Dices, Lock, RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";

type ColKey = "N" | "D" | "U" | "F" | "H";
type RowKey =
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "max"
  | "min"
  | "kenta"
  | "triling"
  | "full"
  | "poker"
  | "yamb";

const COLS: Array<{ key: ColKey; label: string; hint: string }> = [
  { key: "N", label: "N", hint: "Announce after roll 1" },
  { key: "D", label: "↓", hint: "Top to bottom" },
  { key: "U", label: "↑", hint: "Bottom to top" },
  { key: "F", label: "Free", hint: "Any order" },
  { key: "H", label: "Hand", hint: "Roll 1 only" },
];

const ROWS: Array<{ key: RowKey; label: string }> = [
  { key: "1", label: "1" },
  { key: "2", label: "2" },
  { key: "3", label: "3" },
  { key: "4", label: "4" },
  { key: "5", label: "5" },
  { key: "6", label: "6" },
  { key: "max", label: "Max" },
  { key: "min", label: "Min" },
  { key: "kenta", label: "Kenta" },
  { key: "triling", label: "Triling" },
  { key: "full", label: "Full" },
  { key: "poker", label: "Poker" },
  { key: "yamb", label: "Yamb" },
];

type Sheet = Record<ColKey, Partial<Record<RowKey, number>>>;

const HIGH_KEY = "see-enjoy-yamb-high-v1";

function scoreRow(row: RowKey, dice: number[], rollCount: number): number {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  let sum = 0;
  for (const d of dice) {
    counts[d]++;
    sum += d;
  }

  if (["1", "2", "3", "4", "5", "6"].includes(row)) {
    const face = Number(row);
    return counts[face] * face;
  }
  if (row === "max" || row === "min") return sum;

  if (row === "kenta") {
    const hasLow = [1, 2, 3, 4, 5].every((n) => counts[n] >= 1);
    const hasHigh = [2, 3, 4, 5, 6].every((n) => counts[n] >= 1);
    if (!hasLow && !hasHigh) return 0;
    return rollCount === 1 ? 66 : rollCount === 2 ? 56 : 46;
  }

  if (row === "triling") {
    for (let f = 6; f >= 1; f--) {
      if (counts[f] >= 3) return f * 3 + 20;
    }
    return 0;
  }

  if (row === "full") {
    let three = 0;
    let two = 0;
    for (let f = 6; f >= 1; f--) {
      if (counts[f] >= 3 && !three) three = f;
      else if (counts[f] >= 2 && !two) two = f;
    }
    if (three && two) return three * 3 + two * 2 + 30;
    return 0;
  }

  if (row === "poker") {
    for (let f = 6; f >= 1; f--) {
      if (counts[f] >= 4) return f * 4 + 40;
    }
    return 0;
  }

  if (row === "yamb") {
    for (let f = 6; f >= 1; f--) {
      if (counts[f] >= 5) return f * 5 + 50;
    }
    return 0;
  }

  return 0;
}

function emptySheet(): Sheet {
  return { N: {}, D: {}, U: {}, F: {}, H: {} };
}

export default function YambGame() {
  const { adjust } = useVipChips();
  const [sheet, setSheet] = useState<Sheet>(emptySheet);
  const [dice, setDice] = useState<number[]>([1, 2, 3, 4, 5]);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [rolls, setRolls] = useState(0); // 0 = before roll 1, 1..3
  const [announced, setAnnounced] = useState<RowKey | null>(null);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_KEY) || "0") || 0;
    } catch {
      return 0;
    }
  });

  const rollDice = () => {
    if (rolls >= 3) return;
    if (rolls === 1 && !announced && Object.keys(sheet.N).length < ROWS.length) {
      // Allowed unless user wants to announce; nothing blocks
    }
    const nextDice = dice.map((d, i) => (held[i] && rolls > 0 ? d : Math.floor(Math.random() * 6) + 1));
    setDice(nextDice);
    setRolls((r) => r + 1);
  };

  const toggleHold = (idx: number) => {
    if (rolls === 0 || rolls >= 3) return;
    setHeld((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const canScoreCell = (col: ColKey, row: RowKey): boolean => {
    if (sheet[col][row] !== undefined || rolls === 0) return false;
    if (announced) {
      return col === "N" && row === announced;
    }
    if (col === "N") {
      return rolls === 1; // Can announce & or score only via announce on roll 1
    }
    if (col === "H") {
      return rolls === 1;
    }
    if (col === "F") {
      return true;
    }
    if (col === "D") {
      const idx = ROWS.findIndex((r) => r.key === row);
      return idx === 0 || sheet.D[ROWS[idx - 1].key] !== undefined;
    }
    if (col === "U") {
      const idx = ROWS.findIndex((r) => r.key === row);
      return idx === ROWS.length - 1 || sheet.U[ROWS[idx + 1].key] !== undefined;
    }
    return false;
  };

  const calcTotals = (s: Sheet) => {
    let grand = 0;
    const colSums: Record<ColKey, { upper: number; mid: number; lower: number; total: number }> = {
      N: { upper: 0, mid: 0, lower: 0, total: 0 },
      D: { upper: 0, mid: 0, lower: 0, total: 0 },
      U: { upper: 0, mid: 0, lower: 0, total: 0 },
      F: { upper: 0, mid: 0, lower: 0, total: 0 },
      H: { upper: 0, mid: 0, lower: 0, total: 0 },
    };

    for (const c of COLS) {
      const col = s[c.key];
      const rawUp = ["1", "2", "3", "4", "5", "6"].reduce((acc, k) => acc + (col[k as RowKey] ?? 0), 0);
      const upper = rawUp >= 60 ? rawUp + 30 : rawUp;

      const ones = col["1"];
      const max = col.max;
      const min = col.min;
      const mid =
        ones !== undefined && max !== undefined && min !== undefined ? Math.max(0, (max - min) * ones) : 0;

      const lower = ["kenta", "triling", "full", "poker", "yamb"].reduce(
        (acc, k) => acc + (col[k as RowKey] ?? 0),
        0
      );
      const total = upper + mid + lower;
      colSums[c.key] = { upper, mid, lower, total };
      grand += total;
    }

    return { colSums, grand };
  };

  const clickCell = (col: ColKey, row: RowKey) => {
    if (!canScoreCell(col, row)) return;

    // In column N on roll 1 before announcing, clicking either announces for remaining rolls OR scores immediately if clicked again
    if (col === "N" && !announced && rolls === 1) {
      setAnnounced(row);
      toast.info(`Announced ${ROWS.find((r) => r.key === row)?.label} in N! Finish rolling or tap again to score.`);
      return;
    }

    const pts = scoreRow(row, dice, rolls);
    const nextSheet: Sheet = {
      ...sheet,
      [col]: { ...sheet[col], [row]: pts },
    };
    setSheet(nextSheet);
    setAnnounced(null);
    setRolls(0);
    setHeld([false, false, false, false, false]);

    const filledCount = COLS.reduce((acc, c) => acc + Object.keys(nextSheet[c.key]).length, 0);
    const { grand } = calcTotals(nextSheet);
    if (filledCount === COLS.length * ROWS.length) {
      if (grand > highScore) {
        setHighScore(grand);
        try {
          localStorage.setItem(HIGH_KEY, String(grand));
        } catch {
          // ignore
        }
      }
      const reward = Math.max(200, Math.floor(grand / 2));
      adjust(reward);
      toast.success(`Yamb complete! Score: ${grand} (+${reward} VIP Chips)`);
    }
  };

  const reset = () => {
    setSheet(emptySheet());
    setRolls(0);
    setHeld([false, false, false, false, false]);
    setAnnounced(null);
  };

  const { colSums, grand } = calcTotals(sheet);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            Yamb / Jamb · 5-Column Classic Scorecard
          </p>
          <p className="mt-0.5 text-xs text-[#D7E3EF]">
            Total: <strong className="text-[#FFF3C4]">{grand}</strong> · Best:{" "}
            <strong className="text-[#FFD147]">{highScore}</strong>
            {announced ? ` · Announced N: ${announced.toUpperCase()}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[rgba(255,209,71,0.35)] px-3.5 text-[10px] font-bold uppercase tracking-wider text-[#F2E4BE]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#FFD147]" />
          New Card
        </button>
      </div>

      {/* Dice Tray */}
      <div className="rounded-2xl royal-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {dice.map((val, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleHold(idx)}
                disabled={rolls === 0 || rolls >= 3}
                className={`relative flex h-12 w-12 items-center justify-center rounded-xl font-display text-lg font-black shadow-lg transition-all sm:h-14 sm:w-14 ${
                  held[idx]
                    ? "gold-frame text-[#051324] ring-2 ring-[#FFF3C4]"
                    : "border border-[rgba(255,209,71,0.4)] bg-[#051324] text-[#FFF3C4]"
                }`}
              >
                {rolls === 0 ? "·" : val}
                {held[idx] ? (
                  <Lock className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-[#051324] p-0.5 text-[#FFD147]" />
                ) : null}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={rollDice}
            disabled={rolls >= 3}
            className="inline-flex h-11 items-center gap-2 rounded-full gold-frame px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-[#051324] disabled:opacity-40"
          >
            <Dices className="h-4 w-4" />
            {rolls === 0 ? "Roll 1 / 3" : rolls < 3 ? `Roll ${rolls + 1} / 3` : "Choose Cell"}
          </button>
        </div>
        <p className="mt-2.5 text-[11px] text-[#9FB3C8]">
          {rolls === 0
            ? "Roll the 5 dice to start your turn."
            : rolls === 1
              ? "Tap dice to hold, tap N to announce a row, tap Hand to score roll 1, or score Down/Up/Free."
              : "Tap dice to hold or tap a highlighted cell on the scorecard."}
        </p>
      </div>

      {/* Scorecard */}
      <div className="overflow-x-auto rounded-2xl gold-frame p-[2px]">
        <table className="w-full min-w-[460px] border-collapse overflow-hidden rounded-[14px] bg-[#071b2e] text-center text-xs">
          <thead>
            <tr className="border-b border-[rgba(255,209,71,0.25)] bg-[#051324]">
              <th className="px-3 py-2.5 text-left font-display text-[11px] uppercase tracking-wider text-[#FFD147]">
                Row
              </th>
              {COLS.map((c) => (
                <th key={c.key} title={c.hint} className="px-2 py-2.5 font-display text-xs font-bold text-[#FFF3C4]">
                  <div>{c.label}</div>
                  <div className="text-[9px] font-normal text-[#7E93AB]">{c.hint.split(" ")[0]}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.key} className="border-b border-[rgba(255,209,71,0.1)]">
                <td className="px-3 py-1.5 text-left font-semibold text-[#D7E3EF]">{row.label}</td>
                {COLS.map((col) => {
                  const val = sheet[col.key][row.key];
                  const eligible = canScoreCell(col.key, row.key);
                  const preview = eligible ? scoreRow(row.key, dice, rolls) : null;
                  const isAnn = col.key === "N" && announced === row.key;
                  return (
                    <td key={col.key} className="p-1">
                      <button
                        type="button"
                        disabled={!eligible}
                        onClick={() => clickCell(col.key, row.key)}
                        className={`h-8 w-full rounded-lg font-mono text-xs transition-colors ${
                          val !== undefined
                            ? "bg-[#051324] font-bold text-[#FFF3C4]"
                            : isAnn
                              ? "border border-[#FFD147] bg-[#FFD147]/25 font-bold text-[#FFD147]"
                              : eligible
                                ? "border border-[rgba(255,209,71,0.4)] bg-[#0b2742] text-[#FFD147] hover:bg-[#FFD147]/20"
                                : "bg-[#061628]/50 text-[#7E93AB]/40"
                        }`}
                      >
                        {val !== undefined ? val : eligible ? preview : "·"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}

            <tr className="bg-[#051324] font-bold text-[#FFD147]">
              <td className="px-3 py-2.5 text-left font-display uppercase tracking-wider">
                <span className="inline-flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5" />
                  Total
                </span>
              </td>
              {COLS.map((col) => (
                <td key={col.key} className="px-2 py-2.5 font-mono">
                  {colSums[col.key].total}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
