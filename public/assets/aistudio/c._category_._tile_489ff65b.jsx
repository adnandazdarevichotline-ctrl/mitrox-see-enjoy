import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import SiteFrame from "@/components/layout/SiteFrame";
import TileWall from "@/components/puzzle/TileWall";
import ChatButton from "@/components/ChatButton";
import CallButton from "@/components/CallButton";
import { getTile, roomFor } from "@/lib/puzzle";

export const Route = createFileRoute("/c/$category_/$tile")({
  loader: ({ params }) => {
    const found = getTile(params.category, params.tile);
    if (!found) throw notFound();
    return {
      worldSlug: found.world.slug,
      worldLabel: found.world.label,
      tileId: found.tile.id,
      label: found.tile.label,
      blurb: found.tile.blurb,
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.label ?? "Community"} — ${loaderData?.worldLabel ?? "SEE & ENJOY"}` },
      {
        name: "description",
        content: `${loaderData?.label ?? "Community"}: ${loaderData?.blurb ?? "guides, photos and neighbours"} — SEE & ENJOY by MITROX.`,
      },
    ],
  }),
  component: TilePage,
});

function TilePage() {
  const { category, tile: tileId } = Route.useParams();
  const found = getTile(category, tileId);
  if (!found) return null;

  const { world, tile } = found;
  const Icon = tile.icon;
  const room = roomFor(world.slug, tile.id);

  return (
    <SiteFrame>
      <Link
        to="/c/$category"
        params={{ category: world.slug }}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-[rgba(255,209,71,0.3)] px-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F2E4BE] transition-colors hover:border-[#FFD147] hover:text-[#FFF3C4]"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#FFD147]" />
        {world.label}
      </Link>

      <div className="mt-4 overflow-hidden rounded-[26px] gold-frame p-[3px]">
        <div className="relative aspect-[16/7] overflow-hidden rounded-[23px] bg-[#071b2e] sm:aspect-[16/4]">
          <img src={tile.photo || world.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051324] via-[#051324]/80 to-[#051324]/20" />
          <div className="relative flex h-full flex-col justify-center gap-1.5 p-5 sm:p-7">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[rgba(255,209,71,0.45)] bg-[#051324]/75 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.26em] text-[#FFD147]">
              <Icon className="h-3 w-3" />
              {world.kicker}
            </span>
            <h1 className="font-display text-lg font-bold uppercase tracking-[0.08em] text-[#FFF3C4] sm:text-2xl">
              {tile.label}
            </h1>
            <p className="max-w-md text-[11px] leading-relaxed text-[#C6D5E4] sm:text-sm">{tile.blurb}</p>
          </div>
        </div>
      </div>

      <section className="mt-6 rounded-2xl royal-panel p-4 sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#7E93AB]">The short guide</p>
        <ol className="mt-3 space-y-2.5">
          {tile.tips.map((tip, index) => (
            <li key={tip} className="flex gap-3 text-[13px] leading-relaxed text-[#D7E3EF]">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full gold-frame font-display text-[10px] font-bold text-[#051324]">
                {index + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[rgba(255,209,71,0.16)] pt-3">
          <ChatButton room={room} title={tile.label} />
          <CallButton room={room} />
        </div>
      </section>

      <section className="mt-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#7E93AB]">Community posts</p>
        <p className="mt-1 text-xs text-[#9FB3C8]">
          Ask, answer, or share a photo of how it went. Everything here is written by neighbours.
        </p>
        <div className="mt-3">
          <TileWall room={room} />
        </div>
      </section>
    </SiteFrame>
  );
}