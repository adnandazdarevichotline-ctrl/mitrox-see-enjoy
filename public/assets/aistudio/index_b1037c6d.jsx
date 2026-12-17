import { createFileRoute } from "@tanstack/react-router";
import SiteFrame from "@/components/layout/SiteFrame";
import PuzzleGrid from "@/components/puzzle/PuzzleGrid";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SEE & ENJOY — Connect · Enjoy · Share by MITROX" },
      {
        name: "description",
        content:
          "SEE & ENJOY by MITROX: four golden worlds for trips, pets, DIY repairs and help for all. Community posts, guides, photo sharing and live calls from your neighbours.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteFrame wide>
      <section className="text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.5em] text-[#7E93AB] sm:text-[10px]">
          MITROX · Community Studio
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold leading-tight gold-gradient-text sm:text-4xl">
          Four worlds. One glowing community.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#9FB3C8] sm:text-sm">
          Every golden piece is a door. Choose one, meet your neighbours, and share what you know.
        </p>
      </section>

      <div className="mt-7 sm:mt-9">
        <PuzzleGrid />
      </div>

      <p className="mt-7 text-center font-script text-xl text-[#FFD147] sm:text-2xl">
        Together is better!
      </p>
    </SiteFrame>
  );
}