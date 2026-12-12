/**
 * The Wisdawn chess course: everything a beginner needs, from the names of the squares to
 * the first checkmates, with a checked mate-in-one puzzle for practice. Every puzzle below
 * was verified with chess.js to have a checkmate in one move for White.
 */
export type ChessPuzzle = { fen: string; title: string; goal: string };

export const PUZZLES: ChessPuzzle[] = [
  { fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", title: "The back rank", goal: "White to move. The black king is trapped behind its own pawns. Find checkmate in one." },
  { fen: "k7/8/1K6/8/8/8/8/7R w - - 0 1", title: "Rook and king", goal: "White to move. Your king takes away the escape squares. Finish it with the rook." },
  { fen: "7k/8/6K1/8/8/8/8/Q7 w - - 0 1", title: "The queen's reach", goal: "White to move. There are two ways to checkmate with the queen. Find one." },
  { fen: "k7/8/1KQ5/8/8/8/8/8 w - - 0 1", title: "The queen's kiss", goal: "White to move. Put the queen right next to the king, protected by your own king." },
  { fen: "6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1", title: "The rook ladder", goal: "White to move. One rook guards the seventh row. Let the other give checkmate." },
  { fen: "k7/2P5/1K6/8/8/8/8/8 w - - 0 1", title: "A pawn becomes a queen", goal: "White to move. Promote your pawn, and give checkmate at the same time." },
  { fen: "rnbqkbnr/ppppp2p/5p2/6p1/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3", title: "The fastest checkmate", goal: "White to move. Black has weakened the king's diagonal. Checkmate in one." },
  { fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1", title: "The weak square", goal: "White to move. One square next to the black king is defended only by the king. Checkmate in one." },
  { fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", title: "Smothered", goal: "White to move. The king has no squares left. Which piece can jump in to give checkmate?" },
  { fen: "7k/7p/5N2/8/8/8/8/6RK w - - 0 1", title: "The Arabian mate", goal: "White to move. Knight and rook work together in the corner. Checkmate in one." },
];

export type ChessLesson = { id: string; title: string; icon: string; body: string; points: string[]; practice?: number };

export const LESSONS: ChessLesson[] = [
  { id: "board", title: "The board", icon: "♔", body: "Chess is played on 64 squares, 8 by 8. The columns are files, named a to h; the rows are ranks, numbered 1 to 8. Every square has a name, like e4.", points: ["Put the board so a light square is in your right-hand corner.", "White always moves first.", "The queen starts on her own colour: the white queen on a light square."] },
  { id: "king", title: "The king", icon: "♚", body: "The king moves one square in any direction. He is the most important piece: if he is attacked and cannot escape, the game is lost.", points: ["Two kings can never stand next to each other.", "A king may never move into check."] },
  { id: "queen", title: "The queen", icon: "♛", body: "The queen moves any number of squares in a straight line or along a diagonal. She is the strongest piece on the board.", points: ["Worth about 9 pawns.", "Do not bring her out too early: she can be chased around."], practice: 2 },
  { id: "rook", title: "The rook", icon: "♜", body: "The rook moves any number of squares up, down, left or right. Rooks are strongest on open files and on the seventh rank.", points: ["Worth about 5 pawns.", "Two rooks together can drive a king to the edge."], practice: 1 },
  { id: "bishop", title: "The bishop", icon: "♝", body: "The bishop moves any distance along diagonals, so it always stays on squares of one colour.", points: ["Worth about 3 pawns.", "The two bishops together cover every square."] },
  { id: "knight", title: "The knight", icon: "♞", body: "The knight moves in an L: two squares one way and one to the side. It is the only piece that can jump over others.", points: ["Worth about 3 pawns.", "A knight always lands on a square of the other colour."], practice: 8 },
  { id: "pawn", title: "The pawn", icon: "♟", body: "Pawns move forward one square, or two on their very first move. They capture one square diagonally forward. A pawn that reaches the far side becomes a queen, rook, bishop or knight.", points: ["Pawns never move backwards.", "En passant: a pawn that jumps two squares past an enemy pawn can be captured as if it had moved one."], practice: 5 },
  { id: "special", title: "Castling", icon: "🏰", body: "Once in a game, the king can castle: he moves two squares towards a rook, and the rook jumps over to stand next to him. It tucks the king away safely and brings the rook into play.", points: ["Neither the king nor that rook may have moved before.", "The squares between them must be empty.", "You cannot castle out of, through or into check."] },
  { id: "check", title: "Check, checkmate and stalemate", icon: "⚔️", body: "Check means the king is attacked. You must get out of check at once: move the king, block, or capture the attacker. If there is no way out, it is checkmate and the game ends. If a player has no legal move but is not in check, it is stalemate: a draw.", points: ["Checkmate wins the game, whatever the material.", "When winning, watch out for stalemate!"], practice: 0 },
  { id: "values", title: "What the pieces are worth", icon: "⚖️", body: "Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king is priceless. Use these numbers to decide whether a trade is good for you.", points: ["Trading a knight for a rook wins material: you gain about 2.", "Count attackers and defenders before you capture."] },
  { id: "opening", title: "How to start a game", icon: "🌅", body: "Good openings follow a few simple rules: take the centre with pawns, bring out your knights and bishops, castle early, and connect your rooks.", points: ["Do not move the same piece twice early on.", "Do not bring the queen out too soon.", "Knights before bishops is a good habit."], practice: 6 },
  { id: "tactics", title: "Tactics: forks, pins and skewers", icon: "🗡️", body: "A fork attacks two pieces at once. A pin stops a piece from moving because something more valuable stands behind it. A skewer attacks a valuable piece so that, when it moves, the piece behind it can be taken.", points: ["Knights are the masters of the fork.", "Bishops, rooks and queens make pins and skewers.", "Look for checks, captures and threats, in that order."], practice: 7 },
  { id: "mates", title: "Your first checkmates", icon: "👑", body: "Learn the patterns: the back-rank mate, the queen supported by the king, the rook ladder with two rooks, and the smothered mate with a knight.", points: ["Drive the enemy king to the edge of the board.", "Use your own king to help in the endgame."], practice: 4 },
  { id: "endgame", title: "The endgame", icon: "🏁", body: "When most pieces are gone, the king becomes a fighter: bring him to the centre. Passed pawns, with no enemy pawns in front of them, must be pushed.", points: ["The opposition: kings facing each other with one square between them.", "A rook belongs behind a passed pawn."], practice: 9 },
  { id: "manners", title: "Playing like royalty", icon: "🤝", body: "Shake hands before and after the game. If you touch a piece, you should move it. Win kindly, lose gracefully, and always look at the game again to learn from it.", points: ["Every great player has lost thousands of games.", "Enjoy it: chess is a game for life."] },
];
