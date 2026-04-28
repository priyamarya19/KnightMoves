import { useEffect, useRef, useState } from "react";
import {
  Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View,
} from "react-native";
import { Chess, Square } from "chess.js";
import { getBestMove } from "../utils/chessAI";

const { width } = Dimensions.get("window");
const BOARD_SIZE = Math.min(width - 16, 400);
const SQ = BOARD_SIZE / 8;

const PIECE_UNICODE: Record<string, string> = {
  wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
  bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟",
};

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

function toSquare(row: number, col: number): Square {
  return `${FILES[col]}${8 - row}` as Square;
}

type Props = { route: any; navigation: any };

export default function GameScreen({ route, navigation }: Props) {
  const { mode } = route.params as { mode: "computer" | "friend" };
  const chessRef = useRef(new Chess());
  const [board, setBoard] = useState(chessRef.current.board());
  const [selected, setSelected] = useState<Square | null>(null);
  const [hints, setHints] = useState<Square[]>([]);
  const [status, setStatus] = useState("White's turn");
  const [thinking, setThinking] = useState(false);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);

  const chess = chessRef.current;

  function syncState() {
    setBoard([...chess.board()]);
    updateStatus();
  }

  function updateStatus() {
    if (chess.isCheckmate()) {
      const winner = chess.turn() === "w" ? "Black" : "White";
      setStatus(`Checkmate! ${winner} wins 🏆`);
      Alert.alert("Game Over", `${winner} wins by checkmate! 🏆`, [
        { text: "Play Again", onPress: resetGame },
        { text: "Home", onPress: () => navigation.goBack() },
      ]);
    } else if (chess.isDraw()) {
      setStatus("Draw!");
      Alert.alert("Game Over", "It's a draw!", [
        { text: "Play Again", onPress: resetGame },
        { text: "Home", onPress: () => navigation.goBack() },
      ]);
    } else if (chess.isCheck()) {
      const turn = chess.turn() === "w" ? "White" : "Black";
      setStatus(`${turn}'s turn — CHECK! ⚠️`);
    } else {
      const turn = chess.turn() === "w" ? "White" : "Black";
      setStatus(`${turn}'s turn`);
    }
  }

  function resetGame() {
    chess.reset();
    setSelected(null);
    setHints([]);
    setLastMove(null);
    syncState();
  }

  function handleSquarePress(row: number, col: number) {
    if (thinking || chess.isGameOver()) return;
    if (mode === "computer" && chess.turn() === "b") return;

    const sq = toSquare(row, col);

    if (selected) {
      if (hints.includes(sq)) {
        const piece = chess.get(selected);
        const isPromotion = piece?.type === "p" &&
          ((piece.color === "w" && row === 0) || (piece.color === "b" && row === 7));

        const moveObj: any = { from: selected, to: sq };
        if (isPromotion) moveObj.promotion = "q";

        chess.move(moveObj);
        setLastMove({ from: selected, to: sq });
        setSelected(null);
        setHints([]);
        syncState();

        if (mode === "computer" && !chess.isGameOver()) {
          setTimeout(() => makeComputerMove(), 300);
        }
        return;
      }
      setSelected(null);
      setHints([]);
    }

    const piece = chess.get(sq);
    if (piece && piece.color === chess.turn()) {
      setSelected(sq);
      const moves = chess.moves({ square: sq, verbose: true });
      setHints(moves.map((m) => m.to as Square));
    }
  }

  function makeComputerMove() {
    setThinking(true);
    setTimeout(() => {
      const move = getBestMove(chess, 3);
      if (move) {
        const result = chess.move(move);
        if (result) setLastMove({ from: result.from as Square, to: result.to as Square });
      }
      setThinking(false);
      syncState();
    }, 100);
  }

  function getSquareColor(row: number, col: number, sq: Square): string {
    const isLight = (row + col) % 2 === 0;
    if (selected === sq) return "#f6f669";
    if (hints.includes(sq)) return isLight ? "#cdd16a" : "#aaba35";
    if (lastMove && (lastMove.from === sq || lastMove.to === sq))
      return isLight ? "#f6f669aa" : "#d4d400aa";
    return isLight ? "#f0d9b5" : "#b58863";
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.modeLabel}>
          {mode === "computer" ? "🤖 vs Computer" : "👥 vs Friend"}
        </Text>
        <TouchableOpacity onPress={resetGame} style={styles.resetBtn}>
          <Text style={styles.resetText}>↺</Text>
        </TouchableOpacity>
      </View>

      {/* Status bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          {thinking ? "🤔 Computer is thinking..." : status}
        </Text>
      </View>

      {/* Board */}
      <View style={[styles.board, { width: BOARD_SIZE, height: BOARD_SIZE }]}>
        {board.map((rowArr, row) =>
          rowArr.map((piece, col) => {
            const sq = toSquare(row, col);
            const bgColor = getSquareColor(row, col, sq);
            const isHint = hints.includes(sq);

            return (
              <TouchableOpacity
                key={sq}
                style={[styles.square, { width: SQ, height: SQ, backgroundColor: bgColor }]}
                onPress={() => handleSquarePress(row, col)}
                activeOpacity={0.8}
              >
                {/* Hint dot (empty square) */}
                {isHint && !piece && (
                  <View style={styles.hintDot} />
                )}
                {/* Hint ring (occupied square) */}
                {isHint && piece && (
                  <View style={styles.hintRing} />
                )}
                {/* Piece */}
                {piece && (
                  <Text style={[
                    styles.piece,
                    { fontSize: SQ * 0.72 },
                    piece.color === "w" ? styles.whitePiece : styles.blackPiece,
                  ]}>
                    {PIECE_UNICODE[`${piece.color}${piece.type.toUpperCase()}`]}
                  </Text>
                )}
                {/* Rank label (left edge) */}
                {col === 0 && (
                  <Text style={styles.rankLabel}>{8 - row}</Text>
                )}
                {/* File label (bottom edge) */}
                {row === 7 && (
                  <Text style={styles.fileLabel}>{FILES[col]}</Text>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Hint legend */}
      <Text style={styles.legend}>
        {mode === "computer"
          ? "Tap a white piece to see valid moves"
          : "Tap any piece to see valid moves"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    paddingTop: 50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  backBtn: { padding: 8 },
  backText: { color: "#f0a500", fontSize: 14, fontWeight: "700" },
  modeLabel: { color: "#fff", fontSize: 14, fontWeight: "700" },
  resetBtn: { padding: 8 },
  resetText: { color: "#4ecca3", fontSize: 22, fontWeight: "700" },
  statusBar: {
    backgroundColor: "#16213e",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
    minWidth: 220,
    alignItems: "center",
  },
  statusText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 2,
    borderColor: "#f0a500",
    borderRadius: 4,
  },
  square: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  piece: {
    textAlign: "center",
    includeFontPadding: false,
  },
  whitePiece: { textShadowColor: "#000", textShadowRadius: 2, textShadowOffset: { width: 1, height: 1 } },
  blackPiece: { textShadowColor: "#fff", textShadowRadius: 1, textShadowOffset: { width: 0, height: 0 } },
  hintDot: {
    position: "absolute",
    width: SQ * 0.3,
    height: SQ * 0.3,
    borderRadius: SQ * 0.15,
    backgroundColor: "rgba(0,0,0,0.25)",
    zIndex: 1,
  },
  hintRing: {
    position: "absolute",
    width: SQ * 0.9,
    height: SQ * 0.9,
    borderRadius: SQ * 0.45,
    borderWidth: 3,
    borderColor: "rgba(0,0,0,0.25)",
    zIndex: 1,
  },
  rankLabel: {
    position: "absolute",
    top: 2,
    left: 2,
    fontSize: 9,
    color: "rgba(0,0,0,0.4)",
    fontWeight: "700",
  },
  fileLabel: {
    position: "absolute",
    bottom: 2,
    right: 3,
    fontSize: 9,
    color: "rgba(0,0,0,0.4)",
    fontWeight: "700",
  },
  legend: {
    marginTop: 16,
    fontSize: 12,
    color: "#555",
    textAlign: "center",
  },
});
