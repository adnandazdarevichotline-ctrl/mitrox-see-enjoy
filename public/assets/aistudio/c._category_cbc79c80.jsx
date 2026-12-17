import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import SiteFrame from "@/components/layout/SiteFrame";
import PuzzleTile from "@/components/puzzle/PuzzleTile";
import { getWorld, FAVORITES_KEY, SITE_MOTTO } from "@/lib/puzzle";

export const Route = createFileRoute("/c/$category")({
  loader: ({ params }) => {
    const world = getWorld(params.category);
    if (!world) throw notFound();
    return { slug: world.slug, label: world.label, slogan: world.slogan };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.label ?? "World"} — SEE & ENJOY by MITROX` },
      {
        name: "description",
        content: `${loaderData?.label ?? "Community"}: ${loaderData?.slogan ?? "posts, guides and photos"} — inside SEE & ENJOY by MITROX.`,
      },
    ],
  }),
  component: WorldPage,
});

function WorldPage() {
  const { category } = Route.useParams();
  const world = getWorld(category);
  const [favorites, setFavorites] = useState([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
      setFavorites(Array.isArray(stored) ? stored : []);
    } catch {
      setFavorites([]);
    }
  }, []);

  if (!world) return null;
  const Icon = world.icon;

  const toggleFavorite = (key) => {
    setFavorites((prev) => {
      const next = prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const favoriteKeys = world.tiles
    .map((tile) => `${world.slug}/${tile.id}`)
    .filter((key) => favorites.includes(key));
  const visibleTiles = onlyFavorites
    ? world.tiles.filter((tile) => favorites.includes(`${world.slug}/${tile.id}`))
    : world.tiles;

  return (
    <SiteFrame wide>
      {/* world header: photographic banner with the MITROX slogan */}
      <div className="overflow-hidden rounded-[28px] gold-frame p-[3px] shadow-[0_26px_60px_-30px_rgba(0,0,0,0.95)]">
        <div className="relative overflow-hidden rounded-[25px] bg-[#071b2e]">
          <img src={world.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051324] via-[#051324]/85 to-[#051324]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051324]/85 via-transparent to-transparent" />
          <div className="relative flex min-h-[190px] flex-col justify-center gap-2.5 p-5 sm:min-h-[250px] sm:p-9">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[rgba(255,209,71,0.45)] bg-[#051324]/75 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#FFD147] sm:text-[10px]">
              <Icon className="h-3 w-3" />
              {world.kicker}
            </span>
            <h1 className="max-w-2xl font-display text-2xl font-bold leading-[1.05] tracking-[0.01em] gold-gradient-text sm:text-[2.75rem]">
              {world.slogan}
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C6D5E4] sm:text-xs">
              {world.label} · {world.tagline}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-7 flex items-baseline justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#7E93AB]">
          Eight pieces · open one
        </p>
        <p className="font-script text-base text-[#FFD147] sm:text-lg">{world.motto}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {visibleTiles.map((tile, index) => (
          <PuzzleTile
            key={tile.id}
            variant="tile"
            title={tile.label}
            icon={tile.icon}
            image={tile.photo}
            to="/c/$category/$tile"
            params={{ category: world.slug, tile: tile.id }}
            knobs={index % 2 === 0 ? ["right"] : []}
            sockets={index % 2 === 0 ? [] : ["left"]}
            favorite={favorites.includes(`${world.slug}/${tile.id}`)}
            onToggleFavorite={() => toggleFavorite(`${world.slug}/${tile.id}`)}
          />
        ))}
      </div>

      {onlyFavorites && visibleTiles.length === 0 ? (
        <p className="mt-4 rounded-2xl royal-panel px-4 py-6 text-center text-sm text-[#9FB3C8]">
          No favourites in this world yet. Tap the star on a piece to keep it here.
        </p>
      ) : null}

      {/* bottom bar: back, the SEE & ENJOY motto, favourites */}
      <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl royal-panel px-4 py-3 sm:flex-row">
        <Link
          to="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(255,209,71,0.35)] px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F2E4BE] transition-colors hover:border-[#FFD147] hover:text-[#FFF3C4]"
        >
          <ArrowLeft className="h-4 w-4 text-[#FFD147]" />
          Back
        </Link>

        <p className="order-last text-center font-script text-lg text-[#FFD147] sm:order-none">
          {SITE_MOTTO}
        </p>

        <button
          type="button"
          onClick={() => setOnlyFavorites((value) => !value)}
          aria-pressed={onlyFavorites}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
            onlyFavorites
              ? "gold-frame text-[#051324]"
              : "border border-[rgba(255,209,71,0.35)] text-[#F2E4BE] hover:border-[#FFD147]"
          }`}
        >
          <Star className={`h-4 w-4 ${onlyFavorites ? "fill-[#051324] text-[#051324]" : "text-[#FFD147]"}`} />
          Favorites {favoriteKeys.length > 0 ? `(${favoriteKeys.length})` : ""}
        </button>
      </div>
    </SiteFrame>
  );
}