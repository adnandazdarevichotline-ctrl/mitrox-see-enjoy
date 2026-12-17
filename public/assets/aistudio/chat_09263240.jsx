import { createFileRoute } from "@tanstack/react-router";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import ChatButton from "@/components/ChatButton";
import { WORLDS, roomFor } from "@/lib/puzzle";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Chat — SEE & ENJOY by MITROX" },
      { name: "description", content: "Live chat rooms for every golden puzzle piece: trips, pets, DIY and help for all. Say hello in your language." },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  return (
    <SiteFrame>
      <PageHead
        eyebrow="CHAT"
        title="Live rooms"
        text="Every piece of every world has its own room. Open one and the neighbours who know that subject are already there."
      />

      <Section title="Open lounge" hint="Everyone welcome">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl royal-card px-3 py-2.5">
          <div>
            <p className="font-display text-sm font-bold text-[#F2E4BE]">Open Lounge</p>
            <p className="text-[11px] text-[#7E93AB]">German, English, Bosnian, Turkish and more</p>
          </div>
          <ChatButton room="SeeEnjoy-OpenLounge" title="Open Lounge" />
        </div>
      </Section>

      {WORLDS.map((world) => {
        const WorldIcon = world.icon;
        return (
          <Section key={world.slug} title={world.label}>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {world.tiles.map((tile) => (
                <div
                  key={tile.id}
                  className="flex items-center justify-between gap-2 rounded-xl royal-card px-3 py-2"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <WorldIcon className="h-3.5 w-3.5 shrink-0 text-[#FFD147]" />
                    <span className="truncate text-[12px] text-[#D7E3EF]">{tile.label}</span>
                  </span>
                  <ChatButton room={roomFor(world.slug, tile.id)} title={tile.label} />
                </div>
              ))}
            </div>
          </Section>
        );
      })}
    </SiteFrame>
  );
}