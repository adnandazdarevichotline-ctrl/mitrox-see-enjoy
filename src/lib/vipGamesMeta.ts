import {
  Crown,
  Dices,
  Gem,
  Grid3x3,
  Layers,
  LayoutGrid,
  Spade,
  Swords,
  type LucideIcon,
} from "lucide-react";

export type VipGameId =
  | "okey"
  | "mahjong"
  | "jewels"
  | "uno"
  | "empire"
  | "dots"
  | "classics"
  | "arcade"
  | "bridge"
  | "baccarat";

export interface VipGameEntry {
  id: VipGameId;
  shortLabel: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: LucideIcon;
  image?: string;
  featured?: boolean;
  coreEight: boolean;
}

export const VIP_GAME_IMAGES = {
  okey: "/src/assets/images/vip_okey_table_1797514076760.jpg",
  mahjong: "/src/assets/images/vip_mahjong_tiles_1797514076555.jpg",
  jewels: "/src/assets/images/vip_royal_jewels_1797514076638.jpg",
  uno: "/src/assets/images/vip_uno_cards_1797514077426.jpg",
  empire: "/src/assets/images/vip_empire_board_1797514077574.jpg",
  slots: "/src/assets/images/vip_royal_slots_1797514078299.jpg",
};

export const VIP_GAMES: VipGameEntry[] = [
  {
    id: "okey",
    shortLabel: "Okey VIP",
    title: "Turkish Okey VIP",
    subtitle: "Classic 4-player baize table, 106 3D ivory tiles, Gösterge indicator & two-tier oak rack.",
    meta: "106 Tiles · 4 Players · Flagship",
    icon: LayoutGrid,
    image: VIP_GAME_IMAGES.okey,
    featured: true,
    coreEight: true,
  },
  {
    id: "mahjong",
    shortLabel: "Mahjong",
    title: "Vita Mahjong VIP",
    subtitle: "Layered 3D ivory-and-jade tile pyramids with traditional symbols, Hint & Shuffle.",
    meta: "3 Layouts · Hint & Shuffle",
    icon: Grid3x3,
    image: VIP_GAME_IMAGES.mahjong,
    coreEight: true,
  },
  {
    id: "jewels",
    shortLabel: "Jewels",
    title: "Royal Kingdom Jewels",
    subtitle: "8×8 faceted gem & crown Match-3 board with bombs, rockets & cascading combos.",
    meta: "8×8 Grid · Power-Ups",
    icon: Gem,
    image: VIP_GAME_IMAGES.jewels,
    coreEight: true,
  },
  {
    id: "uno",
    shortLabel: "UNO VIP",
    title: "UNO VIP",
    subtitle: "4-player card clash against AI with gold-trimmed +2, +4 Wild, Reverse, Skip & UNO call.",
    meta: "4 Players · Action Deck",
    icon: Layers,
    image: VIP_GAME_IMAGES.uno,
    coreEight: true,
  },
  {
    id: "empire",
    shortLabel: "Empire",
    title: "MITROX Empire Board",
    subtitle: "Luxury city perimeter board with 3D dice, golden token & iconic properties from Vienna to Dubai.",
    meta: "20 Spaces · Dubai & Monaco",
    icon: Crown,
    image: VIP_GAME_IMAGES.empire,
    coreEight: true,
  },
  {
    id: "dots",
    shortLabel: "Dots & Boxes",
    title: "Dots & Boxes VIP",
    subtitle: "Tactical dot-connecting grid with glowing gold & emerald lines against smart AI.",
    meta: "4×4 to 6×6 · Tactical AI",
    icon: Grid3x3,
    coreEight: true,
  },
  {
    id: "classics",
    shortLabel: "Chess · BG · Dom",
    title: "Royal Chess, Backgammon & Dominoes",
    subtitle: "Marble-and-gold 3D Chess, walnut Backgammon & black-ivory Dominoes with brass pins.",
    meta: "3-in-1 · Table Suite",
    icon: Swords,
    coreEight: true,
  },
  {
    id: "arcade",
    shortLabel: "Remi · Jamb · 777",
    title: "Pro Remi, Jamb & Royal 777 Slots",
    subtitle: "Drag-and-drop 106-card Rummy, 5-column Yamb scorecard & 5-reel Diamond Slot machine.",
    meta: "3-in-1 · Arcade Suite",
    icon: Dices,
    image: VIP_GAME_IMAGES.slots,
    coreEight: true,
  },
  {
    id: "bridge",
    shortLabel: "Bridge",
    title: "Contract Bridge",
    subtitle: "4-seat bidding and 13-trick card play with smart AI partner and opponents.",
    meta: "Bonus Table · 4-Seat AI",
    icon: Spade,
    coreEight: false,
  },
  {
    id: "baccarat",
    shortLabel: "Baccarat",
    title: "Baccarat Punto Banco",
    subtitle: "Salon table with authentic third-card tableau rules and bead road.",
    meta: "Bonus Table · VIP Salon",
    icon: Crown,
    coreEight: false,
  },
];

export const CORE_EIGHT_GAMES = VIP_GAMES.filter((g) => g.coreEight);
export const BONUS_GAMES = VIP_GAMES.filter((g) => !g.coreEight);
