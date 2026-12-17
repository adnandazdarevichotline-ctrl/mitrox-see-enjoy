import { useState } from "react";
import { Building2, Crown, Dices, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playDiceRoll, playTileClack, playWinFanfare } from "@/lib/soundFx";

interface Space {
  id: number;
  name: string;
  kind: "go" | "city" | "chance" | "tax" | "lounge";
  price?: number;
  rent?: number;
  band?: string;
}

const SPACES: Space[] = [
  { id: 0, name: "START", kind: "go" },
  { id: 1, name: "Sarajevo", kind: "city", price: 180, rent: 55, band: "#0f766e" },
  { id: 2, name: "Belgrade", kind: "city", price: 200, rent: 65, band: "#0f766e" },
  { id: 3, name: "Istanbul", kind: "city", price: 240, rent: 80, band: "#0f766e" },
  { id: 4, name: "Tax", kind: "tax" },
  { id: 5, name: "Vienna", kind: "city", price: 320, rent: 110, band: "#1d4ed8" },
  { id: 6, name: "Prague", kind: "city", price: 340, rent: 120, band: "#1d4ed8" },
  { id: 7, name: "Zurich", kind: "city", price: 420, rent: 150, band: "#1d4ed8" },
  { id: 8, name: "Chance", kind: "chance" },
  { id: 9, name: "Geneva", kind: "city", price: 440, rent: 160, band: "#7c3aed" },
  { id: 10, name: "Lounge", kind: "lounge" },
  { id: 11, name: "Milan", kind: "city", price: 480, rent: 175, band: "#7c3aed" },
  { id: 12, name: "Rome", kind: "city", price: 500, rent: 185, band: "#7c3aed" },
  { id: 13, name: "Paris", kind: "city", price: 560, rent: 210, band: "#b91c1c" },
  { id: 14, name: "Chance", kind: "chance" },
  { id: 15, name: "London", kind: "city", price: 600, rent: 230, band: "#b91c1c" },
  { id: 16, name: "Cannes", kind: "city", price: 680, rent: 260, band: "#d97706" },
  { id: 17, name: "Monaco", kind: "city", price: 780, rent: 310, band: "#d97706" },
  { id: 18, name: "Dubai", kind: "city", price: 860, rent: 350, band: "#eab308" },
  { id: 19, name: "Tokyo", kind: "city", price: 920, rent: 380, band: "#eab308" },
];

// Map 20 perimeter indices onto a 6x6 CSS grid (clockwise starting bottom-right or top-left)
const GRID_POS: Array<{ r: number; c: number }> = [
  { r: 6, c: 6 }, { r: 6, c: 5 }, { r: 6, c: 4 }, { r: 6, c: 3 }, { r: 6, c: 2 }, { r: 6, c: 1 },
  { r: 5, c: 1 }, { r: 4, c: 1 }, { r: 3, c: 1 }, { r: 2, c: 1 }, { r: 1, c: 1 },
  { r: 1, c: 2 }, { r: 1, c: 3 }, { r: 1, c: 4 }, { r: 1, c: 5 }, { r: 1, c: 6 },
  { r: 2, c: 6 }, { r: 3, c: 6 }, { r: 4, c: 6 }, { r: 5, c: 6 },
];

interface Ownership {
  owner: "player" | "ai";
  level: number; // 1..3
}

export default function EmpireBoardGame() {
  const { chips, adjust } = useVipChips();
  const [playerPos, setPlayerPos] = useState(0);
  const [aiPos, setAiPos] = useState(0);
  const [aiChips, setAiChips] = useState(3500);
  const [owned, setOwned] = useState<Record<number, Ownership>>({});
  const [dice, setDice] = useState<[number, number]>([4, 2]);
  const [rolling, setRolling] = useState(false);
  const [pendingBuy, setPendingBuy] = useState<number | null>(null);
  const [log, setLog] = useState("Roll the 3D dice to build your MITROX Empire!");

  const reset = () => {
    setPlayerPos(0);
    setAiPos(0);
    setAiChips(3500);
    setOwned({});
    setDice([4, 2]);
    setRolling(false);
    setPendingBuy(null);
    setLog("Fresh MITROX Empire board ready. Roll the dice!");
  };

  const runAiTurn = (currentAiPos: number, currentOwned: Record<number, Ownership>, currentAiChips: number) => {
    setTimeout(() => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const steps = d1 + d2;
      const passedGo = currentAiPos + steps >= SPACES.length;
      const nextPos = (currentAiPos + steps) % SPACES.length;
      let nextAiChips = currentAiChips + (passedGo ? 300 : 0);
      const sp = SPACES[nextPos];
      const deed = currentOwned[nextPos];
      let msg = `Baron (AI) rolled ${d1}+${d2} → ${sp.name}.`;

      if (sp.kind === "city") {
        if (!deed && sp.price && nextAiChips >= sp.price + 200) {
          nextAiChips -= sp.price;
          setOwned((prev) => ({ ...prev, [nextPos]: { owner: "ai", level: 1 } }));
          msg += ` Bought for ${sp.price}!`;
        } else if (deed && deed.owner === "player" && sp.rent) {
          const rent = sp.rent * deed.level;
          nextAiChips = Math.max(0, nextAiChips - rent);
          adjust(rent);
          msg += ` Paid you ${rent} rent!`;
          toast.success(`Collected ${rent} VIP rent in ${sp.name}!`);
        }
      } else if (sp.kind === "tax") {
        nextAiChips = Math.max(0, nextAiChips - 150);
      }

      setAiPos(nextPos);
      setAiChips(nextAiChips);
      setLog(msg);
      setRolling(false);
      playTileClack();
    }, 620);
  };

  const handleRoll = async () => {
    if (rolling || pendingBuy !== null) return;
    setRolling(true);
    playDiceRoll();

    await new Promise((r) => setTimeout(r, 480));
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    setDice([d1, d2]);
    const steps = d1 + d2;

    // Step smoothly along the board perimeter
    let pos = playerPos;
    let passedGo = false;
    for (let i = 0; i < steps; i++) {
      pos = (pos + 1) % SPACES.length;
      if (pos === 0) passedGo = true;
      setPlayerPos(pos);
      playTileClack();
      await new Promise((r) => setTimeout(r, 90));
    }

    if (passedGo) {
      adjust(400);
      toast.success("Passed START! +400 VIP Chips");
    }

    const sp = SPACES[pos];
    const deed = owned[pos];

    if (sp.kind === "city") {
      if (!deed) {
        setLog(`You rolled ${d1}+${d2} → ${sp.name}. Available for ${sp.price} VIP Chips!`);
        setPendingBuy(pos);
        setRolling(false);
        return;
      }
      if (deed.owner === "ai" && sp.rent) {
        const rent = sp.rent * deed.level;
        adjust(-Math.min(chips, rent));
        setAiChips((c) => c + rent);
        setLog(`Landed on Baron's ${sp.name} — paid ${rent} VIP rent.`);
        toast.error(`Paid ${rent} rent in ${sp.name}`);
      } else if (deed.owner === "player" && deed.level < 3 && sp.price) {
        setLog(`Welcome back to your ${sp.name} (Tier ${deed.level}). You can upgrade it!`);
        setPendingBuy(pos);
        setRolling(false);
        return;
      } else {
        setLog(`Enjoying your Grand Estate in ${sp.name}!`);
      }
    } else if (sp.kind === "tax") {
      adjust(-Math.min(chips, 180));
      setLog("City Wealth Tax — paid 180 VIP Chips.");
    } else if (sp.kind === "chance") {
      const reward = Math.random() < 0.65 ? 300 : -120;
      adjust(reward);
      setLog(
        reward > 0
          ? `Chance: Golden dividend! +${reward} VIP Chips.`
          : `Chance: Gala charity donation (−120 VIP Chips).`
      );
      if (reward > 0) playWinFanfare();
    } else if (sp.kind === "lounge") {
      setLog("Relaxing in the MITROX VIP Lounge — no fees!");
    } else {
      setLog("Landed right on START!");
    }

    runAiTurn(aiPos, owned, aiChips);
  };

  const confirmBuyOrUpgrade = () => {
    if (pendingBuy === null) return;
    const sp = SPACES[pendingBuy];
    const existing = owned[pendingBuy];
    const cost = existing ? Math.floor((sp.price || 200) * 0.7) : sp.price || 200;
    if (chips < cost) {
      toast.error("Not enough virtual VIP chips — refill above!");
      return;
    }
    adjust(-cost);
    const nextOwned: Record<number, Ownership> = {
      ...owned,
      [pendingBuy]: { owner: "player", level: existing ? existing.level + 1 : 1 },
    };
    setOwned(nextOwned);
    setPendingBuy(null);
    playWinFanfare();
    toast.success(existing ? `Upgraded ${sp.name}!` : `Purchased ${sp.name}!`);
    setRolling(true);
    runAiTurn(aiPos, nextOwned, aiChips);
  };

  const skipBuy = () => {
    setPendingBuy(null);
    setRolling(true);
    runAiTurn(aiPos, owned, aiChips);
  };

  const pendingSpace = pendingBuy !== null ? SPACES[pendingBuy] : null;
  const pendingExisting = pendingBuy !== null ? owned[pendingBuy] : null;

  return (
    <div dir="ltr" className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#06182c]/95 px-3 py-2.5 sm:px-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-display font-bold text-[#FFD147]">MITROX Empire Board</span>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <span className="tabular-nums text-[#E4EDF6]">
              Owned: {Object.values(owned).filter((o) => o.owner === "player").length}
            </span>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <span className="tabular-nums text-[#9FB3C8]">Baron: {aiChips.toLocaleString()}</span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#E4EDF6]">{log}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#081f36] px-3 text-xs font-semibold text-[#FFF3C4]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#FFD147]" />
          Reset
        </button>
      </div>

      {/* 6x6 Perimeter Board */}
      <div className="mx-auto w-full max-w-[600px] rounded-2xl border-2 border-[#D4AF37] bg-[#040e1a] p-1.5 shadow-[0_24px_55px_rgba(0,0,0,0.85)] sm:p-2.5">
        <div className="grid grid-cols-6 grid-rows-6 gap-1 aspect-square">
          {SPACES.map((sp) => {
            const pos = GRID_POS[sp.id];
            const deed = owned[sp.id];
            const hasPlayer = playerPos === sp.id;
            const hasAi = aiPos === sp.id;
            return (
              <div
                key={sp.id}
                style={{ gridRow: pos.r, gridColumn: pos.c }}
                className={`relative flex flex-col justify-between overflow-hidden rounded-md border p-1 text-center ${
                  deed?.owner === "player"
                    ? "border-[#FFD147] bg-[#1b1a0c]"
                    : deed?.owner === "ai"
                      ? "border-sky-400/60 bg-[#0d1f36]"
                      : "border-[#D4AF37]/22 bg-[#07182b]"
                }`}
              >
                {sp.band ? (
                  <div className="h-1.5 w-full rounded-xs sm:h-2" style={{ backgroundColor: sp.band }} />
                ) : (
                  <div className="h-1.5 w-full" />
                )}
                <p className="truncate text-[8px] font-bold leading-tight text-[#FFF3C4] sm:text-[10px]">
                  {sp.name}
                </p>
                <p className="tabular-nums text-[7px] text-[#9FB3C8] sm:text-[9px]">
                  {sp.price ? (deed ? `${"★".repeat(deed.level)}` : sp.price) : sp.kind === "go" ? "+400" : ""}
                </p>

                {/* Tokens */}
                {(hasPlayer || hasAi) ? (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-0.5 bg-black/20">
                    {hasPlayer ? (
                      <span
                        title="Your Golden Token"
                        className="flex h-5 w-5 items-center justify-center rounded-full gold-frame border border-white text-[#051324] shadow-[0_0_12px_#FFD147] sm:h-6 sm:w-6"
                      >
                        <Crown className="h-3 w-3" />
                      </span>
                    ) : null}
                    {hasAi ? (
                      <span
                        title="Baron (AI)"
                        className="flex h-4 w-4 items-center justify-center rounded-full border border-white bg-slate-300 text-[8px] font-black text-slate-900 shadow sm:h-5 sm:w-5"
                      >
                        B
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}

          {/* Center Luxury Hub (rows 2..5, cols 2..5) */}
          <div
            style={{ gridRow: "2 / 6", gridColumn: "2 / 6" }}
            className="flex flex-col items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[radial-gradient(ellipse_at_center,#102d4a_0%,#051324_100%)] p-3 text-center"
          >
            <p className="font-display text-xs font-bold tracking-[0.2em] gold-gradient-text sm:text-lg">
              MITROX EMPIRE
            </p>
            <p className="mt-0.5 hidden text-[10px] text-[#9FB3C8] sm:block">
              Dubai · Monaco · Vienna · Zurich
            </p>

            {/* 3D Animated Dice */}
            <div className="my-3 flex items-center gap-3 sm:my-4">
              {dice.map((val, idx) => (
                <div
                  key={idx}
                  className={`okey-ivory-tile flex h-10 w-10 items-center justify-center rounded-lg font-display text-lg font-black text-[#051324] sm:h-12 sm:w-12 sm:text-xl ${
                    rolling ? "animate-dice-tumble" : ""
                  }`}
                >
                  {val}
                </div>
              ))}
            </div>

            {pendingSpace ? (
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-[#FFF3C4] sm:text-xs">
                  {pendingExisting ? `Upgrade ${pendingSpace.name}` : `Buy ${pendingSpace.name}`}
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={confirmBuyOrUpgrade}
                    className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-3 text-[10px] font-bold text-[#051324] sm:text-xs"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    {pendingExisting ? Math.floor((pendingSpace.price || 200) * 0.7) : pendingSpace.price}
                  </button>
                  <button
                    type="button"
                    onClick={skipBuy}
                    className="h-8 rounded-lg border border-[#D4AF37]/40 px-3 text-[10px] font-semibold text-[#C6D5E4] sm:text-xs"
                  >
                    Pass
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={rolling}
                onClick={handleRoll}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg gold-frame px-4 text-[11px] font-bold text-[#051324] shadow-[0_0_20px_rgba(255,209,71,0.3)] disabled:opacity-50 sm:h-10 sm:px-5 sm:text-xs"
              >
                <Dices className="h-4 w-4" />
                {rolling ? "Rolling…" : "Roll Dice"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
