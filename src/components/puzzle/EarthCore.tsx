import { EARTH_IMAGE } from "@/lib/puzzle";

export default function EarthCore() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 w-[32%] -translate-x-1/2 -translate-y-1/2">
      <div className="relative aspect-square w-full">
        <div className="absolute inset-[-45%] animate-gold-pulse rounded-full bg-[radial-gradient(circle,rgba(255,209,71,0.34),rgba(224,150,18,0.12)_46%,transparent_70%)] blur-2xl" />
        <div className="absolute inset-[-16%] rounded-full border border-[rgba(255,209,71,0.26)]" />
        <div className="absolute inset-[-7%] rounded-full border border-[rgba(255,209,71,0.16)]" />
        <div className="animate-float-soft absolute inset-0 overflow-hidden rounded-full shadow-[0_0_70px_rgba(255,209,71,0.55)] ring-2 ring-[rgba(255,209,71,0.60)]">
          <img src={EARTH_IMAGE} alt="Glowing earth" className="h-full w-full object-cover" />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,0.28),transparent_46%)]" />
        </div>
      </div>
    </div>
  );
}
