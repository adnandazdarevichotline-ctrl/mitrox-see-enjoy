import { createFileRoute } from "@tanstack/react-router";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import QuizFeature from "@/components/features/QuizFeature";
import SurpriseFeature from "@/components/features/SurpriseFeature";
import PoemsFeature from "@/components/features/PoemsFeature";
import BooksFeature from "@/components/features/BooksFeature";
import ChallengesFeature from "@/components/features/ChallengesFeature";

export const Route = createFileRoute("/fun")({
  head: () => ({
    meta: [
      { title: "Fun — SEE & ENJOY by MITROX" },
      { name: "description", content: "The playful corner of SEE & ENJOY: a daily surprise box, a community quiz, poems, first chapters and monthly challenges." },
    ],
  }),
  component: FunPage,
});

function FunPage() {
  return (
    <SiteFrame>
      <PageHead
        eyebrow="FUN"
        title="Play a little every day"
        text="A surprise box, a quiz against your neighbours, poems, first chapters and a monthly challenge. All of it free, all of it community-made."
      />
      <Section title="Daily surprise">
        <SurpriseFeature />
      </Section>
      <Section title="Community quiz" hint="2–8 players">
        <QuizFeature />
      </Section>
      <Section title="Poets' window">
        <PoemsFeature />
      </Section>
      <Section title="Books & first chapters">
        <BooksFeature room="SeeEnjoy-books" />
      </Section>
      <Section title="Monthly challenges">
        <ChallengesFeature />
      </Section>
    </SiteFrame>
  );
}