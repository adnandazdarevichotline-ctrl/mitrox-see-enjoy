import {
  Anchor,
  Bike,
  Bird,
  BookOpen,
  Briefcase,
  Brush,
  Camera,
  Car,
  Cat,
  Compass,
  Dog,
  Droplets,
  Fish,
  Flame,
  Flower2,
  Hammer,
  HeartHandshake,
  Home,
  Lamp,
  Languages,
  Leaf,
  MapPin,
  Mountain,
  PawPrint,
  Plug,
  Scissors,
  ShieldCheck,
  Sparkles,
  Sun,
  Tent,
  Train,
  Users,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface PuzzleTileItem {
  id: string;
  label: string;
  icon: LucideIcon;
  photo: string;
  blurb: string;
  tips: string[];
}

export interface PuzzleWorld {
  slug: string;
  label: string;
  kicker: string;
  slogan: string;
  tagline: string;
  motto: string;
  image: string;
  icon: LucideIcon;
  tiles: PuzzleTileItem[];
}

export const FAVORITES_KEY = "see-enjoy-favorites-v1";
export const SITE_MOTTO = "Together is better!";
export const EARTH_IMAGE =
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80";

export const WORLDS: PuzzleWorld[] = [
  {
    slug: "trips",
    label: "Trips & Places",
    kicker: "WORLD 01 · TRIPS",
    slogan: "Wander together, share the hidden roads",
    tagline: "Day escapes · Scenic trails · Local secrets",
    motto: "Every road has a friend",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80",
    icon: Compass,
    tiles: [
      {
        id: "weekend-escapes",
        label: "Weekend Escapes",
        icon: Mountain,
        photo:
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
        blurb: "Short two-day routes within two hours of town, vetted by neighbours.",
        tips: [
          "Leave before 8:00 on Saturday to catch quiet ridge viewpoints and easy parking.",
          "Pack a thermos and ask in the room for the best bakery stop along the route.",
          "Share your return ETA and road notes so the next neighbour travels smoothly.",
        ],
      },
      {
        id: "train-routes",
        label: "Scenic Trains",
        icon: Train,
        photo:
          "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80",
        blurb: "No-car rail journeys with river views, cafés near the station, and group tickets.",
        tips: [
          "Sit on the left-hand side going south for the clearest valley and lake panoramas.",
          "Split a regional day pass with 2–4 neighbours in the chat room before boarding.",
          "Pin station lockers and step-free platforms in the community posts below.",
        ],
      },
      {
        id: "camp-spots",
        label: "Camp & Fire",
        icon: Tent,
        photo:
          "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80",
        blurb: "Quiet lakeside pitches, legal fire rings, and stargazing meadows.",
        tips: [
          "Bring dry kindling in a sealed bag and check local forest fire alerts first.",
          "Arrive an hour before dusk so tent pegs go in before the ground cools.",
          "Leave every meadow cleaner than you found it and share fresh spring locations.",
        ],
      },
      {
        id: "bike-loops",
        label: "Bike Loops",
        icon: Bike,
        photo:
          "https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80",
        blurb: "Paved riverside paths, gravel climbs, and Sunday coffee rides.",
        tips: [
          "Check tyre pressure and carry a spare tube plus a mini pump for gravel stretches.",
          "Start slow on headwind legs so the ride home feels effortless.",
          "Post any new path closures or fountain stops for fellow riders.",
        ],
      },
      {
        id: "water-coves",
        label: "Lakes & Coves",
        icon: Anchor,
        photo:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
        blurb: "Clean swimming piers, kayak launches, and calm morning waters.",
        tips: [
          "Water shoes make rocky alpine entry points effortless for kids and dogs.",
          "Morning swims before 10:00 bring mirror-flat water and shaded shoreline.",
          "Note current water clarity and shaded benches in the post wall.",
        ],
      },
      {
        id: "local-tables",
        label: "Hidden Tables",
        icon: Utensils,
        photo:
          "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
        blurb: "Family-run taverns, orchard stalls, and wood-oven bakeries off the main road.",
        tips: [
          "Cash is still king at small mountain huts and roadside honey stalls.",
          "Ask for today's seasonal plate rather than the printed tourist menu.",
          "Drop a pin and opening hours so friends never arrive to a closed shutter.",
        ],
      },
      {
        id: "photo-lookouts",
        label: "Golden Lookouts",
        icon: Camera,
        photo:
          "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80",
        blurb: "Sunrise ridges, mist valleys, and blue-hour city balconies.",
        tips: [
          "Wait fifteen minutes after sunset for the warmest indigo sky reflections.",
          "Pack a light windbreaker—open ridges drop ten degrees as soon as light fades.",
          "Upload your best shot to the Photos wall to inspire the next outing.",
        ],
      },
      {
        id: "carpool-buddies",
        label: "Ride Shares",
        icon: Car,
        photo:
          "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80",
        blurb: "Empty seats shared cleanly between neighbours heading the same way.",
        tips: [
          "Agree on pickup corner and luggage space clearly in the room beforehand.",
          "Share fuel fairly or swap driving turns on longer mountain days.",
          "Meet first in the Open Lounge video or chat room if riding together for the first time.",
        ],
      },
    ],
  },
  {
    slug: "pets",
    label: "Pets & Nature",
    kicker: "WORLD 02 · PETS",
    slogan: "Kind care for every paw, wing & tail",
    tagline: "Dog walks · Vet tips · Sitting circles",
    motto: "Happy paws, happy street",
    image:
      "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1400&q=80",
    icon: PawPrint,
    tiles: [
      {
        id: "dog-walks",
        label: "Pack Walks",
        icon: Dog,
        photo:
          "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
        blurb: "Shaded park loops, off-leash hours, and friendly morning walking buddies.",
        tips: [
          "Bring fresh water on warm afternoons and check pavement heat with your palm.",
          "Introduce shy dogs parallel-walking first before nose-to-nose greetings.",
          "Coordinate weekday lunch walks with neighbours on your block.",
        ],
      },
      {
        id: "cat-corner",
        label: "Cat Corner",
        icon: Cat,
        photo:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",
        blurb: "Balcony safety nets, indoor enrichment puzzles, and gentle holiday care.",
        tips: [
          "Keep routines steady when sitting: same feeding corner, quiet voice, slow blinks.",
          "Secure tilted windows with protective grilles before spring breezes start.",
          "Share trusted cat-friendly sitters and homemade feather toys below.",
        ],
      },
      {
        id: "pet-sitting",
        label: "Holiday Sitting",
        icon: HeartHandshake,
        photo:
          "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=900&q=80",
        blurb: "Trusted neighbour swaps so nobody's best friend sits alone in a kennel.",
        tips: [
          "Do a 15-minute meet-and-greet walk together a week before your trip.",
          "Write down vet contact, allergies, and favourite hiding spots on one card.",
          "Send a daily photo update in the chat room for peace of mind.",
        ],
      },
      {
        id: "birds-feathers",
        label: "Wings & Song",
        icon: Bird,
        photo:
          "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=900&q=80",
        blurb: "Garden bird feeders, rescued swift advice, and companion parrot care.",
        tips: [
          "Clean seed feeders every two weeks with warm water to keep wild flocks healthy.",
          "Place window decals at eye level to prevent reflections and glass strikes.",
          "Ask experienced bird keepers here before buying cages or perches.",
        ],
      },
      {
        id: "aquariums",
        label: "Ponds & Tanks",
        icon: Fish,
        photo:
          "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=900&q=80",
        blurb: "Planted tanks, backyard koi ponds, and water-balance troubleshooting.",
        tips: [
          "Never wash filter sponges in tap water—rinse gently in removed tank water.",
          "Swap fast-growing stem clippings with local aquarists instead of buying new.",
          "Test ammonia and nitrite patiently during the first four weeks of cycling.",
        ],
      },
      {
        id: "botanical-pet-safe",
        label: "Pet-Safe Plants",
        icon: Flower2,
        photo:
          "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80",
        blurb: "Non-toxic balcony herbs, cat grass trays, and garden swaps.",
        tips: [
          "Spider plants, parlour palms, and calatheas brighten rooms safely around cats.",
          "Keep lilies and sago palms strictly out of homes with curious pets.",
          "Trade rooted cuttings at the weekend community table.",
        ],
      },
      {
        id: "emergency-vets",
        label: "Vets & First Aid",
        icon: ShieldCheck,
        photo:
          "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=900&q=80",
        blurb: "24-hour clinics, tick-removal know-how, and calm gentle-handling guides.",
        tips: [
          "Save your nearest night clinic number in your phone favourites before you need it.",
          "Keep sterile saline, tick tweezers, and self-adhesive wrap in a small pouch.",
          "Never give human painkillers to pets—call the clinic first for safe dosing.",
        ],
      },
      {
        id: "senior-pets",
        label: "Golden Paws",
        icon: Sun,
        photo:
          "https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&w=900&q=80",
        blurb: "Orthopaedic beds, gentle ramps, and slow sniffing strolls for older companions.",
        tips: [
          "Short frequent sniff-walks keep senior joints moving better than one long hike.",
          "Place non-slip runners on smooth hallway floors to prevent hip strain.",
          "Share homemade ramp plans or spare harness slings with neighbours.",
        ],
      },
    ],
  },
  {
    slug: "diy",
    label: "DIY & Repairs",
    kicker: "WORLD 03 · DIY",
    slogan: "Fix what you love, pass the skill on",
    tagline: "Wood · Electrics · Plumbing · Tool sharing",
    motto: "Measure twice, ask once",
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1400&q=80",
    icon: Wrench,
    tiles: [
      {
        id: "wood-joinery",
        label: "Wood & Shelves",
        icon: Hammer,
        photo:
          "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=900&q=80",
        blurb: "Straight wall brackets, solid oak oil finishes, and squeaky floorboard fixes.",
        tips: [
          "Always scan brick or drywall with a stud & cable detector before drilling.",
          "Masking tape over painted plaster stops drill bits from wandering at the start.",
          "Borrow a mitre saw or bar clamps from the local tool wall before buying.",
        ],
      },
      {
        id: "home-plumbing",
        label: "Taps & Drains",
        icon: Droplets,
        photo:
          "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=80",
        blurb: "Dripping washers, silent cisterns, and trap cleaning without harsh chemicals.",
        tips: [
          "Turn the angle valve under the sink clockwise and test the tap before loosening nuts.",
          "Wrap PTFE tape clockwise around male threads so tightening pulls it snug.",
          "Place a shallow baking tray beneath every P-trap before unscrewing it.",
        ],
      },
      {
        id: "lamps-wiring",
        label: "Lamps & Switches",
        icon: Lamp,
        photo:
          "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80",
        blurb: "Rewiring vintage brass lamps, dimmer swaps, and safe cable strain relief.",
        tips: [
          "Switch off the breaker AND confirm with a two-pole voltage tester—never guess.",
          "Braided fabric cord makes restored thrift-store lamps look custom-made.",
          "Ask a licensed neighbour in the room whenever mains wiring feels unfamiliar.",
        ],
      },
      {
        id: "paint-plaster",
        label: "Paint & Plaster",
        icon: Brush,
        photo:
          "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80",
        blurb: "Crisp tape lines, invisible drywall patches, and breathable lime washes.",
        tips: [
          "Peel painter's tape back at a 45-degree angle while the second coat is still slightly tacky.",
          "Feather filler past the hole edges and sand lightly with a flat sanding block.",
          "Wrap damp rollers in a reusable bag overnight between coats.",
        ],
      },
      {
        id: "small-appliances",
        label: "Repair Café",
        icon: Plug,
        photo:
          "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
        blurb: "Espresso machines, toasters, sewing motors, and fan bearings saved from landfill.",
        tips: [
          "Take photos at every screw layer so reassembly takes five minutes instead of an hour.",
          "Nine out of ten quiet kettles or irons only need a thermal fuse or cord relief.",
          "Bring stubborn gadgets to Sunday's live video repair clinic.",
        ],
      },
      {
        id: "sewing-mending",
        label: "Stitch & Mend",
        icon: Scissors,
        photo:
          "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80",
        blurb: "Visible sashiko denim patches, zipper sliders, and hem adjustments.",
        tips: [
          "Match needle thickness to fabric weight so heavy seams don't snap.",
          "A new zipper slider often fixes a separating jacket in two minutes without unpicking.",
          "Share spare buttons and fabric offcuts on the Give & Take wall.",
        ],
      },
      {
        id: "balcony-greens",
        label: "Planter Boxes",
        icon: Leaf,
        photo:
          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
        blurb: "Cedar window boxes, drip bottles, and windproof balcony trellises.",
        tips: [
          "Line untreated pallet wood with breathable landscape fabric and drill drainage holes.",
          "Place heavier terracotta pots against railings out of direct wind gusts.",
          "Mix perlite into potting soil so balcony boxes stay light and aerated.",
        ],
      },
      {
        id: "tool-library",
        label: "Tool Library",
        icon: Sparkles,
        photo:
          "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=80",
        blurb: "Borrow drills, tile cutters, ladders, and pressure washers within walking distance.",
        tips: [
          "Return every borrowed tool wiped clean and with batteries freshly charged.",
          "Mention the exact bit or blade size you need so neighbours pack the right case.",
          "Offer tools sitting idle in your cupboard—one drill can serve twenty homes.",
        ],
      },
    ],
  },
  {
    slug: "help",
    label: "Help for All",
    kicker: "WORLD 04 · HELP",
    slogan: "Lend a hand, find a neighbour nearby",
    tagline: "Languages · Papers · Moving · Warm welcome",
    motto: "No one figures it out alone",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=80",
    icon: HeartHandshake,
    tiles: [
      {
        id: "language-tandem",
        label: "Language Help",
        icon: Languages,
        photo:
          "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80",
        blurb: "Friendly German, English, Bosnian & Turkish practice over tea or video.",
        tips: [
          "Speak slowly for ten minutes in your first language, then swap for ten minutes.",
          "Bring a real-life letter or recipe you want to understand—practical topics stick fast.",
          "Jump straight into the Video Language Exchange tab to find a partner today.",
        ],
      },
      {
        id: "forms-letters",
        label: "Forms & Letters",
        icon: BookOpen,
        photo:
          "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80",
        blurb: "Plain-language help reading official mail, leases, and city registration forms.",
        tips: [
          "Cover sensitive ID numbers before sharing photos of an unfamiliar letter.",
          "Bring deadlines to the top of your post so someone spots urgent dates fast.",
          "Keep a simple folder with scan copies of every submitted form.",
        ],
      },
      {
        id: "moving-hands",
        label: "Moving Hands",
        icon: Home,
        photo:
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
        blurb: "Two extra pairs of hands for carrying a sofa, wardrobe, or washing machine.",
        tips: [
          "Tape drawers shut or remove shelves before stairs—half the weight disappears.",
          "Share floor number, lift size, and parking spot when asking for moving help.",
          "Warm tea and pizza afterwards is the oldest golden rule on the street.",
        ],
      },
      {
        id: "elder-errands",
        label: "Errands & Care",
        icon: Users,
        photo:
          "https://images.unsplash.com/photo-1516733968668-dbdce39c4651?auto=format&fit=crop&w=900&q=80",
        blurb: "Grocery runs, pharmacy pickups, and friendly doorstep chats for older neighbours.",
        tips: [
          "Repeat the shopping list clearly and confirm preferred brand or pack size.",
          "Leave receipts in the bag and settle exact change without rush.",
          "Five minutes of conversation at the door often means more than the groceries.",
        ],
      },
      {
        id: "work-cv",
        label: "Work & CVs",
        icon: Briefcase,
        photo:
          "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80",
        blurb: "CV proofreading, interview warm-ups, and local apprenticeship leads.",
        tips: [
          "Lead with concrete things you built, fixed, or organised rather than buzzwords.",
          "Practise three short stories out loud in our private Video room before an interview.",
          "Ask neighbours in your trade what local certificates really matter.",
        ],
      },
      {
        id: "new-in-town",
        label: "New in Town",
        icon: MapPin,
        photo:
          "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=900&q=80",
        blurb: "First-week orientation: best markets, quiet parks, libraries, and transit tricks.",
        tips: [
          "Get a local library card in week one—it unlocks quiet study rooms, tools, and media.",
          "Post your street or district and ask for three must-know neighbourhood spots.",
          "Come to Saturday's casual hangout to put friendly faces to the names.",
        ],
      },
      {
        id: "warm-meals",
        label: "Shared Pots",
        icon: Flame,
        photo:
          "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80",
        blurb: "Extra soup portions, weekend bread loaves, and welcome meals for new parents.",
        tips: [
          "Label jars clearly with ingredients and the day the dish was cooked.",
          "Bring clean glass containers back rinsed so sharing keeps flowing effortlessly.",
          "Drop extra garden zucchini or herbs before heading away for the weekend.",
        ],
      },
      {
        id: "study-buddy",
        label: "Homework & Tech",
        icon: Sparkles,
        photo:
          "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80",
        blurb: "Patience with laptops, printer setups, math homework, and phone backups.",
        tips: [
          "Write Wi-Fi passwords and router admin notes on a sticker under the router.",
          "Back up family photos before updating or wiping an older phone.",
          "No tech question is too small—every neighbour started somewhere.",
        ],
      },
    ],
  },
];

export function getWorld(slug?: string): PuzzleWorld | undefined {
  if (!slug) return undefined;
  return WORLDS.find((w) => w.slug === slug);
}

export function getTile(
  category?: string,
  tileId?: string
): { world: PuzzleWorld; tile: PuzzleTileItem } | undefined {
  const world = getWorld(category);
  if (!world || !tileId) return undefined;
  const tile = world.tiles.find((t) => t.id === tileId);
  if (!tile) return undefined;
  return { world, tile };
}

export function roomFor(category: string, tileId: string): string {
  return `SeeEnjoy-${category}-${tileId}`;
}
