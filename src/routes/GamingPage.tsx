import { useEffect } from "react";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import { useLang } from "@/components/LanguageContext";
import GamingHub from "@/components/games/GamingHub";

export default function GamingPage() {
  const { t } = useLang();

  useEffect(() => {
    document.title = "MITROX VIP Gaming & Arcade — SEE & ENJOY";
  }, []);

  return (
    <SiteFrame full>
      <PageHead
        eyebrow={t("hub.eyebrow")}
        title={t("hub.title")}
        text={t("hub.subtitle")}
      />
      <GamingHub />
    </SiteFrame>
  );
}
