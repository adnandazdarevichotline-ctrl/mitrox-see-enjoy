import { createFileRoute } from "@tanstack/react-router";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import EventsFeature from "@/components/features/EventsFeature";

export const Route = createFileRoute("/hangouts")({
  head: () => ({
    meta: [
      { title: "Hangouts — SEE & ENJOY by MITROX" },
      { name: "description", content: "Bowling, darts, walks and BBQs organised by neighbours. Join with one click or host your own hangout." },
    ],
  }),
  component: HangoutsPage,
});

function HangoutsPage() {
  return (
    <SiteFrame>
      <PageHead
        eyebrow="HANGOUTS"
        title="Meet in real life"
        text="Real meetups posted by the community: bowling, darts, walks, BBQs. Join with one click, or open your own evening."
      />
      <Section title="Upcoming hangouts" hint="1-click RSVP">
        <EventsFeature mode="browse" />
      </Section>
      <Section title="Host a hangout">
        <EventsFeature mode="create" />
      </Section>
    </SiteFrame>
  );
}