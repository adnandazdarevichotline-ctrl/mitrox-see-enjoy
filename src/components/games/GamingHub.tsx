import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Coins,
  Plus,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/components/LanguageContext";
import { useVipChips } from "@/lib/vipChips";
import { useSoundMute } from "@/lib/soundFx";
import {
  BONUS_GAMES,
  CORE_EIGHT_GAMES,
  VIP_GAMES,
  type VipGameEntry,
  type VipGameId,
} from "@/lib/vipGamesMeta";
import OkeyGame from "./OkeyGame";
import MahjongGame from "./MahjongGame";
import JewelsGame from "./JewelsGame";
import UnoGame from "./UnoGame";
import EmpireBoardGame from "./EmpireBoardGame";
import DotsBoxesGame from "./DotsBoxesGame";
import ClassicsSuite, { type ClassicsTab } from "./ClassicsSuite";
import ArcadeSuite, { type ArcadeTab } from "./ArcadeSuite";
import BridgeGame from "./BridgeGame";
import BaccaratGame from "./BaccaratGame";

const VALID_GAME_IDS = new Set<string>(VIP_GAMES.map((g) => g.id));

function BespokeGameCover({ id }: { id: VipGameId }) {
  if (id === "dots") {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_35%_30%,#103a35_0%,#061826_70%,#030d18_100%)]">
        <svg viewBox="0 0 240 160" className="h-32 w-48" aria-hidden="true">
          {/* Completed boxes */}
          <rect x="60" y="34" width="40" height="40" fill="rgba(255,209,71,0.22)" />
          <rect x="100" y="34" width="40" height="40" fill="rgba(255,209,71,0.22)" />
          <rect x="100" y="74" width="40" height="40" fill="rgba(52,211,153,0.22)" />
          {/* Faint guide grid */}
          {[34, 74, 114].map((y) => (
            <line key={`h-${y}`} x1="60" y1={y} x2="180" y2={y} stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
          ))}
          {[60, 100, 140, 180].map((x) => (
            <line key={`v-${x}`} x1={x} y1="34" x2={x} y2="114" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
          ))}
          {/* Gold lines */}
          <path d="M60 34 H140 M60 34 V74 M100 34 V74 M140 34 V74 M60 74 H140" stroke="#FFD147" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Emerald lines */}
          <path d="M100 74 V114 M140 74 V114 M100 114 H140 M140 74 H180" stroke="#34d399" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Dots */}
          {[60, 100, 140, 180].flatMap((x) =>
            [34, 74, 114].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" fill="#fff7d6" stroke="#b8860b" strokeWidth="1.8" />
            ))
          )}
        </svg>
      </div>
    );
  }

  if (id === "classics") {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_25%,#2d1a0f_0%,#121c2d_65%,#050d18_100%)]">
        <svg viewBox="0 0 260 160" className="h-36 w-56" aria-hidden="true">
          {/* Mini marble chessboard */}
          <g transform="translate(22, 32)">
            {[0, 1, 2, 3].flatMap((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * 22}
                  y={r * 22}
                  width="22"
                  height="22"
                  fill={(r + c) % 2 === 0 ? "#efe6d2" : "#1c2432"}
                />
              ))
            )}
            <rect x="0" y="0" width="88" height="88" fill="none" stroke="#D4AF37" strokeWidth="2.5" rx="3" />
            <text x="22" y="40" textAnchor="middle" fontSize="28" fill="#ffd966" stroke="#5a3c00" strokeWidth="0.9">♚</text>
            <text x="66" y="62" textAnchor="middle" fontSize="26" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.9">♛</text>
          </g>
          {/* Mini walnut backgammon triangles */}
          <g transform="translate(128, 32)">
            <rect x="0" y="0" width="60" height="88" rx="4" fill="#4a2815" stroke="#D4AF37" strokeWidth="2" />
            <polygon points="4,4 22,4 13,50" fill="#e9dcc0" />
            <polygon points="22,4 40,4 31,50" fill="#6c201b" />
            <polygon points="40,4 56,4 48,50" fill="#e9dcc0" />
            <polygon points="4,84 22,84 13,44" fill="#6c201b" />
            <polygon points="22,84 40,84 31,44" fill="#e9dcc0" />
            <polygon points="40,84 56,84 48,44" fill="#6c201b" />
            <circle cx="13" cy="14" r="6" fill="#ffd147" stroke="#5a3c00" strokeWidth="1.2" />
            <circle cx="31" cy="74" r="6" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
          </g>
          {/* Ivory domino */}
          <g transform="translate(202, 36) rotate(8)">
            <rect x="0" y="0" width="38" height="74" rx="6" fill="#fcf8ec" stroke="#D4AF37" strokeWidth="2" />
            <line x1="6" y1="37" x2="32" y2="37" stroke="#1a1f28" strokeWidth="1.8" />
            <circle cx="19" cy="37" r="3" fill="#D4AF37" stroke="#7c5c10" strokeWidth="1" />
            <circle cx="12" cy="14" r="3.2" fill="#11161f" />
            <circle cx="26" cy="24" r="3.2" fill="#11161f" />
            <circle cx="19" cy="19" r="3.2" fill="#11161f" />
            <circle cx="12" cy="49" r="3.2" fill="#11161f" />
            <circle cx="26" cy="49" r="3.2" fill="#11161f" />
            <circle cx="12" cy="63" r="3.2" fill="#11161f" />
            <circle cx="26" cy="63" r="3.2" fill="#11161f" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_30%,#102e4a_0%,#07182a_70%,#040d18_100%)]">
      <svg viewBox="0 0 220 120" className="h-24 w-44" aria-hidden="true">
        <g transform="translate(66, 18) rotate(-10)">
          <rect x="0" y="0" width="52" height="76" rx="7" fill="#fffdf5" stroke="#D4AF37" strokeWidth="2" />
          <text x="12" y="22" fontSize="14" fontWeight="900" fill={id === "baccarat" ? "#b91c1c" : "#0f172a"}>
            {id === "baccarat" ? "9" : "A"}
          </text>
          <text x="26" y="52" textAnchor="middle" fontSize="24" fill={id === "baccarat" ? "#b91c1c" : "#0f172a"}>
            {id === "baccarat" ? "♦" : "♠"}
          </text>
        </g>
        <g transform="translate(106, 22) rotate(10)">
          <rect x="0" y="0" width="52" height="76" rx="7" fill="#fffdf5" stroke="#D4AF37" strokeWidth="2" />
          <text x="12" y="22" fontSize="14" fontWeight="900" fill="#b91c1c">
            {id === "baccarat" ? "K" : "A"}
          </text>
          <text x="26" y="52" textAnchor="middle" fontSize="24" fill="#b91c1c">♥</text>
        </g>
      </svg>
    </div>
  );
}

function GameCard({
  entry,
  onSelect,
  playLabel,
  aspectClass = "aspect-[4/3]",
}: {
  entry: VipGameEntry;
  onSelect: (id: VipGameId) => void;
  playLabel: string;
  aspectClass?: string;
}) {
  const Icon = entry.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(entry.id)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-[22px] gold-frame p-[2px] text-left transition-transform duration-300 hover:-translate-y-1 hover:gold-glow-strong"
    >
      <div className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#071b2e]">
        <div className={`relative w-full overflow-hidden bg-[#051324] ${aspectClass}`}>
          {entry.image ? (
            <img
              src={entry.image}
              alt={`${entry.title} — ${entry.meta}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <BespokeGameCover id={entry.id} />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071b2e] via-[#071b2e]/25 to-transparent" />
          <span className="absolute left-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full gold-frame text-[#051324] shadow-md">
            <Icon className="h-4 w-4" />
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              {entry.meta}
            </p>
            <h3 className="mt-1 font-display text-base font-bold leading-snug text-[#FFF3C4]">
              {entry.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9FB3C8]">
              {entry.subtitle}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD147] transition-transform group-hover:translate-x-0.5">
            {playLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </button>
  );
}

export default function GamingHub() {
  const { t } = useLang();
  const { chips, refill } = useVipChips();
  const { muted, toggle: toggleMute } = useSoundMute();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showBonus, setShowBonus] = useState(false);

  const paramGame = searchParams.get("game");
  const paramTab = searchParams.get("tab") || undefined;
  const activeGame: VipGameId | null =
    paramGame && VALID_GAME_IDS.has(paramGame) ? (paramGame as VipGameId) : null;

  const [lastScrolledGame, setLastScrolledGame] = useState<string | null>(null);
  useEffect(() => {
    if (activeGame && activeGame !== lastScrolledGame) {
      setLastScrolledGame(activeGame);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (!activeGame && lastScrolledGame) {
      setLastScrolledGame(null);
    }
  }, [activeGame, lastScrolledGame]);

  const selectGame = (id: VipGameId | null, tab?: string) => {
    const next = new URLSearchParams(searchParams);
    if (id) {
      next.set("game", id);
      if (tab) next.set("tab", tab);
      else next.delete("tab");
    } else {
      next.delete("game");
      next.delete("tab");
    }
    setSearchParams(next, { replace: false });
  };

  const handleRefill = () => {
    refill();
    toast.success("+2,500 Virtual VIP Chips added!");
  };

  const flagship = CORE_EIGHT_GAMES[0]; // Turkish Okey VIP
  const rowFour = CORE_EIGHT_GAMES.slice(1, 5); // Mahjong, Jewels, UNO, Empire
  const rowThree = CORE_EIGHT_GAMES.slice(5, 8); // Dots, Classics Suite, Arcade Suite
  const activeMeta = VIP_GAMES.find((g) => g.id === activeGame) || null;

  const classicsInitialTab: ClassicsTab =
    paramTab === "backgammon" || paramTab === "dominoes" ? paramTab : "chess";
  const arcadeInitialTab: ArcadeTab =
    paramTab === "yamb" || paramTab === "slots" ? paramTab : "rummy";

  return (
    <div className="space-y-6">
      {/* Shared Virtual VIP Wallet Bar */}
      <div className="rounded-2xl royal-panel px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full gold-frame px-3.5 py-1.5 text-[#051324] shadow-[0_0_20px_rgba(255,209,71,0.25)]">
              <Coins className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap font-display text-xs font-black tracking-wider">
                {chips.toLocaleString()} {t("hub.vipChips")}
              </span>
            </div>

            <button
              type="button"
              onClick={handleRefill}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#D4AF37]/45 bg-[#051324] px-3 text-[10px] font-bold uppercase tracking-wider text-[#FFD147] transition-colors hover:border-[#FFD147]"
            >
              <Plus className="h-3 w-3" />
              {t("hub.refill")}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#051324] text-[#FFD147] transition-colors hover:border-[#FFD147]"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#9FB3C8]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
              {t("hub.virtualNote")}
            </span>
          </div>

          {activeGame ? (
            <button
              type="button"
              onClick={() => selectGame(null)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/50 bg-[#051324] px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F2E4BE] transition-colors hover:border-[#FFD147]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FFD147]" />
              {t("hub.backToHub")}
            </button>
          ) : null}
        </div>
      </div>

      {/* Active Game Arena OR Hub Showcase */}
      {activeGame && activeMeta ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D4AF37]">
                {activeMeta.meta}
              </p>
              <h2 className="font-display text-2xl font-bold gold-gradient-text sm:text-3xl">
                {activeMeta.title}
              </h2>
            </div>

            {/* Compact horizontal switcher across all 8 core games */}
            <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
              {CORE_EIGHT_GAMES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => selectGame(g.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    activeGame === g.id
                      ? "gold-frame text-[#051324]"
                      : "border border-[#D4AF37]/30 bg-[#071b2e] text-[#C6D5E4] hover:border-[#FFD147] hover:text-[#FFF3C4]"
                  }`}
                >
                  {g.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {activeGame === "okey" ? <OkeyGame /> : null}
          {activeGame === "mahjong" ? <MahjongGame /> : null}
          {activeGame === "jewels" ? <JewelsGame /> : null}
          {activeGame === "uno" ? <UnoGame /> : null}
          {activeGame === "empire" ? <EmpireBoardGame /> : null}
          {activeGame === "dots" ? <DotsBoxesGame /> : null}
          {activeGame === "classics" ? <ClassicsSuite initialTab={classicsInitialTab} /> : null}
          {activeGame === "arcade" ? <ArcadeSuite initialTab={arcadeInitialTab} /> : null}
          {activeGame === "bridge" ? <BridgeGame /> : null}
          {activeGame === "baccarat" ? <BaccaratGame /> : null}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Flagship Hero Card — Turkish Okey VIP */}
          <button
            type="button"
            onClick={() => selectGame("okey")}
            className="group block w-full overflow-hidden rounded-[26px] gold-frame p-[2.5px] text-left shadow-[0_26px_65px_-24px_rgba(0,0,0,0.9)] transition-transform duration-300 hover:-translate-y-0.5 hover:gold-glow-strong"
          >
            <div className="relative grid overflow-hidden rounded-[23.5px] bg-[#06182a] lg:grid-cols-[1.25fr_1fr]">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0a2d1f] lg:aspect-auto lg:min-h-[300px]">
                <img
                  src={flagship.image}
                  alt="Turkish Okey VIP — 4-player baize table with 3D ivory tiles and two-tier oak rack"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06182a] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#06182a]/35 lg:to-[#06182a]" />
              </div>

              <div className="flex flex-col justify-center p-5 sm:p-7 lg:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#FFD147]">
                  {flagship.meta}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold leading-tight gold-gradient-text sm:text-3xl lg:text-4xl">
                  {t("okey.title")}
                </h2>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#C6D5E4] sm:text-sm">
                  {flagship.subtitle}
                </p>
                <div className="mt-5">
                  <span className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full gold-frame px-5 text-xs font-black uppercase tracking-[0.18em] text-[#051324] shadow-[0_10px_24px_rgba(255,209,71,0.28)]">
                    {t("hub.playNow")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </div>
          </button>

          {/* 4 Featured Single Games */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rowFour.map((entry) => (
              <GameCard
                key={entry.id}
                entry={entry}
                onSelect={(id) => selectGame(id)}
                playLabel={t("hub.playNow")}
              />
            ))}
          </div>

          {/* 3 Tactical & Multi-Table Suites */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {rowThree.map((entry) => (
              <GameCard
                key={entry.id}
                entry={entry}
                onSelect={(id) => selectGame(id)}
                playLabel={t("hub.playNow")}
                aspectClass="aspect-[16/10]"
              />
            ))}
          </div>

          {/* Secondary Bonus Salon Tables (Bridge & Baccarat) */}
          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051324]/75">
            <button
              type="button"
              onClick={() => setShowBonus((s) => !s)}
              className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
                {t("hub.bonusTitle")} · Contract Bridge & Baccarat
              </span>
              {showBonus ? (
                <ChevronUp className="h-4 w-4 text-[#FFD147]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#FFD147]" />
              )}
            </button>
            {showBonus ? (
              <div className="grid grid-cols-1 gap-4 border-t border-[#D4AF37]/15 p-4 sm:grid-cols-2">
                {BONUS_GAMES.map((entry) => (
                  <GameCard
                    key={entry.id}
                    entry={entry}
                    onSelect={(id) => selectGame(id)}
                    playLabel={t("hub.playNow")}
                    aspectClass="aspect-[16/9]"
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
