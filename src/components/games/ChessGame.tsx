import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, Crown, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useVipChips } from "@/lib/vipChips";
import { playTileClack, playWinFanfare } from "@/lib/soundFx";

type Color = "w" | "b";
type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
interface Piece {
  c: Color;
  t: PieceType;
}
type Board = (Piece | null)[][]; // 8x8, row 0 = rank 8, row 7 = rank 1

interface Move {
  fr: number;
  fc: number;
  tr: number;
  tc: number;
  promo?: PieceType;
  enPassant?: boolean;
  castle?: "K" | "Q";
}

interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

type Difficulty = "casual" | "club" | "grandmaster";

const GLYPH: Record<Color, Record<PieceType, string>> = {
  w: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};

const VAL: Record<PieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const PST_PAWN = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

function createInitialBoard(): Board {
  const b: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back: PieceType[] = ["r", "n", "b", "q", "k", "b", "n", "r"];
  for (let c = 0; c < 8; c++) {
    b[0][c] = { c: "b", t: back[c] };
    b[1][c] = { c: "b", t: "p" };
    b[6][c] = { c: "w", t: "p" };
    b[7][c] = { c: "w", t: back[c] };
  }
  return b;
}

function cloneBoard(b: Board): Board {
  return b.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(r: number, c: number) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function isAttacked(b: Board, tr: number, tc: number, byColor: Color): boolean {
  const pawnDir = byColor === "w" ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = tr + pawnDir;
    const pc = tc + dc;
    if (inBounds(pr, pc) && b[pr][pc]?.c === byColor && b[pr][pc]?.t === "p") return true;
  }

  for (const [dr, dc] of [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ]) {
    const nr = tr + dr;
    const nc = tc + dc;
    if (inBounds(nr, nc) && b[nr][nc]?.c === byColor && b[nr][nc]?.t === "n") return true;
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const kr = tr + dr;
      const kc = tc + dc;
      if (inBounds(kr, kc) && b[kr][kc]?.c === byColor && b[kr][kc]?.t === "k") return true;
    }
  }

  const orth = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orth) {
    let r = tr + dr;
    let c = tc + dc;
    while (inBounds(r, c)) {
      const p = b[r][c];
      if (p) {
        if (p.c === byColor && (p.t === "r" || p.t === "q")) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let r = tr + dr;
    let c = tc + dc;
    while (inBounds(r, c)) {
      const p = b[r][c];
      if (p) {
        if (p.c === byColor && (p.t === "b" || p.t === "q")) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

function findKing(b: Board, color: Color): [number, number] {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (b[r][c]?.c === color && b[r][c]?.t === "k") return [r, c];
    }
  }
  return [0, 0];
}

function applyMoveOnBoard(b: Board, m: Move, rights: CastlingRights): { board: Board; rights: CastlingRights } {
  const nb = cloneBoard(b);
  const nr = { ...rights };
  const piece = nb[m.fr][m.fc]!;
  nb[m.fr][m.fc] = null;

  if (m.enPassant) {
    nb[m.fr][m.tc] = null;
  }

  nb[m.tr][m.tc] = m.promo ? { c: piece.c, t: m.promo } : piece;

  if (m.castle === "K") {
    nb[m.tr][5] = nb[m.tr][7];
    nb[m.tr][7] = null;
  } else if (m.castle === "Q") {
    nb[m.tr][3] = nb[m.tr][0];
    nb[m.tr][0] = null;
  }

  if (piece.t === "k") {
    if (piece.c === "w") {
      nr.wK = false;
      nr.wQ = false;
    } else {
      nr.bK = false;
      nr.bQ = false;
    }
  }
  if (m.fr === 7 && m.fc === 0) nr.wQ = false;
  if (m.fr === 7 && m.fc === 7) nr.wK = false;
  if (m.fr === 0 && m.fc === 0) nr.bQ = false;
  if (m.fr === 0 && m.fc === 7) nr.bK = false;
  if (m.tr === 7 && m.tc === 0) nr.wQ = false;
  if (m.tr === 7 && m.tc === 7) nr.wK = false;
  if (m.tr === 0 && m.tc === 0) nr.bQ = false;
  if (m.tr === 0 && m.tc === 7) nr.bK = false;

  return { board: nb, rights: nr };
}

function generateLegalMoves(
  b: Board,
  turn: Color,
  rights: CastlingRights,
  epSquare: [number, number] | null
): Move[] {
  const pseudo: Move[] = [];
  const opp: Color = turn === "w" ? "b" : "w";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p || p.c !== turn) continue;

      if (p.t === "p") {
        const dir = turn === "w" ? -1 : 1;
        const startRow = turn === "w" ? 6 : 1;
        const promoRow = turn === "w" ? 0 : 7;

        if (inBounds(r + dir, c) && !b[r + dir][c]) {
          if (r + dir === promoRow) {
            for (const promo of ["q", "r", "b", "n"] as PieceType[]) {
              pseudo.push({ fr: r, fc: c, tr: r + dir, tc: c, promo });
            }
          } else {
            pseudo.push({ fr: r, fc: c, tr: r + dir, tc: c });
            if (r === startRow && !b[r + dir * 2][c]) {
              pseudo.push({ fr: r, fc: c, tr: r + dir * 2, tc: c });
            }
          }
        }
        for (const dc of [-1, 1]) {
          const nr = r + dir;
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          if (b[nr][nc]?.c === opp) {
            if (nr === promoRow) {
              for (const promo of ["q", "r", "b", "n"] as PieceType[]) {
                pseudo.push({ fr: r, fc: c, tr: nr, tc: nc, promo });
              }
            } else {
              pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
            }
          } else if (epSquare && epSquare[0] === nr && epSquare[1] === nc) {
            pseudo.push({ fr: r, fc: c, tr: nr, tc: nc, enPassant: true });
          }
        }
      } else if (p.t === "n") {
        for (const [dr, dc] of [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1],
        ]) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && b[nr][nc]?.c !== turn) {
            pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
          }
        }
      } else if (p.t === "k") {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && b[nr][nc]?.c !== turn) {
              pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
            }
          }
        }
        // Castling
        const row = turn === "w" ? 7 : 0;
        if (r === row && c === 4 && !isAttacked(b, row, 4, opp)) {
          const canK = turn === "w" ? rights.wK : rights.bK;
          const canQ = turn === "w" ? rights.wQ : rights.bQ;
          if (
            canK &&
            !b[row][5] &&
            !b[row][6] &&
            b[row][7]?.t === "r" &&
            !isAttacked(b, row, 5, opp) &&
            !isAttacked(b, row, 6, opp)
          ) {
            pseudo.push({ fr: row, fc: 4, tr: row, tc: 6, castle: "K" });
          }
          if (
            canQ &&
            !b[row][3] &&
            !b[row][2] &&
            !b[row][1] &&
            b[row][0]?.t === "r" &&
            !isAttacked(b, row, 3, opp) &&
            !isAttacked(b, row, 2, opp)
          ) {
            pseudo.push({ fr: row, fc: 4, tr: row, tc: 2, castle: "Q" });
          }
        }
      } else {
        const dirs =
          p.t === "r"
            ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
            : p.t === "b"
              ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
              : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            if (!b[nr][nc]) {
              pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
            } else {
              if (b[nr][nc]?.c === opp) pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      }
    }
  }

  return pseudo.filter((m) => {
    const { board: nb } = applyMoveOnBoard(b, m, rights);
    const [kr, kc] = findKing(nb, turn);
    return !isAttacked(nb, kr, kc, opp);
  });
}

function evaluateBoard(b: Board): number {
  let score = 0; // positive = good for Black (AI)
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      let v = VAL[p.t];
      const pr = p.c === "w" ? r : 7 - r;
      if (p.t === "p") v += PST_PAWN[pr][c];
      else if (p.t === "n") v += PST_KNIGHT[pr][c];
      score += p.c === "b" ? v : -v;
    }
  }
  return score;
}

function minimax(
  b: Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  rights: CastlingRights,
  ep: [number, number] | null
): number {
  const turn: Color = maximizing ? "b" : "w";
  const moves = generateLegalMoves(b, turn, rights, ep);
  if (moves.length === 0) {
    const [kr, kc] = findKing(b, turn);
    const opp: Color = turn === "w" ? "b" : "w";
    if (isAttacked(b, kr, kc, opp)) {
      return maximizing ? -100000 - depth : 100000 + depth;
    }
    return 0;
  }
  if (depth === 0) return evaluateBoard(b);

  // Order captures first for better alpha-beta pruning
  moves.sort((a, z) => (b[z.tr][z.tc] ? 1 : 0) - (b[a.tr][a.tc] ? 1 : 0));

  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const { board: nb, rights: nr } = applyMoveOnBoard(b, m, rights);
      const nextEp: [number, number] | null =
        b[m.fr][m.fc]?.t === "p" && Math.abs(m.tr - m.fr) === 2 ? [(m.fr + m.tr) / 2, m.fc] : null;
      const val = minimax(nb, depth - 1, alpha, beta, false, nr, nextEp);
      best = Math.max(best, val);
      alpha = Math.max(alpha, val);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const { board: nb, rights: nr } = applyMoveOnBoard(b, m, rights);
      const nextEp: [number, number] | null =
        b[m.fr][m.fc]?.t === "p" && Math.abs(m.tr - m.fr) === 2 ? [(m.fr + m.tr) / 2, m.fc] : null;
      const val = minimax(nb, depth - 1, alpha, beta, true, nr, nextEp);
      best = Math.min(best, val);
      beta = Math.min(beta, val);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function squareName(r: number, c: number) {
  return `${"abcdefgh"[c]}${8 - r}`;
}

function fmtClock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function ChessGame() {
  const { adjust } = useVipChips();
  const [board, setBoard] = useState<Board>(() => createInitialBoard());
  const [turn, setTurn] = useState<Color>("w");
  const [rights, setRights] = useState<CastlingRights>({ wK: true, wQ: true, bK: true, bQ: true });
  const [ep, setEp] = useState<[number, number] | null>(null);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [lastMove, setLastMove] = useState<[number, number, number, number] | null>(null);
  const [pendingPromo, setPendingPromo] = useState<Move[] | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("club");
  const [timeControl, setTimeControl] = useState(300); // 5 min default
  const [whiteClock, setWhiteClock] = useState(300);
  const [blackClock, setBlackClock] = useState(300);
  const [gameOver, setGameOver] = useState<string | null>(null);

  const resetGame = useCallback(
    (newTime = timeControl) => {
      setBoard(createInitialBoard());
      setTurn("w");
      setRights({ wK: true, wQ: true, bK: true, bQ: true });
      setEp(null);
      setSelected(null);
      setLastMove(null);
      setPendingPromo(null);
      setHistory([]);
      setWhiteClock(newTime);
      setBlackClock(newTime);
      setGameOver(null);
    },
    [timeControl]
  );

  // Move timer
  useEffect(() => {
    if (gameOver || history.length === 0) return;
    const interval = setInterval(() => {
      if (turn === "w") {
        setWhiteClock((t) => {
          if (t <= 1) {
            setGameOver("Time out — Silver (AI) wins on clock.");
            return 0;
          }
          return t - 1;
        });
      } else {
        setBlackClock((t) => {
          if (t <= 1) {
            setGameOver("Time out — Gold (You) win on clock!");
            adjust(300);
            toast.success("Chess Victory on clock! +300 VIP Chips");
            return 0;
          }
          return t - 1;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [turn, gameOver, history.length, adjust]);

  const legalMoves = useMemo(
    () => (gameOver ? [] : generateLegalMoves(board, turn, rights, ep)),
    [board, turn, rights, ep, gameOver]
  );

  const executeMove = useCallback(
    (m: Move) => {
      const movingPiece = board[m.fr][m.fc]!;
      const captured = board[m.tr][m.tc] || (m.enPassant ? { c: movingPiece.c === "w" ? "b" : "w", t: "p" } : null);
      const { board: nb, rights: nr } = applyMoveOnBoard(board, m, rights);
      const nextEp: [number, number] | null =
        movingPiece.t === "p" && Math.abs(m.tr - m.fr) === 2 ? [(m.fr + m.tr) / 2, m.fc] : null;
      const nextTurn: Color = turn === "w" ? "b" : "w";

      const notation = m.castle
        ? m.castle === "K"
          ? "O-O"
          : "O-O-O"
        : `${movingPiece.t === "p" ? "" : movingPiece.t.toUpperCase()}${
            captured ? "x" : ""
          }${squareName(m.tr, m.tc)}${m.promo ? `=${m.promo.toUpperCase()}` : ""}`;

      setBoard(nb);
      setRights(nr);
      setEp(nextEp);
      setTurn(nextTurn);
      setSelected(null);
      setLastMove([m.fr, m.fc, m.tr, m.tc]);
      setHistory((prev) => [...prev, notation]);
      playTileClack();

      const nextMoves = generateLegalMoves(nb, nextTurn, nr, nextEp);
      if (nextMoves.length === 0) {
        const [kr, kc] = findKing(nb, nextTurn);
        if (isAttacked(nb, kr, kc, turn)) {
          if (turn === "w") {
            setGameOver("Checkmate! Gold (You) win!");
            adjust(450);
            playWinFanfare();
            toast.success("Checkmate! +450 VIP Chips");
          } else {
            setGameOver("Checkmate — Silver (AI) wins.");
          }
        } else {
          setGameOver("Stalemate — Draw.");
        }
      }
    },
    [board, rights, turn, adjust]
  );

  // AI move
  useEffect(() => {
    if (turn !== "b" || gameOver) return;
    const timer = setTimeout(() => {
      const moves = generateLegalMoves(board, "b", rights, ep);
      if (moves.length === 0) return;

      const depth = difficulty === "casual" ? 1 : difficulty === "club" ? 2 : 3;
      let bestMove = moves[0];
      let bestVal = -Infinity;

      // Shuffle slightly for variety
      const ordered = [...moves].sort((a, z) => (board[z.tr][z.tc] ? 1 : 0) - (board[a.tr][a.tc] ? 1 : 0));

      for (const m of ordered) {
        const { board: nb, rights: nr } = applyMoveOnBoard(board, m, rights);
        const nextEp: [number, number] | null =
          board[m.fr][m.fc]?.t === "p" && Math.abs(m.tr - m.fr) === 2 ? [(m.fr + m.tr) / 2, m.fc] : null;
        let val = minimax(nb, depth - 1, -Infinity, Infinity, false, nr, nextEp);
        if (difficulty === "casual") val += (Math.random() - 0.5) * 90;
        if (val > bestVal) {
          bestVal = val;
          bestMove = m;
        }
      }
      executeMove(bestMove);
    }, 320);
    return () => clearTimeout(timer);
  }, [turn, gameOver, board, rights, ep, difficulty, executeMove]);

  const handleSquareClick = (r: number, c: number) => {
    if (turn !== "w" || gameOver || pendingPromo) return;

    if (selected) {
      const matching = legalMoves.filter(
        (m) => m.fr === selected[0] && m.fc === selected[1] && m.tr === r && m.tc === c
      );
      if (matching.length > 0) {
        if (matching.some((m) => m.promo)) {
          setPendingPromo(matching);
        } else {
          executeMove(matching[0]);
        }
        return;
      }
    }

    if (board[r][c]?.c === "w") {
      setSelected(selected && selected[0] === r && selected[1] === c ? null : [r, c]);
    } else {
      setSelected(null);
    }
  };

  const selectedTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(
      legalMoves.filter((m) => m.fr === selected[0] && m.fc === selected[1]).map((m) => `${m.tr}-${m.tc}`)
    );
  }, [selected, legalMoves]);

  const [wkR, wkC] = findKing(board, "w");
  const whiteInCheck = isAttacked(board, wkR, wkC, "b");

  return (
    <div className="space-y-4" dir="ltr">
      {/* Controls & Timer bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl royal-card px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD147]">Level</span>
          {(["casual", "club", "grandmaster"] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                difficulty === d
                  ? "gold-frame text-[#051324]"
                  : "border border-[rgba(255,209,71,0.3)] text-[#C6D5E4]"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-[#FFD147]" />
          {[
            { label: "3m", sec: 180 },
            { label: "5m", sec: 300 },
            { label: "10m", sec: 600 },
          ].map((tc) => (
            <button
              key={tc.sec}
              type="button"
              onClick={() => {
                setTimeControl(tc.sec);
                resetGame(tc.sec);
              }}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                timeControl === tc.sec
                  ? "bg-[#FFD147] text-[#051324]"
                  : "border border-[rgba(255,209,71,0.28)] text-[#9FB3C8]"
              }`}
            >
              {tc.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => resetGame()}
            className="inline-flex h-8 items-center gap-1 rounded-full gold-frame px-3 text-[10px] font-bold uppercase tracking-wider text-[#051324]"
          >
            <RotateCcw className="h-3 w-3" />
            New
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
        {/* Gold & Obsidian Board */}
        <div className="mx-auto w-full max-w-[460px]">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#C6D5E4]">
              Silver (AI · {difficulty})
            </span>
            <span className="rounded-lg border border-[rgba(255,209,71,0.3)] bg-[#051324] px-2.5 py-0.5 font-mono text-xs font-bold text-[#C6D5E4]">
              {fmtClock(blackClock)}
            </span>
          </div>

          <div className="relative rounded-2xl gold-frame p-[4px] shadow-[0_24px_55px_rgba(0,0,0,0.85)]">
            <div className="grid grid-cols-8 overflow-hidden rounded-[12px] border border-[#7c5c10]/60 bg-[#0d1117]">
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const isSel = selected && selected[0] === r && selected[1] === c;
                  const isTarget = selectedTargets.has(`${r}-${c}`);
                  const isLast =
                    lastMove &&
                    ((lastMove[0] === r && lastMove[1] === c) || (lastMove[2] === r && lastMove[3] === c));
                  const isKingCheck = whiteInCheck && r === wkR && c === wkC;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleSquareClick(r, c)}
                      className={`relative flex aspect-square items-center justify-center text-2xl sm:text-3xl select-none transition-colors ${
                        isLight
                          ? "marble-light text-[#2c2416]"
                          : "marble-dark text-[#FFF3C4]"
                      } ${isLast ? "ring-2 ring-inset ring-[#FFD147]/80" : ""} ${
                        isSel ? "ring-[3px] ring-inset ring-[#FFD147] brightness-110" : ""
                      } ${isKingCheck ? "bg-rose-700!" : ""}`}
                    >
                      {cell ? (
                        <span
                          className="leading-none transition-transform"
                          style={
                            cell.c === "w"
                              ? {
                                  color: "#ffd966",
                                  WebkitTextStroke: "1px #614000",
                                  textShadow:
                                    "0 1px 0 #c9971c, 0 2px 0 #8a6206, 0 4px 5px rgba(0,0,0,0.72), 0 0 8px rgba(255,209,71,0.35)",
                                }
                              : {
                                  color: "#cbd5e1",
                                  WebkitTextStroke: "1.1px #0f172a",
                                  textShadow:
                                    "0 1px 0 #64748b, 0 2px 0 #334155, 0 4px 5px rgba(0,0,0,0.85)",
                                }
                          }
                        >
                          {GLYPH[cell.c][cell.t]}
                        </span>
                      ) : null}

                      {isTarget ? (
                        <span
                          className={`pointer-events-none absolute rounded-full ${
                            cell
                              ? "inset-1 border-2 border-[#FFD147]"
                              : "h-3 w-3 bg-[#FFD147]/80 shadow-[0_0_8px_#FFD147]"
                          }`}
                        />
                      ) : null}

                      {c === 0 ? (
                        <span className="pointer-events-none absolute left-0.5 top-0.5 text-[8px] font-bold opacity-55">
                          {8 - r}
                        </span>
                      ) : null}
                      {r === 7 ? (
                        <span className="pointer-events-none absolute bottom-0.5 right-0.5 text-[8px] font-bold opacity-55">
                          {"abcdefgh"[c]}
                        </span>
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>

            {pendingPromo ? (
              <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[13px] bg-[#051324]/85 backdrop-blur-sm">
                <div className="rounded-2xl gold-frame p-[2px]">
                  <div className="rounded-[14px] bg-[#071b2e] p-4 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD147]">
                      Promote Pawn
                    </p>
                    <div className="mt-3 flex gap-2">
                      {pendingPromo.map((m) => (
                        <button
                          key={m.promo}
                          type="button"
                          onClick={() => {
                            setPendingPromo(null);
                            executeMove(m);
                          }}
                          className="flex h-12 w-12 items-center justify-center rounded-xl gold-frame text-2xl text-[#051324]"
                        >
                          {GLYPH.w[m.promo!]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#FFD147]">
              Gold (You) {gameOver ? `· ${gameOver}` : turn === "w" ? "· Your move" : "· AI thinking…"}
            </span>
            <span className="rounded-lg border border-[rgba(255,209,71,0.45)] bg-[#051324] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FFD147]">
              {fmtClock(whiteClock)}
            </span>
          </div>
        </div>

        {/* Move Log */}
        <div className="flex flex-col rounded-2xl royal-card p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            <Crown className="h-3.5 w-3.5" />
            Move Sheet
          </div>
          <div className="mt-2.5 max-h-[340px] flex-1 overflow-y-auto space-y-1 text-xs">
            {history.length === 0 ? (
              <p className="text-[#7E93AB]">1. White to open</p>
            ) : (
              Array.from({ length: Math.ceil(history.length / 2) }).map((_, i) => (
                <div key={i} className="grid grid-cols-[26px_1fr_1fr] gap-1 rounded px-1.5 py-0.5 odd:bg-[#051324]/45">
                  <span className="text-[#7E93AB]">{i + 1}.</span>
                  <span className="font-mono text-[#FFF3C4]">{history[i * 2]}</span>
                  <span className="font-mono text-[#9FB3C8]">{history[i * 2 + 1] || ""}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
