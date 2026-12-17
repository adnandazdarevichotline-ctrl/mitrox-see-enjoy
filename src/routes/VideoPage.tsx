import { useEffect } from "react";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import CallFeature from "@/components/features/CallFeature";

export default function VideoPage() {
  useEffect(() => {
    document.title = "Video & Calls — SEE & ENJOY by MITROX";
  }, []);

  return (
    <SiteFrame>
      <PageHead
        eyebrow="VIDEO"
        title="Face to face, for free"
        text="Drop into the open lounge, open a private room for your project, or practise a language with a neighbour. No account, no download."
      />
      <Section title="Open lounge" hint="24 / 7">
        <CallFeature room="SeeEnjoy-OpenLounge" mode="join" />
      </Section>
      <Section title="Your own room">
        <CallFeature room="SeeEnjoy-OpenLounge" mode="create" />
      </Section>
      <Section title="Language exchange">
        <CallFeature room="SeeEnjoy-OpenLounge" mode="exchange" />
      </Section>
    </SiteFrame>
  );
}
