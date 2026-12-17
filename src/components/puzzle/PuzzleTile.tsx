import { Link } from "react-router-dom";
import { Star, type LucideIcon } from "lucide-react";

type Edge = "top" | "right" | "bottom" | "left";

const EDGE: Record<Edge, string> = {
  right: "right-0 top-1/2 -translate-y-1/2 translate-x-1/2",
  left: "left-0 top-1/2 -translate-y-1/2 -translate-x-1/2",
  bottom: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
  top: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2",
};

function resolveTo(to: string, params?: Record<string, string>) {
  if (!params) return to;
  let resolved = to;
  for (const [key, val] of Object.entries(params)) {
    resolved = resolved.replace(`$${key}_`, val).replace(`$${key}`, val);
  }
  return resolved;
}

interface PuzzleTileProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  image?: string;
  to: string;
  params?: Record<string, string>;
  knobs?: Edge[];
  sockets?: Edge[];
  variant?: "world" | "tile";
  favorite?: boolean;
  onToggleFavorite?: () => void;
  className?: string;
}

export default function PuzzleTile({
  title,
  subtitle,
  icon: Icon,
  image,
  to,
  params,
  knobs = [],
  sockets = [],
  variant = "world",
  favorite,
  onToggleFavorite,
  className = "",
}: PuzzleTileProps) {
  const isWorld = variant === "world";
  const href = resolveTo(to, params);

  return (
    <div className={`group relative aspect-square w-full ${className}`}>
      {/* metallic frame */}
      <div className="absolute inset-0 rounded-[26%] gold-frame puzzle-lift transition-transform duration-300 group-hover:-translate-y-0.5" />

      {/* sockets: the holes this piece slots into */}
      {sockets.map((edge) => (
        <span
          key={`socket-${edge}`}
          className={`pointer-events-none absolute z-10 h-[24%] w-[24%] rounded-full bg-[#051324] shadow-[inset_0_4px_10px_rgba(0,0,0,0.95)] ring-1 ring-[rgba(255,209,71,0.30)] ${EDGE[edge]}`}
        />
      ))}

      {/* the printed face of the piece */}
      <div className="absolute inset-[3px] overflow-hidden rounded-[25%] bg-[#071b2e]">
        {image ? (
          <img
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.06]"
          />
        ) : null}
        <div
          className={
            isWorld
              ? "absolute inset-0 bg-gradient-to-t from-[#051324] via-[#051324]/60 to-[#051324]/10"
              : "absolute inset-0 bg-gradient-to-t from-[#051324] via-[#051324]/45 to-[#051324]/5"
          }
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,233,168,0.20),transparent_58%)]" />

        {isWorld ? (
          <div className="relative flex h-full flex-col justify-between p-[9%]">
            <span className="flex h-[26%] w-[26%] min-h-9 min-w-9 items-center justify-center rounded-full gold-frame shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
              <span className="flex h-[86%] w-[86%] items-center justify-center rounded-full bg-[#051324]">
                <Icon className="h-[52%] w-[52%] text-[#FFD147]" />
              </span>
            </span>
            <span className="block">
              <span className="block font-display text-[13px] font-bold uppercase leading-tight tracking-[0.08em] text-[#FFF3C4] sm:text-base">
                {title}
              </span>
              {subtitle ? (
                <span className="mt-1 block text-[9px] leading-snug text-[#9FB3C8] sm:text-[10px]">{subtitle}</span>
              ) : null}
            </span>
          </div>
        ) : (
          <div className="relative flex h-full flex-col justify-between p-[8%]">
            <span className="flex h-[24%] w-[24%] min-h-7 min-w-7 items-center justify-center rounded-full gold-frame shadow-[0_6px_16px_rgba(0,0,0,0.65)]">
              <span className="flex h-[86%] w-[86%] items-center justify-center rounded-full bg-[#051324]/90">
                <Icon className="h-[52%] w-[52%] text-[#FFD147]" />
              </span>
            </span>
            <span className="block font-display text-[9px] font-bold uppercase leading-[1.15] tracking-[0.06em] text-[#FFF3C4] [text-shadow:0_2px_10px_rgba(0,0,0,0.9)] sm:text-[12px]">
              {title}
            </span>
          </div>
        )}
      </div>

      {/* knobs: the studs that lock into the neighbouring piece */}
      {knobs.map((edge) => (
        <span
          key={`knob-${edge}`}
          className={`pointer-events-none absolute z-20 flex h-[24%] w-[24%] items-center justify-center rounded-full gold-frame shadow-[0_12px_22px_rgba(0,0,0,0.6)] ${EDGE[edge]}`}
        >
          <span
            className="absolute inset-[3px] rounded-full bg-[#0b2239] bg-cover bg-center"
            style={image ? { backgroundImage: `url(${image})` } : undefined}
          />
        </span>
      ))}

      <Link
        to={href}
        aria-label={title}
        className="absolute inset-0 z-30 rounded-[26%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF3C4]"
      />

      {onToggleFavorite ? (
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={favorite ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
          aria-pressed={favorite}
          className="absolute right-[6%] top-[6%] z-40 flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(255,209,71,0.35)] bg-[#051324]/85 transition-colors hover:border-[#FFD147]"
        >
          <Star className={`h-3.5 w-3.5 ${favorite ? "fill-[#FFD147] text-[#FFD147]" : "text-[#8FA6BE]"}`} />
        </button>
      ) : null}
    </div>
  );
}
