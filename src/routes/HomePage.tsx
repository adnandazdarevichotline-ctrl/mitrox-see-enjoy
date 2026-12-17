import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Crown } from "lucide-react";
import SiteFrame from "@/components/layout/SiteFrame";
import PuzzleGrid from "@/components/puzzle/PuzzleGrid";
import { useLang } from "@/components/LanguageContext";
import { VIP_GAME_IMAGES } from "@/lib/vipGamesMeta";

const QUICK_LAUNCH = [
  { label: "Okey VIP", to: "/gaming?game=okey" },
  { label: "Mahjong", to: "/gaming?game=mahjong" },
  { label: "UNO VIP", to: "/gaming?game=uno" },
  { label: "Jewels", to: "/gaming?game=jewels" },
  { label: "Empire", to: "/gaming?game=empire" },
  { label: "Royal 777 Slots", to: "/gaming?game=arcade&tab=slots" },
];

export default function HomePage() {
  const { t } = useLang();

  useEffect(() => {
    document.title = "SEE & ENJOY — Connect · Enjoy · Share by MITROX";
  }, []);

  return (
    <SiteFrame wide>
      <section className="text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.5em] text-[#7E93AB] sm:text-[10px]">
          {t("home.kicker")}
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold leading-tight gold-gradient-text sm:text-4xl">
          {t("home.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#9FB3C8] sm:text-sm">
          {t("home.subtitle")}
        </p>
      </section>

      <div className="mt-7 sm:mt-9">
        <PuzzleGrid />
      </div>

      <p className="mt-7 text-center font-script text-xl text-[#FFD147] sm:text-2xl">
        Together is better!
      </p>

      {/* Permanent MITROX VIP Gaming & Arcade Entry Banner */}
      <section className="mt-9 sm:mt-11">
        <div className="overflow-hidden rounded-[26px] gold-frame p-[2.5px] shadow-[0_26px_60px_-24px_rgba(0,0,0,0.88)]">
          <div className="grid overflow-hidden rounded-[23.5px] bg-[linear-gradient(135deg,#081f38_0%,#051324_62%,#071b2e_100%)] md:grid-cols-[1.05fr_1.35fr]">
            <Link
              to="/gaming?game=okey"
              className="group relative block aspect-[16/10] w-full overflow-hidden bg-[#0a2d1f] md:aspect-auto md:min-h-[220px]"
            >
              <img
                src={VIP_GAME_IMAGES.okey}
                alt="MITROX VIP Gaming & Arcade featuring 3D Turkish Okey"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#051324] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#051324]" />
            </Link>

            <div className="flex flex-col justify-center p-5 sm:p-7">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#FFD147]">
                <Crown className="h-3.5 w-3.5" />
                {t("home.arcadeKicker")}
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold gold-gradient-text sm:text-2xl">
                {t("home.arcadeTitle")}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#C6D5E4] sm:text-[13px]">
                {t("home.arcadeDesc")}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  to="/gaming"
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full gold-frame px-5 text-[11px] font-black uppercase tracking-[0.16em] text-[#051324] transition-transform hover:-translate-y-0.5"
                >
                  {t("home.arcadeCta")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#D4AF37]/20 pt-3">
                {QUICK_LAUNCH.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="whitespace-nowrap text-[11px] font-semibold text-[#F2E4BE] transition-colors hover:text-[#FFD147]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
