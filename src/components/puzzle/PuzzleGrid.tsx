import PuzzleTile from "@/components/puzzle/PuzzleTile";
import EarthCore from "@/components/puzzle/EarthCore";
import { WORLDS } from "@/lib/puzzle";

type Edge = "top" | "right" | "bottom" | "left";

// how each of the four pieces locks into its neighbours
const EDGES: Array<{ knobs: Edge[]; sockets: Edge[] }> = [
  { knobs: ["right", "bottom"], sockets: [] },
  { knobs: ["bottom"], sockets: ["left"] },
  { knobs: ["right"], sockets: ["top"] },
  { knobs: [], sockets: ["top", "left"] },
];

export default function PuzzleGrid() {
  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      <div className="absolute inset-x-[12%] inset-y-[16%] -z-10 rounded-full bg-[radial-gradient(circle,rgba(255,209,71,0.14),transparent_68%)] blur-3xl" />
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {WORLDS.map((world, index) => (
          <PuzzleTile
            key={world.slug}
            title={world.label}
            subtitle={world.tagline}
            icon={world.icon}
            image={world.image}
            to="/c/$category"
            params={{ category: world.slug }}
            knobs={EDGES[index].knobs}
            sockets={EDGES[index].sockets}
          />
        ))}
      </div>
      <EarthCore />
    </div>
  );
}
