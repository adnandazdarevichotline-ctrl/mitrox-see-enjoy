export type OkeyColor = "red" | "black" | "blue" | "green";
export type OkeySeat = "player" | "right" | "top" | "left";

export const OKEY_COLORS: OkeyColor[] = ["red", "black", "blue", "green"];
export const OKEY_SEATS_CCW: OkeySeat[] = ["player", "right", "top", "left"];

export interface OkeyTile {
  id: string;
  color: OkeyColor;
  number: number; // 1..13, or 0 for False Joker (Sahte Okey)
  isFalseJoker?: boolean;
  isFlipped?: boolean; // Player double-tap/click flip to mark a Joker
}

export interface OkeyFace {
  color: OkeyColor;
  number: number;
}

export interface WinMeld {
  kind: "run" | "set" | "pair";
  label: string;
  tiles: Array<{ color: OkeyColor; number: number; isWild?: boolean }>;
}

export interface WinCheckResult {
  valid: boolean;
  mode?: "standard" | "pairs";
  melds?: WinMeld[];
}

export const RACK_COLS = 14;
export const RACK_SLOTS = RACK_COLS * 2; // 28 slots across 2 tiers

export function nextSeatCCW(seat: OkeySeat): OkeySeat {
  return OKEY_SEATS_CCW[(OKEY_SEATS_CCW.indexOf(seat) + 1) % 4];
}

export function computeOkeyFace(gosterge: OkeyTile): OkeyFace {
  return {
    color: gosterge.color,
    number: gosterge.number === 13 ? 1 : gosterge.number + 1,
  };
}

export function isRealOkey(tile: OkeyTile, okeyFace: OkeyFace): boolean {
  return !tile.isFalseJoker && tile.color === okeyFace.color && tile.number === okeyFace.number;
}

export function effectiveFace(tile: OkeyTile, okeyFace: OkeyFace): OkeyFace | null {
  if (isRealOkey(tile, okeyFace)) return null; // Wildcard
  if (tile.isFalseJoker) return { color: okeyFace.color, number: okeyFace.number };
  return { color: tile.color, number: tile.number };
}

export function build106OkeyDeck(): OkeyTile[] {
  const deck: OkeyTile[] = [];
  for (let copy = 0; copy < 2; copy++) {
    for (const color of OKEY_COLORS) {
      for (let num = 1; num <= 13; num++) {
        deck.push({ id: `${copy}-${color}-${num}`, color, number: num });
      }
    }
  }
  deck.push({ id: "sahte-1", color: "red", number: 0, isFalseJoker: true });
  deck.push({ id: "sahte-2", color: "black", number: 0, isFalseJoker: true });

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dealOkeyRound(): {
  gosterge: OkeyTile;
  okeyFace: OkeyFace;
  playerRack: (OkeyTile | null)[];
  aiHands: Record<Exclude<OkeySeat, "player">, OkeyTile[]>;
  stock: OkeyTile[];
} {
  const deck = build106OkeyDeck();
  const gIdx = deck.findIndex((t) => !t.isFalseJoker);
  const gosterge = deck.splice(gIdx >= 0 ? gIdx : 0, 1)[0];
  const okeyFace = computeOkeyFace(gosterge);

  const playerTiles = deck.splice(0, 15);
  const right = deck.splice(0, 14);
  const top = deck.splice(0, 14);
  const left = deck.splice(0, 14);

  const playerRack = placeTilesOnRack(playerTiles, "runs", okeyFace);
  return {
    gosterge,
    okeyFace,
    playerRack,
    aiHands: { right, top, left },
    stock: deck,
  };
}

/** Exact validator for 7 pairs (Çift) */
export function checkSevenPairs(tiles: OkeyTile[], okeyFace: OkeyFace): WinCheckResult {
  if (tiles.length !== 14) return { valid: false };
  let wilds = 0;
  const counts = new Map<string, { color: OkeyColor; number: number; count: number }>();

  for (const t of tiles) {
    const ef = effectiveFace(t, okeyFace);
    if (!ef) {
      wilds++;
    } else {
      const k = `${ef.color}-${ef.number}`;
      const existing = counts.get(k);
      if (existing) existing.count++;
      else counts.set(k, { color: ef.color, number: ef.number, count: 1 });
    }
  }

  let unpaired = 0;
  const melds: WinMeld[] = [];
  for (const entry of counts.values()) {
    const fullPairs = Math.floor(entry.count / 2);
    for (let i = 0; i < fullPairs; i++) {
      melds.push({
        kind: "pair",
        label: `${entry.number}-${entry.number}`,
        tiles: [
          { color: entry.color, number: entry.number },
          { color: entry.color, number: entry.number },
        ],
      });
    }
    if (entry.count % 2 === 1) {
      unpaired++;
    }
  }

  if (unpaired > wilds || (wilds - unpaired) % 2 !== 0) return { valid: false };

  let remWilds = wilds;
  for (const entry of counts.values()) {
    if (entry.count % 2 === 1 && remWilds > 0) {
      remWilds--;
      melds.push({
        kind: "pair",
        label: `${entry.number}-${entry.number}`,
        tiles: [
          { color: entry.color, number: entry.number },
          { color: entry.color, number: entry.number, isWild: true },
        ],
      });
    }
  }
  while (remWilds >= 2) {
    remWilds -= 2;
    melds.push({
      kind: "pair",
      label: "OKEY-OKEY",
      tiles: [
        { color: okeyFace.color, number: okeyFace.number, isWild: true },
        { color: okeyFace.color, number: okeyFace.number, isWild: true },
      ],
    });
  }

  return melds.length === 7 ? { valid: true, mode: "pairs", melds } : { valid: false };
}

/** Exact memoized partition solver for 14-tile standard Turkish Okey melds */
export function checkStandardWin(tiles: OkeyTile[], okeyFace: OkeyFace): WinCheckResult {
  if (tiles.length !== 14) return { valid: false };

  const grid = new Uint8Array(52); // c*13 + (n-1)
  let wilds = 0;
  for (const t of tiles) {
    const ef = effectiveFace(t, okeyFace);
    if (!ef) wilds++;
    else grid[OKEY_COLORS.indexOf(ef.color) * 13 + (ef.number - 1)]++;
  }

  const failed = new Set<string>();

  function keyOf(w: number): string {
    return `${w}|${Array.from(grid).join("")}`;
  }

  function solve(remWild: number): WinMeld[] | null {
    let first = -1;
    for (let i = 0; i < 52; i++) {
      if (grid[i] > 0) {
        first = i;
        break;
      }
    }
    if (first === -1) {
      return remWild === 0 ? [] : null;
    }

    const memoKey = keyOf(remWild);
    if (failed.has(memoKey)) return null;

    const c = Math.floor(first / 13);
    const n = (first % 13) + 1;

    // 1. Try Runs containing (c, n) — since `first` is the smallest index in color c,
    // a run starting at `s` can only have `s < n` if `s..n-1` are filled by wildcards!
    // Extended sequence allows 12-13-1 wrap (14 represents Ace-1 at top, NOT 13-1-2).
    const maxLen = 13;
    const minStart = Math.max(1, n - remWild);
    for (let start = minStart; start <= n; start++) {
      for (let len = 3; len <= maxLen; len++) {
        const end = start + len - 1;
        if (end < n) continue;
        if (end > 14) break;
        if (end === 14 && start === 1) continue; // Cannot include both low 1 and wrap 1

        let neededWild = 0;
        let possible = true;
        const usedIdx: number[] = [];
        const seqNums: number[] = [];
        for (let k = 0; k < len; k++) {
          const val = start + k;
          const actual = val === 14 ? 1 : val;
          seqNums.push(actual);
          const idx = c * 13 + (actual - 1);
          if (grid[idx] > 0) {
            usedIdx.push(idx);
          } else {
            neededWild++;
            if (neededWild > remWild) {
              possible = false;
              break;
            }
          }
        }
        if (!possible || !usedIdx.includes(first)) continue;

        for (const idx of usedIdx) grid[idx]--;
        const rest = solve(remWild - neededWild);
        for (const idx of usedIdx) grid[idx]++;

        if (rest !== null) {
          const usedSet = new Set(usedIdx);
          return [
            {
              kind: "run",
              label: seqNums.join("-"),
              tiles: seqNums.map((num) => ({
                color: OKEY_COLORS[c],
                number: num,
                isWild: !usedSet.has(c * 13 + (num - 1)),
              })),
            },
            ...rest,
          ];
        }
      }
    }

    // Also allow wrap-around run ending in `n === 1` (e.g., 12-13-1, 11-12-13-1)
    if (n === 1) {
      for (let start = 2; start <= 12; start++) {
        const seqNums: number[] = [];
        for (let v = start; v <= 13; v++) seqNums.push(v);
        seqNums.push(1);
        let neededWild = 0;
        let possible = true;
        const usedIdx: number[] = [];
        for (const num of seqNums) {
          const idx = c * 13 + (num - 1);
          if (grid[idx] > 0) usedIdx.push(idx);
          else {
            neededWild++;
            if (neededWild > remWild) {
              possible = false;
              break;
            }
          }
        }
        if (!possible || !usedIdx.includes(first)) continue;

        for (const idx of usedIdx) grid[idx]--;
        const rest = solve(remWild - neededWild);
        for (const idx of usedIdx) grid[idx]++;

        if (rest !== null) {
          const usedSet = new Set(usedIdx);
          return [
            {
              kind: "run",
              label: seqNums.join("-"),
              tiles: seqNums.map((num) => ({
                color: OKEY_COLORS[c],
                number: num,
                isWild: !usedSet.has(c * 13 + (num - 1)),
              })),
            },
            ...rest,
          ];
        }
      }
    }

    // 2. Try Sets of size 3 or 4 at number `n` containing color `c`
    const otherColors = [0, 1, 2, 3].filter((oc) => oc !== c);
    const combos: number[][] = [
      [c, otherColors[0], otherColors[1], otherColors[2]],
      [c, otherColors[0], otherColors[1]],
      [c, otherColors[0], otherColors[2]],
      [c, otherColors[1], otherColors[2]],
    ];

    for (const cols of combos) {
      let neededWild = 0;
      const usedIdx: number[] = [];
      let possible = true;
      for (const col of cols) {
        const idx = col * 13 + (n - 1);
        if (grid[idx] > 0) usedIdx.push(idx);
        else {
          neededWild++;
          if (neededWild > remWild) {
            possible = false;
            break;
          }
        }
      }
      if (!possible) continue;

      for (const idx of usedIdx) grid[idx]--;
      const rest = solve(remWild - neededWild);
      for (const idx of usedIdx) grid[idx]++;

      if (rest !== null) {
        const usedSet = new Set(usedIdx);
        return [
          {
            kind: "set",
            label: cols.map(() => n).join("-"),
            tiles: cols.map((col) => ({
              color: OKEY_COLORS[col],
              number: n,
              isWild: !usedSet.has(col * 13 + (n - 1)),
            })),
          },
          ...rest,
        ];
      }
    }

    failed.add(memoKey);
    return null;
  }

  const res = solve(wilds);
  return res ? { valid: true, mode: "standard", melds: res } : { valid: false };
}

export function validateOkeyHand(tiles: OkeyTile[], okeyFace: OkeyFace): WinCheckResult {
  const std = checkStandardWin(tiles, okeyFace);
  if (std.valid) return std;
  return checkSevenPairs(tiles, okeyFace);
}

/** Arrange tiles nicely on the 2-tier 28-slot wooden rack */
export function placeTilesOnRack(
  tiles: OkeyTile[],
  mode: "runs" | "sets" | "pairs",
  okeyFace: OkeyFace
): (OkeyTile | null)[] {
  const sorted = [...tiles].sort((a, b) => {
    const aw = isRealOkey(a, okeyFace);
    const bw = isRealOkey(b, okeyFace);
    if (aw !== bw) return aw ? 1 : -1;
    const af = effectiveFace(a, okeyFace)!;
    const bf = effectiveFace(b, okeyFace)!;
    if (mode === "sets" || mode === "pairs") {
      if (af.number !== bf.number) return af.number - bf.number;
      return OKEY_COLORS.indexOf(af.color) - OKEY_COLORS.indexOf(bf.color);
    }
    const ci = OKEY_COLORS.indexOf(af.color) - OKEY_COLORS.indexOf(bf.color);
    if (ci !== 0) return ci;
    return af.number - bf.number;
  });

  // Group into readable visual clusters with a blank spacer when possible
  const groups: OkeyTile[][] = [];
  for (const tile of sorted) {
    const prevGroup = groups[groups.length - 1];
    if (!prevGroup) {
      groups.push([tile]);
      continue;
    }
    const prev = prevGroup[prevGroup.length - 1];
    const pf = effectiveFace(prev, okeyFace);
    const cf = effectiveFace(tile, okeyFace);
    if (!pf || !cf) {
      groups.push([tile]);
      continue;
    }
    if (mode === "runs" && pf.color === cf.color && cf.number === pf.number + 1) {
      prevGroup.push(tile);
    } else if (mode === "sets" && pf.number === cf.number && pf.color !== cf.color) {
      prevGroup.push(tile);
    } else if (mode === "pairs" && pf.number === cf.number && pf.color === cf.color) {
      prevGroup.push(tile);
    } else {
      groups.push([tile]);
    }
  }

  // Sort larger clusters first on top row
  groups.sort((a, b) => b.length - a.length);

  const rack: (OkeyTile | null)[] = Array(RACK_SLOTS).fill(null);
  let row = 0;
  let col = 0;

  for (const g of groups) {
    const needGap = col > 0 ? 1 : 0;
    if (col + needGap + g.length > RACK_COLS) {
      if (row === 0) {
        row = 1;
        col = 0;
      } else {
        // Pack tightly without gap if second row is getting full
        break;
      }
    } else {
      col += needGap;
    }
    if (row === 1 && col + g.length > RACK_COLS) break;
    for (const t of g) {
      rack[row * RACK_COLS + col] = t;
      col++;
    }
  }

  // Place any unplaced tiles into remaining empty slots
  const placed = new Set(rack.filter(Boolean).map((t) => t!.id));
  let ptr = 0;
  for (const t of sorted) {
    if (placed.has(t.id)) continue;
    while (ptr < RACK_SLOTS && rack[ptr] !== null) ptr++;
    if (ptr < RACK_SLOTS) {
      rack[ptr] = t;
      ptr++;
    }
  }
  return rack;
}

/** Heuristic connectedness score for AI decisions */
function tileSynergy(tile: OkeyTile, hand: OkeyTile[], okeyFace: OkeyFace): number {
  if (isRealOkey(tile, okeyFace)) return 1000;
  const f = effectiveFace(tile, okeyFace)!;
  let score = 0;
  for (const other of hand) {
    if (other.id === tile.id) continue;
    const of = effectiveFace(other, okeyFace);
    if (!of) continue;
    if (of.color === f.color) {
      const diff = Math.abs(of.number - f.number);
      if (diff === 1 || (f.number === 13 && of.number === 1) || (f.number === 1 && of.number === 13)) {
        score += 18;
      } else if (diff === 2) {
        score += 6;
      }
    } else if (of.number === f.number) {
      score += 14;
    }
  }
  // Slightly prefer middle ranks & penalize un-paired duplicates slightly
  const dupCount = hand.filter((o) => {
    const of = effectiveFace(o, okeyFace);
    return of && of.color === f.color && of.number === f.number;
  }).length;
  if (dupCount > 1) score -= 7;
  return score;
}

export function aiShouldTakeDiscard(hand14: OkeyTile[], candidate: OkeyTile, okeyFace: OkeyFace): boolean {
  if (isRealOkey(candidate, okeyFace)) return true;
  const withTile = [...hand14, candidate];
  // Check if taking immediately wins
  for (let i = 0; i < withTile.length; i++) {
    const rem = withTile.filter((_, idx) => idx !== i);
    if (validateOkeyHand(rem, okeyFace).valid) return true;
  }
  return tileSynergy(candidate, hand14, okeyFace) >= 24;
}

export function aiChooseDiscard(
  hand15: OkeyTile[],
  okeyFace: OkeyFace
): { discard: OkeyTile; winningHand?: WinCheckResult } {
  // Check if any discard yields a winning 14-tile hand
  for (let i = 0; i < hand15.length; i++) {
    const rem = hand15.filter((_, idx) => idx !== i);
    const check = validateOkeyHand(rem, okeyFace);
    if (check.valid) {
      return { discard: hand15[i], winningHand: check };
    }
  }
  // Otherwise discard the least-connected non-Okey tile
  const ranked = [...hand15].sort(
    (a, b) => tileSynergy(a, hand15, okeyFace) - tileSynergy(b, hand15, okeyFace)
  );
  return { discard: ranked[0] };
}
