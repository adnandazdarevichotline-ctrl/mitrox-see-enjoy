import { useEffect } from "react";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import { useLang } from "@/components/LanguageContext";
import GamingHub from "@/components/games/GamingHub";
import QuizFeature from "@/components/features/QuizFeature";
import SurpriseFeature from "@/components/features/SurpriseFeature";
import PoemsFeature from "@/components/features/PoemsFeature";
import BooksFeature from "@/components/features/BooksFeature";
import ChallengesFeature from "@/components/features/ChallengesFeature";

export default function FunPage() {
  const { t } = useLang();

  useEffect(() => {
    document.title = "Fun — SEE & ENJOY by MITROX";
  }, []);

  return (
    <SiteFrame full>
      <PageHead
        eyebrow={t("fun.eyebrow")}
        title={t("fun.title")}
        text={t("fun.subtitle")}
      />

      <GamingHub />

      <div className="mt-10 border-t border-[rgba(255,209,71,0.18)] pt-8">
        <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.34em] text-[#7E93AB]">
          {t("hub.communityCorner")}
        </p>
        <div className="space-y-6">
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
        </div>
      </div>
    </SiteFrame>
  );
}
