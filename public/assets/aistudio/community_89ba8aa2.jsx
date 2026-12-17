import { createFileRoute } from "@tanstack/react-router";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import MemberWall from "@/components/features/MemberWall";
import GiftsFeature from "@/components/features/GiftsFeature";
import InviteFeature from "@/components/features/InviteFeature";
import FounderFeature from "@/components/features/FounderFeature";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — SEE & ENJOY by MITROX" },
      { name: "description", content: "The member wall, Give & Take 0€, personal invites and the founder club: the people behind SEE & ENJOY." },
    ],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  return (
    <SiteFrame>
      <PageHead
        eyebrow="COMMUNITY"
        title="The people behind the pieces"
        text="Sign the member wall, give something away for 0€, invite three friends, or take one of the remaining founder badges."
      />
      <Section title="Member wall" hint="Say hello">
        <MemberWall />
      </Section>
      <Section title="Give & Take 0€">
        <GiftsFeature mode="browse" />
      </Section>
      <Section title="Your personal invite">
        <InviteFeature />
      </Section>
      <Section title="Founder club">
        <FounderFeature />
      </Section>
    </SiteFrame>
  );
}