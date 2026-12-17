import { createFileRoute } from "@tanstack/react-router";
import SiteFrame from "@/components/layout/SiteFrame";
import PageHead from "@/components/layout/PageHead";
import Section from "@/components/layout/Section";
import PetGallery from "@/components/features/PetGallery";

export const Route = createFileRoute("/photos")({
  head: () => ({
    meta: [
      { title: "Photos — SEE & ENJOY by MITROX" },
      { name: "description", content: "The community photo wall: pets, workshops, trips and the faces behind the names. Post yours in seconds." },
    ],
  }),
  component: PhotosPage,
});

function PhotosPage() {
  return (
    <SiteFrame>
      <PageHead
        eyebrow="PHOTOS"
        title="The faces of the community"
        text="Post a photo of your pet, your repaired shelf or your last trip. Every picture here was shared by a neighbour."
      />
      <Section title="Photo wall" hint="Pets · Repairs · Trips">
        <PetGallery />
      </Section>
    </SiteFrame>
  );
}