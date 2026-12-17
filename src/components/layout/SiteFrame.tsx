import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  Coins,
  Compass,
  Crown,
  Gamepad2,
  HeartHandshake,
  MessageCircle,
  PanelRight,
  Sparkles,
  User,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { LANGUAGE_OPTIONS, useLanguage } from "@/components/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { SITE_MOTTO, WORLDS } from "@/lib/puzzle";
import { CORE_EIGHT_GAMES } from "@/lib/vipGamesMeta";
import { useVipChips } from "@/lib/vipChips";
import { useSoundMute } from "@/lib/soundFx";

export default function SiteFrame({
  wide = false,
  full = false,
  children,
}: {
  wide?: boolean;
  full?: boolean;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { chips } = useVipChips();
  const { muted, toggle: toggleMute } = useSoundMute();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [rippleKey, setRippleKey] = useState<string | null>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { to: "/", label: t("nav.worlds"), icon: Compass },
    { to: "/gaming", label: t("nav.gaming"), icon: Gamepad2, accent: true },
    { to: "/chat", label: t("nav.chat"), icon: MessageCircle },
    { to: "/photos", label: t("nav.photos"), icon: Camera },
    { to: "/hangouts", label: t("nav.hangouts"), icon: CalendarDays },
    { to: "/fun", label: t("nav.fun"), icon: Sparkles },
    { to: "/community", label: t("nav.community"), icon: HeartHandshake },
  ];

  useEffect(() => {
    setDrawerOpen(false);
    setLangOpen(false);
    setRippleKey(location.pathname + Date.now());
    const timer = setTimeout(() => setRippleKey(null), 880);
    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  useEffect(() => {
    setNameInput(user.name);
  }, [user.name]);

  useEffect(() => {
    if (!langOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned) updateProfile({ name: cleaned });
  };

  return (
    <div className="mitrox-main-wrapper relative flex min-h-screen w-full flex-col pt-14">
      {/* Liquid water-ripple transition */}
      {rippleKey ? (
        <div
          key={rippleKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <div className="ripple-wash" />
          <div className="ripple-wave" />
        </div>
      ) : null}

      {/* Compact fixed top header strictly within 100vw (h-14 = 56px) */}
      <header className="fixed inset-x-0 top-0 z-40 h-14 w-full max-w-[100vw] border-b border-[rgba(212,175,55,0.28)] bg-[#051324]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-2 px-2.5 sm:gap-4 sm:px-5">
          {/* Left: ← MITROX portal button + compact SEE & ENJOY logo */}
          <div className="flex min-w-0 shrink items-center gap-1.5 sm:gap-2.5">
            <a
              href="https://mitrox-portal.vercel.app"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#D4AF37]/60 bg-[#081f36] px-2 text-[10px] font-bold tracking-[0.12em] text-[#FFD147] whitespace-nowrap transition-colors hover:border-[#FFD147] hover:bg-[#0d2c4a] sm:px-2.5 sm:text-[11px]"
              aria-label="Back to MITROX Portal"
            >
              <ArrowLeft className="h-3 w-3 shrink-0" />
              <span>MITROX</span>
            </a>

            <Link to="/" className="group flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg gold-frame p-[1.5px] shadow-[0_0_16px_rgba(255,209,71,0.24)] transition-transform group-hover:scale-105">
                <span className="flex h-full w-full items-center justify-center rounded-[6.5px] bg-[#051324] font-display text-[11px] font-black tracking-wider gold-gradient-text">
                  S&amp;E
                </span>
              </span>
              <span className="truncate font-display text-xs font-bold tracking-[0.12em] gold-gradient-text whitespace-nowrap sm:text-sm">
                SEE &amp; ENJOY
              </span>
            </Link>
          </div>

          {/* Center: Clean single-line desktop navigation links */}
          <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active =
                item.to === "/"
                  ? location.pathname === "/" || location.pathname.startsWith("/c/")
                  : location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 border-b-2 py-1 text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "border-[#FFD147] text-[#FFD147]"
                      : item.accent
                        ? "border-transparent text-[#FFF3C4] hover:border-[#FFD147]/70 hover:text-[#FFD147]"
                        : "border-transparent text-[#C6D5E4] hover:border-[#FFD147]/50 hover:text-[#FFF3C4]"
                  }`}
                >
                  {item.accent ? <Crown className="h-3.5 w-3.5 text-[#FFD147]" /> : null}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Single DE ▾ language dropdown + SEITENPANEL drawer button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Compact VIP Arcade quick icon on medium screens where full nav is collapsed */}
            <Link
              to="/gaming"
              className={`hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold tracking-wide whitespace-nowrap sm:inline-flex xl:hidden ${
                location.pathname === "/gaming"
                  ? "gold-frame text-[#051324]"
                  : "border border-[#D4AF37]/45 bg-[#081f36] text-[#FFD147] hover:border-[#FFD147]"
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              <span>{t("nav.gaming")}</span>
            </Link>

            {/* Single compact 8-language dropdown (replaces wide DE BS TR row) */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                aria-label="Select language"
                className="inline-flex h-8 min-w-[54px] items-center justify-center gap-1 rounded-lg border border-[#D4AF37]/50 bg-[#081f36] px-2 text-[11px] font-bold tracking-wider text-[#FFF3C4] whitespace-nowrap transition-colors hover:border-[#FFD147]"
              >
                <span>{language}</span>
                <ChevronDown
                  className={`h-3 w-3 text-[#FFD147] transition-transform duration-150 ${
                    langOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {langOpen ? (
                <div
                  role="listbox"
                  aria-label="Languages"
                  className="absolute right-0 mt-1.5 w-44 overflow-hidden rounded-xl border border-[#D4AF37] bg-[#06182c] py-1 shadow-[0_18px_40px_rgba(0,0,0,0.85)]"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? "bg-[#D4AF37]/20 font-bold text-[#FFD147]"
                            : "text-[#D7E3EF] hover:bg-[#0d2a47] hover:text-[#FFF3C4]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-7 font-mono text-[10px] font-bold text-[#FFD147]">
                            {opt.code}
                          </span>
                          <span className="truncate">{opt.native}</span>
                        </span>
                        {selected ? <Check className="h-3.5 w-3.5 text-[#FFD147]" /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* SEITENPANEL quick-access drawer button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Seitenpanel"
              aria-expanded={drawerOpen}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/60 bg-[#081f36] text-[#FFD147] transition-colors hover:border-[#FFD147] hover:bg-[#0d2c4a] sm:w-auto sm:gap-1.5 sm:px-2.5"
            >
              <PanelRight className="h-4 w-4" />
              <span className="hidden text-[10px] font-bold tracking-[0.14em] text-[#FFF3C4] whitespace-nowrap md:inline">
                {t("drawer.title")}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Gold-bordered SEITENPANEL slide-over drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Seitenpanel">
          <button
            type="button"
            aria-label="Close Seitenpanel"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#020a14]/78 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-[min(340px,90vw)] flex-col border-l-2 border-[#D4AF37] bg-[#051324] shadow-[-16px_0_48px_rgba(0,0,0,0.85)]">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#D4AF37]/30 px-4 py-3.5">
              <div>
                <p className="font-display text-sm font-bold tracking-[0.18em] gold-gradient-text">
                  {t("drawer.title")}
                </p>
                <p className="text-[11px] tabular-nums text-[#9FB3C8]">
                  <span className="inline-flex items-center gap-1 text-[#FFD147]">
                    <Coins className="h-3 w-3" />
                    {chips.toLocaleString()} {t("hub.vipChips")}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute sound" : "Mute sound"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#081f36] text-[#FFD147] hover:border-[#FFD147]"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={t("ui.close")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#081f36] text-[#FFD147] hover:border-[#FFD147]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
              {/* Dedicated Featured Slot for Omnarium */}
              <a
                href="https://mitrox-portal.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-xl border border-[#D4AF37] bg-[linear-gradient(145deg,#102b47_0%,#06182c_68%,#1d1709_100%)] p-3.5 transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-[#D4AF37] uppercase">
                    {t("drawer.featured")}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#FFD147] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg gold-frame text-[#051324] font-display text-sm font-black">
                    Ω
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base font-bold gold-gradient-text">Omnarium</p>
                    <p className="text-[11px] leading-snug text-[#C6D5E4]">
                      {t("drawer.omnariumDesc")}
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] font-semibold text-[#FFD147]">
                  {t("drawer.omnariumCta")} →
                </p>
              </a>

              {/* All 8 VIP Games quick access */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-display text-xs font-bold tracking-[0.14em] text-[#FFD147]">
                    {t("drawer.vipGames")}
                  </h3>
                  <Link
                    to="/gaming"
                    className="text-[11px] font-semibold text-[#9FB3C8] hover:text-[#FFD147]"
                  >
                    {t("hub.allGames")} →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CORE_EIGHT_GAMES.map((g) => {
                    const Icon = g.icon;
                    return (
                      <Link
                        key={g.id}
                        to={`/gaming?game=${g.id}`}
                        className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#081d33] px-2.5 py-2 text-[11px] font-medium text-[#E4EDF6] transition-colors hover:border-[#D4AF37] hover:bg-[#0d2a47] hover:text-[#FFD147]"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#FFD147]" />
                        <span className="truncate">{g.shortLabel}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* All See & Enjoy Sections */}
              <div>
                <h3 className="mb-2 font-display text-xs font-bold tracking-[0.14em] text-[#FFD147]">
                  {t("drawer.sections")}
                </h3>
                <div className="space-y-1">
                  {[
                    ...navItems,
                    { to: "/video", label: t("nav.video"), icon: Video },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#D4AF37]/20 font-bold text-[#FFD147]"
                            : "text-[#D7E3EF] hover:bg-[#0a223b] hover:text-[#FFF3C4]"
                        }`}
                      >
                        <Icon className="h-4 w-4 text-[#FFD147]" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>

                {/* Four Puzzle Worlds */}
                <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-[#D4AF37]/15 pt-3">
                  {WORLDS.map((w) => {
                    const WIcon = w.icon;
                    return (
                      <Link
                        key={w.slug}
                        to={`/c/${w.slug}`}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-[#9FB3C8] hover:bg-[#0a223b] hover:text-[#FFF3C4]"
                      >
                        <WIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span className="truncate">{w.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Neighbour Profile Name Editor */}
              <form onSubmit={handleSaveName} className="border-t border-[#D4AF37]/20 pt-3.5">
                <label
                  htmlFor="seitenpanel-name"
                  className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#C6D5E4]"
                >
                  <User className="h-3.5 w-3.5 text-[#FFD147]" />
                  <span>{t("drawer.profile")}</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="seitenpanel-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={28}
                    className="h-9 min-w-0 flex-1 rounded-lg border border-[#D4AF37]/35 bg-[#071b2e] px-3 text-xs text-[#FFF3C4] focus:border-[#FFD147] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-9 shrink-0 rounded-lg gold-frame px-3.5 text-xs font-bold text-[#051324]"
                  >
                    {t("ui.save")}
                  </button>
                </div>
              </form>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main content */}
      <main
        className={`mx-auto w-full max-w-[100vw] flex-1 px-3 py-6 sm:px-6 sm:py-9 ${
          full ? "max-w-7xl" : wide ? "max-w-5xl" : "max-w-3xl"
        }`}
      >
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-10 w-full border-t border-[rgba(212,175,55,0.18)] bg-[#051324]/75 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="font-display text-xs font-bold tracking-[0.2em] gold-gradient-text">
              SEE &amp; ENJOY · MITROX
            </p>
            <p className="mt-0.5 text-[11px] text-[#7E93AB]">
              Connect · Enjoy · Share — {SITE_MOTTO}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#9FB3C8]">
            <Link to="/gaming" className="font-semibold text-[#FFD147] hover:underline">
              {t("nav.gaming")}
            </Link>
            <Link to="/c/trips" className="hover:text-[#FFD147]">Trips</Link>
            <Link to="/c/pets" className="hover:text-[#FFD147]">Pets</Link>
            <Link to="/c/diy" className="hover:text-[#FFD147]">DIY</Link>
            <Link to="/c/help" className="hover:text-[#FFD147]">Help</Link>
            <Link to="/chat" className="hover:text-[#FFD147]">{t("nav.chat")}</Link>
            <Link to="/video" className="hover:text-[#FFD147]">{t("nav.video")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
