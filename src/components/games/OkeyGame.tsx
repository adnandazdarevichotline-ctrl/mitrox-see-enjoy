import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDownUp,
  Crown,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/components/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { useVipChips } from "@/lib/vipChips";
import { playError, playTileClack, playWinFanfare, useSoundMute } from "@/lib/soundFx";
import {
  RACK_COLS,
  aiChooseDiscard,
  aiShouldTakeDiscard,
  dealOkeyRound,
  isRealOkey,
  nextSeatCCW,
  placeTilesOnRack,
  validateOkeyHand,
  type OkeyColor,
  type OkeyFace,
  type OkeySeat,
  type OkeyTile,
  type WinCheckResult,
} from "@/components/games/okeyEngine";

const COLOR_HEX: Record<OkeyColor, string> = {
  red: "#c81e1e",
  black: "#14181f",
  blue: "#1356b8",
  green: "#15803d",
};

const COLOR_NAME: Record<OkeyColor, string> = {
  red: "Red",
  black: "Black",
  blue: "Blue",
  green: "Green",
};

interface OpponentMeta {
  seat: Exclude<OkeySeat, "player">;
  name: string;
  initials: string;
  ring: string;
  bg: string;
}

const OPPONENTS: OpponentMeta[] = [
  { seat: "right", name: "Kemal", initials: "KM", ring: "#D4AF37", bg: "#1c3b57" },
  { seat: "top", name: "Elif", initials: "EL", ring: "#e09f3e", bg: "#3b2342" },
  { seat: "left", name: "Selim", initials: "SL", ring: "#4ea8de", bg: "#1f4037" },
];

interface DragState {
  source: { type: "rack"; index: number } | { type: "leftDiscard" } | { type: "stock" };
  tile: OkeyTile;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

interface WinBanner {
  winner: OkeySeat;
  winnerName: string;
  mode: "standard" | "pairs";
  okeyFinish: boolean;
  chipsDelta: number;
  melds: NonNullable<WinCheckResult["melds"]>;
}

/** Tactile 3D Ivory Okey Tile (face-up or flipped back) */
function IvoryTileFace({
  tile,
  okeyFace,
  compact = false,
  highlightOkey = false,
}: {
  tile: OkeyTile;
  okeyFace: OkeyFace;
  compact?: boolean;
  highlightOkey?: boolean;
}) {
  if (tile.isFlipped) {
    return (
      <div className="okey-ivory-tile-back flex h-full w-full flex-col items-center justify-center rounded-[5px] sm:rounded-[7px] select-none">
        <span className="h-2.5 w-2.5 rounded-full border border-[#b49663] bg-[#d6c299] shadow-inner sm:h-3.5 sm:w-3.5" />
      </div>
    );
  }

  const realOkey = isRealOkey(tile, okeyFace);
  const ink = tile.isFalseJoker ? "#b91c1c" : COLOR_HEX[tile.color];

  return (
    <div
      className={`okey-ivory-tile relative flex h-full w-full flex-col items-center justify-between rounded-[5px] sm:rounded-[7px] select-none ${
        compact ? "py-1" : "py-[3px] sm:py-1.5"
      } ${realOkey && highlightOkey ? "ring-1 ring-[#D4AF37]" : ""}`}
    >
      {tile.isFalseJoker ? (
        <>
          <span
            className={`font-black leading-none text-[#b45309] ${
              compact ? "text-[11px]" : "text-[10px] sm:text-sm"
            }`}
            title="Sahte Okey (False Joker)"
          >
            ★
          </span>
          <span
            className={`okey-dot-engrave flex items-center justify-center rounded-full border border-[#b91c1c] bg-[#fef2f2] font-bold text-[#b91c1c] ${
              compact ? "h-3 w-3 text-[7px]" : "h-2 w-2 text-[6px] sm:h-3.5 sm:w-3.5 sm:text-[9px]"
            }`}
          >
            ✦
          </span>
        </>
      ) : (
        <>
          <span
            className={`font-extrabold leading-none tracking-tight tabular-nums ${
              compact
                ? "text-sm sm:text-lg"
                : "text-[11px] sm:text-lg md:text-[21px]"
            }`}
            style={{ color: ink }}
          >
            {tile.number}
          </span>
          <span
            className={`okey-dot-engrave rounded-full ${
              compact
                ? "h-2 w-2 sm:h-2.5 sm:w-2.5"
                : "h-[5px] w-[5px] sm:h-2.5 sm:w-2.5"
            }`}
            style={{ backgroundColor: ink }}
          />
        </>
      )}
      {realOkey && !compact ? (
        <span
          aria-label="Wild Okey"
          className="absolute right-[1.5px] top-[1px] text-[6px] font-black leading-none text-[#c58b08] sm:right-1 sm:top-0.5 sm:text-[9px]"
        >
          ★
        </span>
      ) : null}
    </div>
  );
}

/** Miniature wooden rack silhouette shown next to AI seats */
function MiniAiRack({ vertical = false }: { vertical?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`okey-oak-rack hidden rounded border border-[#2a1508] p-[2px] sm:flex ${
        vertical ? "h-20 w-4 flex-col gap-[2px]" : "h-4 w-28 flex-row gap-[2px]"
      }`}
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <span key={i} className="flex-1 rounded-[1.5px] bg-[#f4ead2]/90 shadow-xs" />
      ))}
    </div>
  );
}

export default function OkeyGame() {
  const { t } = useLang();
  const { user } = useAuth();
  const { adjust } = useVipChips();
  const { muted, toggle: toggleMute } = useSoundMute();

  const [gosterge, setGosterge] = useState<OkeyTile | null>(null);
  const [okeyFace, setOkeyFace] = useState<OkeyFace>({ color: "red", number: 2 });
  const [rack, setRack] = useState<(OkeyTile | null)[]>([]);
  const [aiHands, setAiHands] = useState<Record<Exclude<OkeySeat, "player">, OkeyTile[]>>({
    right: [],
    top: [],
    left: [],
  });
  const [stock, setStock] = useState<OkeyTile[]>([]);
  const [discards, setDiscards] = useState<Record<OkeySeat, OkeyTile[]>>({
    player: [],
    right: [],
    top: [],
    left: [],
  });
  const [scores, setScores] = useState<Record<OkeySeat, number>>({
    player: 20,
    right: 20,
    top: 20,
    left: 20,
  });

  const [turn, setTurn] = useState<OkeySeat>("player");
  const [phase, setPhase] = useState<"draw" | "discard">("discard"); // Player starts with 15 tiles
  const [gostergeClaimed, setGostergeClaimed] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [shakeCenter, setShakeCenter] = useState(false);
  const [winBanner, setWinBanner] = useState<WinBanner | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("");

  const lastTapRef = useRef<{ index: number; time: number } | null>(null);
  const rackSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const discardZoneRef = useRef<HTMLButtonElement | null>(null);
  const finishZoneRef = useRef<HTMLDivElement | null>(null);

  const startRound = useCallback(
    (resetScores = false) => {
      const dealt = dealOkeyRound();
      setGosterge(dealt.gosterge);
      setOkeyFace(dealt.okeyFace);
      setRack(dealt.playerRack);
      setAiHands(dealt.aiHands);
      setStock(dealt.stock);
      setDiscards({ player: [], right: [], top: [], left: [] });
      if (resetScores) {
        setScores({ player: 20, right: 20, top: 20, left: 20 });
      }
      setTurn("player");
      setPhase("discard");
      setGostergeClaimed(false);
      setSelectedSlot(null);
      setDrag(null);
      setHoverZone(null);
      setWinBanner(null);
      setStatusMsg(t("okey.yourTurnDiscard"));
      playTileClack();
    },
    [t]
  );

  useEffect(() => {
    startRound(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const insertIntoRack = useCallback(
    (currentRack: (OkeyTile | null)[], tile: OkeyTile, preferredIdx?: number): (OkeyTile | null)[] => {
      const next = [...currentRack];
      if (preferredIdx !== undefined && next[preferredIdx] === null) {
        next[preferredIdx] = tile;
        return next;
      }
      // Prefer placing on an empty slot near the end of row 2 or row 1
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i] === null) {
          next[i] = tile;
          return next;
        }
      }
      return next;
    },
    []
  );

  const handleDrawFromStock = useCallback(
    (preferredSlot?: number) => {
      if (winBanner || turn !== "player" || phase !== "draw") return;
      if (stock.length === 0) {
        toast.info("Center stack empty — dealing a fresh round!");
        startRound(false);
        return;
      }
      const drawn = stock[0];
      setStock((prev) => prev.slice(1));
      setRack((prev) => insertIntoRack(prev, drawn, preferredSlot));
      setPhase("discard");
      setSelectedSlot(null);
      setStatusMsg(t("okey.yourTurnDiscard"));
      playTileClack();
    },
    [winBanner, turn, phase, stock, insertIntoRack, startRound, t]
  );

  const handleDrawFromLeft = useCallback(
    (preferredSlot?: number) => {
      if (winBanner || turn !== "player" || phase !== "draw") return;
      const leftPile = discards.left;
      if (leftPile.length === 0) return;
      const drawn = leftPile[leftPile.length - 1];
      setDiscards((prev) => ({ ...prev, left: prev.left.slice(0, -1) }));
      setRack((prev) => insertIntoRack(prev, { ...drawn, isFlipped: false }, preferredSlot));
      setPhase("discard");
      setSelectedSlot(null);
      setStatusMsg(t("okey.yourTurnDiscard"));
      playTileClack();
    },
    [winBanner, turn, phase, discards.left, insertIntoRack, t]
  );

  const handlePlayerDiscard = useCallback(
    (slotIndex: number) => {
      if (winBanner || turn !== "player" || phase !== "discard") return;
      const tile = rack[slotIndex];
      if (!tile) return;
      const nextRack = [...rack];
      nextRack[slotIndex] = null;
      setRack(nextRack);
      setDiscards((prev) => ({
        ...prev,
        player: [...prev.player, { ...tile, isFlipped: false }],
      }));
      setSelectedSlot(null);
      setGostergeClaimed(true);
      setTurn("right");
      setStatusMsg("Kemal is thinking…");
      playTileClack();
    },
    [winBanner, turn, phase, rack]
  );

  const handleAttemptFinish = useCallback(
    (slotIndex: number) => {
      if (winBanner || turn !== "player" || phase !== "discard") return;
      const finishingTile = rack[slotIndex];
      if (!finishingTile) return;
      const remaining14 = rack.filter((tile, idx): tile is OkeyTile => tile !== null && idx !== slotIndex);
      if (remaining14.length !== 14) {
        playError();
        toast.error("You need 14 valid tiles plus 1 finishing tile.");
        return;
      }

      const check = validateOkeyHand(remaining14, okeyFace);
      if (!check.valid || !check.melds) {
        playError();
        setShakeCenter(true);
        setTimeout(() => setShakeCenter(false), 380);
        toast.error("Not a complete hand yet — form valid runs (5-6-7), sets (12-12-12), or 7 pairs (Çift).");
        return;
      }

      const okeyFinish = isRealOkey(finishingTile, okeyFace);
      const isPairs = check.mode === "pairs";
      const penalty = isPairs || okeyFinish ? 4 : 2;
      const reward = isPairs && okeyFinish ? 1500 : isPairs || okeyFinish ? 1000 : 500;

      const nextRack = [...rack];
      nextRack[slotIndex] = null;
      setRack(nextRack);
      setScores((prev) => ({
        player: prev.player,
        right: Math.max(0, prev.right - penalty),
        top: Math.max(0, prev.top - penalty),
        left: Math.max(0, prev.left - penalty),
      }));
      adjust(reward);
      playWinFanfare();
      setWinBanner({
        winner: "player",
        winnerName: user.name || "You",
        mode: check.mode || "standard",
        okeyFinish,
        chipsDelta: reward,
        melds: check.melds,
      });
      toast.success(
        okeyFinish
          ? `OKEYLE BİTİŞ! +${reward} VIP Chips`
          : isPairs
            ? `ÇİFT (7 Pairs) Victory! +${reward} VIP Chips`
            : `OKEY Victory! +${reward} VIP Chips`
      );
    },
    [winBanner, turn, phase, rack, okeyFace, adjust, user.name]
  );

  const handleClaimGosterge = () => {
    if (gostergeClaimed || !gosterge || turn !== "player" || phase !== "discard") return;
    const hasMatch = rack.some(
      (tile) => tile && !tile.isFalseJoker && tile.color === gosterge.color && tile.number === gosterge.number
    );
    if (!hasMatch) return;
    setGostergeClaimed(true);
    setScores((prev) => ({
      player: prev.player,
      right: Math.max(0, prev.right - 1),
      top: Math.max(0, prev.top - 1),
      left: Math.max(0, prev.left - 1),
    }));
    adjust(100);
    playWinFanfare();
    toast.success("Gösterge shown! Opponents -1 pt · +100 VIP Chips");
  };

  const handleSort = (mode: "runs" | "sets" | "pairs") => {
    const tiles = rack.filter((tile): tile is OkeyTile => tile !== null);
    setRack(placeTilesOnRack(tiles, mode, okeyFace));
    setSelectedSlot(null);
    playTileClack();
  };

  const handleToggleFlip = (slotIndex: number) => {
    setRack((prev) =>
      prev.map((tile, i) => (i === slotIndex && tile ? { ...tile, isFlipped: !tile.isFlipped } : tile))
    );
    playTileClack();
  };

  // AI turn loop
  useEffect(() => {
    if (winBanner || turn === "player") return;
    const seat = turn;
    const meta = OPPONENTS.find((o) => o.seat === seat)!;
    const prevSeat: OkeySeat = seat === "right" ? "player" : seat === "top" ? "right" : "top";

    const timer = setTimeout(() => {
      const hand14 = aiHands[seat];
      const prevPile = discards[prevSeat];
      const topPrev = prevPile[prevPile.length - 1];

      let drawn: OkeyTile | undefined;
      let tookDiscard = false;
      if (topPrev && aiShouldTakeDiscard(hand14, topPrev, okeyFace)) {
        drawn = topPrev;
        tookDiscard = true;
      } else if (stock.length > 0) {
        drawn = stock[0];
      }

      if (!drawn) {
        toast.info("Draw stack finished — starting a fresh round.");
        startRound(false);
        return;
      }

      const hand15 = [...hand14, drawn];
      const { discard, winningHand } = aiChooseDiscard(hand15, okeyFace);
      const nextHand14 = hand15.filter((c) => c.id !== discard.id);

      if (tookDiscard) {
        setDiscards((prev) => ({ ...prev, [prevSeat]: prev[prevSeat].slice(0, -1) }));
      } else {
        setStock((prev) => prev.slice(1));
      }

      setAiHands((prev) => ({ ...prev, [seat]: nextHand14 }));
      playTileClack();

      if (winningHand && winningHand.valid && winningHand.melds) {
        const okeyFinish = isRealOkey(discard, okeyFace);
        const penalty = winningHand.mode === "pairs" || okeyFinish ? 4 : 2;
        setScores((prev) => ({
          player: Math.max(0, prev.player - penalty),
          right: seat === "right" ? prev.right : Math.max(0, prev.right - penalty),
          top: seat === "top" ? prev.top : Math.max(0, prev.top - penalty),
          left: seat === "left" ? prev.left : Math.max(0, prev.left - penalty),
        }));
        setWinBanner({
          winner: seat,
          winnerName: meta.name,
          mode: winningHand.mode || "standard",
          okeyFinish,
          chipsDelta: 0,
          melds: winningHand.melds,
        });
        toast.info(`${meta.name} finished the round!`);
        return;
      }

      setDiscards((prev) => ({ ...prev, [seat]: [...prev[seat], discard] }));
      const next = nextSeatCCW(seat);
      setTurn(next);
      if (next === "player") {
        setPhase("draw");
        setStatusMsg(t("okey.yourTurnDraw"));
      } else {
        const nextName = OPPONENTS.find((o) => o.seat === next)?.name || "AI";
        setStatusMsg(`${nextName} is thinking…`);
      }
    }, 680);

    return () => clearTimeout(timer);
  }, [turn, winBanner, aiHands, discards, stock, okeyFace, startRound, t]);

  // Unified pointer-event hit-testing for smooth mouse + touch drag-and-drop
  const detectDropZone = useCallback((clientX: number, clientY: number): string | null => {
    const inside = (el: HTMLElement | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return clientX >= r.left - 6 && clientX <= r.right + 6 && clientY >= r.top - 6 && clientY <= r.bottom + 6;
    };
    if (inside(discardZoneRef.current)) return "discard";
    if (inside(finishZoneRef.current)) return "finish";
    for (let i = 0; i < rackSlotRefs.current.length; i++) {
      if (inside(rackSlotRefs.current[i])) return `rack-${i}`;
    }
    return null;
  }, []);

  useEffect(() => {
    if (!drag) return;

    const onMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      const moved = drag.moved || dist > 6;
      setDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, moved } : null));
      if (moved) {
        setHoverZone(detectDropZone(e.clientX, e.clientY));
      }
    };

    const onUp = (e: PointerEvent) => {
      const zone = detectDropZone(e.clientX, e.clientY);

      if (!drag.moved) {
        // Click / tap handling (plus double-tap flip)
        if (drag.source.type === "rack") {
          const idx = drag.source.index;
          const now = Date.now();
          if (lastTapRef.current && lastTapRef.current.index === idx && now - lastTapRef.current.time < 320) {
            handleToggleFlip(idx);
            lastTapRef.current = null;
          } else {
            lastTapRef.current = { index: idx, time: now };
            setSelectedSlot((prev) => (prev === idx ? null : idx));
          }
        } else if (drag.source.type === "stock") {
          handleDrawFromStock();
        } else if (drag.source.type === "leftDiscard") {
          handleDrawFromLeft();
        }
      } else if (drag.source.type === "rack") {
        const fromIdx = drag.source.index;
        if (zone === "discard") {
          handlePlayerDiscard(fromIdx);
        } else if (zone === "finish") {
          handleAttemptFinish(fromIdx);
        } else if (zone && zone.startsWith("rack-")) {
          const toIdx = Number(zone.slice(5));
          if (toIdx !== fromIdx) {
            setRack((prev) => {
              const next = [...prev];
              if (next[toIdx] === null) {
                next[toIdx] = next[fromIdx];
                next[fromIdx] = null;
              } else {
                // Smooth slide on same tier if empty room exists to the right, else swap
                const rowStart = Math.floor(toIdx / RACK_COLS) * RACK_COLS;
                const rowEnd = rowStart + RACK_COLS - 1;
                let emptyRight = -1;
                for (let k = toIdx + 1; k <= rowEnd; k++) {
                  if (next[k] === null) {
                    emptyRight = k;
                    break;
                  }
                }
                if (emptyRight !== -1 && (fromIdx < rowStart || fromIdx > rowEnd || fromIdx < toIdx)) {
                  const moving = next[fromIdx];
                  next[fromIdx] = null;
                  for (let k = emptyRight; k > toIdx; k--) {
                    next[k] = next[k - 1];
                  }
                  next[toIdx] = moving;
                } else {
                  const tmp = next[toIdx];
                  next[toIdx] = next[fromIdx];
                  next[fromIdx] = tmp;
                }
              }
              return next;
            });
            setSelectedSlot(null);
            playTileClack();
          }
        }
      } else if (drag.source.type === "leftDiscard") {
        if (zone && zone.startsWith("rack-")) {
          handleDrawFromLeft(Number(zone.slice(5)));
        } else {
          handleDrawFromLeft();
        }
      } else if (drag.source.type === "stock") {
        if (zone && zone.startsWith("rack-")) {
          handleDrawFromStock(Number(zone.slice(5)));
        } else {
          handleDrawFromStock();
        }
      }

      setDrag(null);
      setHoverZone(null);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [drag, detectDropZone, handleAttemptFinish, handleDrawFromLeft, handleDrawFromStock, handlePlayerDiscard]);

  const startRackDrag = (index: number, e: React.PointerEvent) => {
    const tile = rack[index];
    if (!tile || winBanner) return;
    e.preventDefault();
    setDrag({
      source: { type: "rack", index },
      tile,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    });
  };

  const canClaimGosterge =
    !gostergeClaimed &&
    !!gosterge &&
    turn === "player" &&
    phase === "discard" &&
    rack.some((tile) => tile && !tile.isFalseJoker && tile.color === gosterge.color && tile.number === gosterge.number);

  const playerTileCount = rack.filter(Boolean).length;
  const topDiscard = (seat: OkeySeat) => discards[seat][discards[seat].length - 1] || null;
  const leftTile = topDiscard("left");
  const canDrawLeft = turn === "player" && phase === "draw" && !!leftTile && !winBanner;
  const canDrawStock = turn === "player" && phase === "draw" && stock.length > 0 && !winBanner;
  const canDiscard = turn === "player" && phase === "discard" && !winBanner;

  const renderOpponentBadge = (meta: OpponentMeta) => {
    const isActive = turn === meta.seat && !winBanner;
    return (
      <div
        className={`flex items-center gap-1.5 rounded-xl border px-2 py-1 text-left transition-all sm:gap-2 sm:px-2.5 sm:py-1.5 ${
          isActive
            ? "border-[#FFD147] bg-[#072617]/95 shadow-[0_0_20px_rgba(255,209,71,0.4)]"
            : "border-[#D4AF37]/30 bg-[#04180f]/80"
        }`}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-display text-[10px] font-black text-[#FFF3C4] sm:h-9 sm:w-9 sm:text-xs"
          style={{ borderColor: isActive ? "#FFD147" : meta.ring, backgroundColor: meta.bg }}
        >
          {meta.initials}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[11px] font-bold text-[#FFF3C4] sm:text-xs">{meta.name}</p>
          <p className="tabular-nums text-[9px] text-[#b7d6c6] sm:text-[10px]">
            {scores[meta.seat]} pt · {aiHands[meta.seat].length}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div dir="ltr" className="w-full max-w-full space-y-3">
      {/* Compact Okey Table HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#06182c]/95 px-3 py-2.5 sm:px-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-display font-bold text-[#FFD147]">{t("okey.title")}</span>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <span className="text-[#C6D5E4]">
              {t("okey.okeyWild")}:{" "}
              <strong style={{ color: COLOR_HEX[okeyFace.color] === "#14181f" ? "#fff" : COLOR_HEX[okeyFace.color] }}>
                {COLOR_NAME[okeyFace.color]} {okeyFace.number}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
            <span className="tabular-nums text-[#9FB3C8]">{scores.player} pt</span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#E4EDF6]">{statusMsg}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {canClaimGosterge ? (
            <button
              type="button"
              onClick={handleClaimGosterge}
              className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-2.5 text-[11px] font-bold text-[#051324]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Gösterge
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/35 bg-[#081f36] text-[#FFD147] hover:border-[#FFD147]"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => startRound(false)}
            className="inline-flex h-8 items-center gap-1 rounded-lg gold-frame px-3 text-[11px] font-bold text-[#051324]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t("okey.newRound")}</span>
          </button>
        </div>
      </div>

      {/* Mahogany Outer Rail + Rich Green Baize Felt Table */}
      <div className="okey-rail relative w-full overflow-hidden rounded-2xl p-[6px] sm:rounded-[26px] sm:p-2.5">
        {/* Brass Corner Brackets */}
        <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-5 w-5 rounded-br-xl border-b-2 border-r-2 border-[#D4AF37]/80 bg-[#D4AF37]/25" />
        <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-5 w-5 rounded-bl-xl border-b-2 border-l-2 border-[#D4AF37]/80 bg-[#D4AF37]/25" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 rounded-tr-xl border-r-2 border-t-2 border-[#D4AF37]/80 bg-[#D4AF37]/25" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 rounded-tl-xl border-l-2 border-t-2 border-[#D4AF37]/80 bg-[#D4AF37]/25" />

        <div className="okey-felt relative flex w-full flex-col justify-between rounded-[12px] border border-[#D4AF37]/30 px-2 pb-2 pt-2.5 sm:min-h-[500px] sm:rounded-[18px] sm:px-5 sm:pb-4 sm:pt-4">
          {/* TOP ROW: Top-Left Discard (from Top) · Top AI Seat · Top-Right Discard (from Right) */}
          <div className="grid grid-cols-[54px_1fr_54px] items-start gap-2 sm:grid-cols-[90px_1fr_90px]">
            {/* Top-Left discard slot (Top AI's discards) */}
            <div className="flex flex-col items-center">
              <div className="relative h-14 w-10 rounded-lg border border-dashed border-[#D4AF37]/35 bg-[#042113]/55 p-0.5 sm:h-16 sm:w-12">
                {topDiscard("top") ? (
                  <IvoryTileFace tile={topDiscard("top")!} okeyFace={okeyFace} compact />
                ) : (
                  <span className="flex h-full items-center justify-center text-[8px] text-[#7ea992]">Elif</span>
                )}
                {discards.top.length > 1 ? (
                  <span className="absolute -bottom-1.5 -right-1.5 rounded bg-[#04180f] px-1 text-[8px] font-bold tabular-nums text-[#FFD147] border border-[#D4AF37]/40">
                    {discards.top.length}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Top AI Seat */}
            <div className="flex flex-col items-center gap-1.5">
              {renderOpponentBadge(OPPONENTS[1])}
              <MiniAiRack />
            </div>

            {/* Top-Right discard slot (Right AI's discards) */}
            <div className="flex flex-col items-center">
              <div className="relative h-14 w-10 rounded-lg border border-dashed border-[#D4AF37]/35 bg-[#042113]/55 p-0.5 sm:h-16 sm:w-12">
                {topDiscard("right") ? (
                  <IvoryTileFace tile={topDiscard("right")!} okeyFace={okeyFace} compact />
                ) : (
                  <span className="flex h-full items-center justify-center text-[8px] text-[#7ea992]">Kemal</span>
                )}
                {discards.right.length > 1 ? (
                  <span className="absolute -bottom-1.5 -right-1.5 rounded bg-[#04180f] px-1 text-[8px] font-bold tabular-nums text-[#FFD147] border border-[#D4AF37]/40">
                    {discards.right.length}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {/* MIDDLE ROW: Left AI · Center Stacked Draw Pile + Gösterge Indicator · Right AI */}
          <div className="my-3 grid grid-cols-[minmax(0,78px)_1fr_minmax(0,78px)] items-center gap-1.5 sm:my-5 sm:grid-cols-[120px_1fr_120px] sm:gap-4">
            {/* Left AI */}
            <div className="flex flex-col items-start gap-2">
              {renderOpponentBadge(OPPONENTS[2])}
              <MiniAiRack vertical />
            </div>

            {/* Center 3D Draw Stack + Gösterge Indicator + Finish Dropzone */}
            <div
              ref={finishZoneRef}
              onClick={() => {
                if (canDiscard && selectedSlot !== null) {
                  handleAttemptFinish(selectedSlot);
                }
              }}
              className={`mx-auto flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 transition-all sm:px-6 sm:py-4 ${
                hoverZone === "finish" && canDiscard
                  ? "scale-105 border-[#FFD147] bg-[#FFD147]/20 shadow-[0_0_28px_rgba(255,209,71,0.5)]"
                  : "border-[#D4AF37]/25 bg-[#052918]/50"
              } ${shakeCenter ? "animate-gentle-shake border-rose-400" : ""}`}
            >
              <div className="flex items-center gap-3 sm:gap-6">
                {/* 3D Stacked Draw Pile */}
                <button
                  type="button"
                  disabled={!canDrawStock}
                  onPointerDown={(e) => {
                    if (!canDrawStock) return;
                    e.preventDefault();
                    setDrag({
                      source: { type: "stock" },
                      tile: { id: "ghost-stock", color: "black", number: 0, isFlipped: true },
                      x: e.clientX,
                      y: e.clientY,
                      startX: e.clientX,
                      startY: e.clientY,
                      moved: false,
                    });
                  }}
                  style={{ touchAction: "none" }}
                  className={`group relative h-16 w-12 transition-transform sm:h-20 sm:w-14 ${
                    canDrawStock ? "cursor-pointer hover:-translate-y-0.5" : "cursor-default opacity-90"
                  }`}
                  aria-label="Draw from center stack"
                >
                  {/* Layered 3D stack illusion */}
                  <span className="absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-[7px] bg-[#bfa678] shadow-md" />
                  <span className="absolute inset-0 translate-x-[1.5px] translate-y-[2px] rounded-[7px] bg-[#d6c299]" />
                  <span
                    className={`okey-ivory-tile-back absolute inset-0 flex flex-col items-center justify-center rounded-[7px] ${
                      canDrawStock ? "ring-2 ring-[#FFD147]" : ""
                    }`}
                  >
                    <span className="font-display text-sm font-black tabular-nums text-[#2c1d09] sm:text-base">
                      {stock.length}
                    </span>
                    <span className="text-[7px] font-bold uppercase tracking-wider text-[#6e5225]">
                      {t("okey.drawHint")}
                    </span>
                  </span>
                </button>

                {/* Face-up Indicator Tile (Gösterge) */}
                <div className="flex flex-col items-center">
                  <div className="relative h-16 w-12 sm:h-20 sm:w-14">
                    <span className="absolute inset-0 translate-y-[3px] rounded-[7px] bg-[#b59c6f]" />
                    {gosterge ? (
                      <div className="relative h-full w-full">
                        <IvoryTileFace tile={gosterge} okeyFace={okeyFace} compact />
                      </div>
                    ) : null}
                  </div>
                  <span className="mt-1 text-[8px] font-bold tracking-wide text-[#f0dca4] sm:text-[10px]">
                    Gösterge
                  </span>
                </div>
              </div>

              {canDiscard ? (
                <p className="mt-2 text-center text-[9px] font-semibold text-[#FFD147] sm:text-[11px]">
                  {t("okey.finishHint")}
                </p>
              ) : null}
            </div>

            {/* Right AI */}
            <div className="flex flex-col items-end gap-2">
              {renderOpponentBadge(OPPONENTS[0])}
              <MiniAiRack vertical />
            </div>
          </div>

          {/* LOWER DISCARD CORNERS ROW: Bottom-Left (draw from Left AI) · Bottom-Right (Player Discard) */}
          <div className="mb-2 flex items-end justify-between gap-2 px-0.5 sm:mb-3 sm:px-1">
            {/* Bottom-Left: Left AI's discard (Player can draw/drag from here!) */}
            <div className="flex items-end gap-2">
              <div
                onPointerDown={(e) => {
                  if (!canDrawLeft || !leftTile) return;
                  e.preventDefault();
                  setDrag({
                    source: { type: "leftDiscard" },
                    tile: leftTile,
                    x: e.clientX,
                    y: e.clientY,
                    startX: e.clientX,
                    startY: e.clientY,
                    moved: false,
                  });
                }}
                style={{ touchAction: canDrawLeft ? "none" : "auto" }}
                role={canDrawLeft ? "button" : undefined}
                aria-label={canDrawLeft ? "Draw tile from left opponent discard" : "Left discard"}
                className={`relative h-14 w-10 rounded-lg border p-0.5 transition-all sm:h-16 sm:w-12 ${
                  canDrawLeft
                    ? "cursor-pointer border-[#FFD147] bg-[#FFD147]/20 ring-2 ring-[#FFD147]/70 hover:-translate-y-0.5"
                    : "border-dashed border-[#D4AF37]/35 bg-[#042113]/55"
                }`}
              >
                {leftTile ? (
                  <IvoryTileFace tile={leftTile} okeyFace={okeyFace} compact />
                ) : (
                  <span className="flex h-full items-center justify-center text-[8px] text-[#7ea992]">Selim</span>
                )}
              </div>
              {canDrawLeft ? (
                <span className="hidden text-[10px] font-bold text-[#FFD147] sm:inline">
                  ← {t("okey.drawHint")}
                </span>
              ) : null}
            </div>

            {/* Center rack helper buttons */}
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => handleSort("runs")}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4AF37]/45 bg-[#041d11]/85 px-2 text-[10px] font-semibold text-[#FFF3C4] hover:border-[#FFD147] sm:h-8 sm:px-2.5 sm:text-[11px]"
              >
                <ArrowDownUp className="h-3 w-3 text-[#FFD147]" />
                {t("okey.sortRuns")}
              </button>
              <button
                type="button"
                onClick={() => handleSort("sets")}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4AF37]/45 bg-[#041d11]/85 px-2 text-[10px] font-semibold text-[#FFF3C4] hover:border-[#FFD147] sm:h-8 sm:px-2.5 sm:text-[11px]"
              >
                {t("okey.sortSets")}
              </button>
              <button
                type="button"
                onClick={() => handleSort("pairs")}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4AF37]/45 bg-[#041d11]/85 px-2 text-[10px] font-semibold text-[#FFF3C4] hover:border-[#FFD147] sm:h-8 sm:px-2.5 sm:text-[11px]"
              >
                {t("okey.sortPairs")}
              </button>
            </div>

            {/* Bottom-Right: Player's own discard slot */}
            <button
              ref={discardZoneRef}
              type="button"
              onClick={() => {
                if (canDiscard && selectedSlot !== null) {
                  handlePlayerDiscard(selectedSlot);
                }
              }}
              aria-label="Discard tile here"
              className={`relative h-14 w-10 rounded-lg border p-0.5 transition-all sm:h-16 sm:w-12 ${
                hoverZone === "discard" && canDiscard
                  ? "scale-105 border-[#FFD147] bg-[#FFD147]/30 ring-2 ring-[#FFD147]"
                  : canDiscard && selectedSlot !== null
                    ? "cursor-pointer border-[#FFD147] bg-[#FFD147]/15 ring-1 ring-[#FFD147]"
                    : canDiscard
                      ? "border-[#D4AF37]/75 bg-[#042113]/75"
                      : "border-dashed border-[#D4AF37]/35 bg-[#042113]/55"
              }`}
            >
              {topDiscard("player") ? (
                <IvoryTileFace tile={topDiscard("player")!} okeyFace={okeyFace} compact />
              ) : (
                <span className="flex h-full items-center justify-center px-0.5 text-center text-[7px] font-semibold leading-tight text-[#d9c793]">
                  {t("okey.discardHint")}
                </span>
              )}
              {discards.player.length > 0 ? (
                <span className="absolute -bottom-1.5 -right-1.5 rounded bg-[#04180f] px-1 text-[8px] font-bold tabular-nums text-[#FFD147] border border-[#D4AF37]/40">
                  {discards.player.length}
                </span>
              ) : null}
            </button>
          </div>

          {/* BOTTOM: Large 2-Tier Warm Oak Wooden Rack with Dark End-Caps */}
          <div className="relative mx-auto flex w-full max-w-[920px] items-stretch overflow-hidden rounded-xl shadow-[0_14px_30px_rgba(0,0,0,0.75)]">
            {/* Left dark ebony end-cap */}
            <div className="okey-endcap flex w-2.5 shrink-0 flex-col items-center justify-center rounded-l-xl border-r border-[#120803] sm:w-5">
              <span className="h-2/3 w-[2px] rounded-full bg-[#D4AF37]/35" />
            </div>

            {/* Warm Oak 2-tier body */}
            <div className="okey-oak-rack flex-1 space-y-1.5 px-1 py-1.5 sm:space-y-2.5 sm:px-2.5 sm:py-2.5">
              {[0, 1].map((tier) => (
                <div
                  key={tier}
                  className="okey-oak-groove grid gap-[2px] rounded-md px-[2px] pb-[4px] pt-[2px] sm:gap-1 sm:px-1.5 sm:pb-2 sm:pt-1"
                  style={{ gridTemplateColumns: `repeat(${RACK_COLS}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: RACK_COLS }).map((_, col) => {
                    const idx = tier * RACK_COLS + col;
                    const tile = rack[idx];
                    const isDraggingThis = drag?.source.type === "rack" && drag.source.index === idx && drag.moved;
                    const isSelected = selectedSlot === idx;
                    const isHovered = hoverZone === `rack-${idx}`;

                    return (
                      <div
                        key={idx}
                        ref={(el) => {
                          rackSlotRefs.current[idx] = el;
                        }}
                        onClick={() => {
                          if (!tile && selectedSlot !== null && rack[selectedSlot]) {
                            setRack((prev) => {
                              const next = [...prev];
                              next[idx] = next[selectedSlot];
                              next[selectedSlot] = null;
                              return next;
                            });
                            setSelectedSlot(null);
                            playTileClack();
                          }
                        }}
                        className={`relative aspect-[3/4.2] w-full rounded-[5px] transition-colors sm:rounded-[7px] ${
                          isHovered ? "bg-[#FFD147]/35 ring-1 ring-[#FFD147]" : "bg-black/10"
                        }`}
                      >
                        {tile ? (
                          <div
                            onPointerDown={(e) => startRackDrag(idx, e)}
                            style={{ touchAction: "none" }}
                            className={`h-full w-full cursor-grab active:cursor-grabbing transition-transform duration-150 ${
                              isDraggingThis ? "opacity-25 scale-95" : ""
                            } ${isSelected ? "-translate-y-1.5 ring-2 ring-[#FFD147] rounded-[6px]" : ""}`}
                          >
                            <IvoryTileFace tile={tile} okeyFace={okeyFace} highlightOkey />
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Right dark ebony end-cap */}
            <div className="okey-endcap flex w-2.5 shrink-0 flex-col items-center justify-center rounded-r-xl border-l border-[#120803] sm:w-5">
              <span className="h-2/3 w-[2px] rounded-full bg-[#D4AF37]/35" />
            </div>
          </div>

          <p className="mt-1.5 text-center text-[10px] text-[#c3dfd0]/85 sm:text-[11px]">
            {user.name} ({playerTileCount} tiles) · {t("okey.tip")}
          </p>

          {/* Floating Dragged 3D Tile Ghost */}
          {drag && drag.moved ? (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-50 h-16 w-12 -translate-x-1/2 -translate-y-1/2 scale-110 shadow-[0_18px_32px_rgba(0,0,0,0.75)] sm:h-20 sm:w-14"
              style={{ left: drag.x, top: drag.y }}
            >
              <IvoryTileFace tile={drag.tile} okeyFace={okeyFace} compact />
            </div>
          ) : null}

          {/* Round Victory Overlay */}
          {winBanner ? (
            <div className="absolute inset-0 z-40 flex items-center justify-center rounded-[12px] bg-[#03140c]/86 p-4 backdrop-blur-xs sm:rounded-[18px]">
              <div className="w-full max-w-md rounded-2xl border-2 border-[#D4AF37] bg-[#051324] p-5 text-center shadow-[0_28px_64px_rgba(0,0,0,0.9)]">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full gold-frame text-[#051324]">
                  {winBanner.winner === "player" ? <Trophy className="h-6 w-6" /> : <Crown className="h-6 w-6" />}
                </div>
                <h3 className="mt-3 font-display text-xl font-bold gold-gradient-text">
                  {winBanner.winnerName} Wins!
                </h3>
                <p className="mt-1 text-xs text-[#C6D5E4]">
                  {winBanner.mode === "pairs" ? "Çift (7 Pairs)" : "Classic Melds"}
                  {winBanner.okeyFinish ? " · Okeyle Bitiş (2×)" : ""}
                  {winBanner.chipsDelta > 0 ? ` · +${winBanner.chipsDelta.toLocaleString()} VIP Chips` : ""}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {winBanner.melds.map((m, i) => (
                    <div
                      key={i}
                      className="flex gap-0.5 rounded-lg border border-[#D4AF37]/30 bg-[#082038] p-1"
                    >
                      {m.tiles.map((mt, j) => (
                        <span
                          key={j}
                          className={`flex h-8 w-6 items-center justify-center rounded bg-[#faf3e3] text-[11px] font-black shadow-xs ${
                            mt.isWild ? "ring-1 ring-[#D4AF37]" : ""
                          }`}
                          style={{ color: COLOR_HEX[mt.color] }}
                        >
                          {mt.isWild ? "★" : mt.number}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => startRound(false)}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg gold-frame px-5 text-xs font-bold text-[#051324]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Next Round
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
