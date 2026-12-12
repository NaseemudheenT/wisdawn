/**
 * Chess lessons, taught the Wisdawn way: short steps, one idea at a time, and you do it yourself on the board.
 * Step kinds:
 *  - show: Leo explains while the board shows it (squares lit, a move played out slowly, like a little film)
 *  - move: make the move yourself; only the right idea passes
 *  - tap:  tap every square asked for
 *  - quiz: pick the right answer
 * Every position is a legal position with White to move.
 */

export type ChessStep =
  | { kind: "show"; say: string; fen: string; marks?: string[]; demo?: [string, string] }
  | { kind: "move"; say: string; fen: string; to: string | string[]; from?: string; hint: string; marks?: string[] }
  | { kind: "tap"; say: string; fen: string; squares: string[]; hint: string }
  | { kind: "quiz"; say: string; options: string[]; answer: number; fen?: string; why: string };

export type ChessCourseLesson = { id: string; title: string; icon: string; goal: string; steps: ChessStep[] };

const E = "4k3/8/8/8/8/8/8/4K3 w - - 0 1";

export const CHESS_COURSE: ChessCourseLesson[] = [
  {
    id: "board",
    title: "The board",
    icon: "♔",
    goal: "Name any square",
    steps: [
      { kind: "show", say: "Chess is played on 64 squares. Columns are called files, a to h. Rows are ranks, 1 to 8.", fen: E, marks: ["a1", "b1", "c1", "d1", "e1", "f1", "g1", "h1"] },
      { kind: "show", say: "Every square has a name: its file, then its rank. This one is e4, the most famous square in chess.", fen: E, marks: ["e4"] },
      { kind: "tap", say: "Your turn. Tap the square d5.", fen: E, squares: ["d5"], hint: "Find file d first, then go up to rank 5." },
      { kind: "tap", say: "Now tap the four centre squares: d4, e4, d5 and e5.", fen: E, squares: ["d4", "e4", "d5", "e5"], hint: "They are right in the middle of the board." },
      { kind: "quiz", say: "Who always moves first?", options: ["White", "Black", "Whoever wins the toss"], answer: 0, why: "White always makes the first move." },
    ],
  },
  {
    id: "king",
    title: "The king",
    icon: "♚",
    goal: "Move the king safely",
    steps: [
      { kind: "show", say: "The king moves one square in any direction: forwards, backwards, sideways or diagonally.", fen: "4k3/8/8/8/3K4/8/8/8 w - - 0 1", marks: ["c3", "c4", "c5", "d3", "d5", "e3", "e4", "e5"] },
      { kind: "tap", say: "Tap every square this king can move to.", fen: "4k3/8/8/8/3K4/8/8/8 w - - 0 1", squares: ["c3", "c4", "c5", "d3", "d5", "e3", "e4", "e5"], hint: "All eight squares touching the king." },
      { kind: "move", say: "Step the king forwards to d5.", fen: "4k3/8/8/8/3K4/8/8/8 w - - 0 1", from: "d4", to: "d5", hint: "Tap the king, then the square just above it." },
      { kind: "quiz", say: "Can two kings stand next to each other?", options: ["Yes", "No, never"], answer: 1, why: "A king may never move into check, so kings always keep a square between them." },
    ],
  },
  {
    id: "rook",
    title: "The rook",
    icon: "♜",
    goal: "Capture with a rook",
    steps: [
      { kind: "show", say: "The rook moves any number of squares in a straight line: up, down, left or right.", fen: "4k3/8/8/8/3R4/8/8/4K3 w - - 0 1", marks: ["d1", "d2", "d3", "d5", "d6", "d7", "d8", "a4", "b4", "c4", "e4", "f4", "g4", "h4"] },
      { kind: "show", say: "Watch: the rook glides along the rank.", fen: "4k3/8/8/8/3R4/8/8/4K3 w - - 0 1", demo: ["d4", "h4"] },
      { kind: "move", say: "Capture the black knight with your rook.", fen: "4k3/8/8/8/3R2n1/8/8/4K3 w - - 0 1", from: "d4", to: "g4", hint: "The knight is on the same rank as your rook." },
      { kind: "quiz", say: "About how many pawns is a rook worth?", options: ["3", "5", "9"], answer: 1, why: "A rook is worth about 5 pawns." },
    ],
  },
  {
    id: "bishop",
    title: "The bishop",
    icon: "♝",
    goal: "Use the diagonals",
    steps: [
      { kind: "show", say: "The bishop moves any distance along diagonals, so it always stays on squares of one colour.", fen: "4k3/8/8/8/3B4/8/8/4K3 w - - 0 1", marks: ["a1", "b2", "c3", "e5", "f6", "g7", "h8", "a7", "b6", "c5", "e3", "f2", "g1"] },
      { kind: "move", say: "Take the knight with your bishop.", fen: "4k3/8/8/1n6/8/8/8/4KB2 w - - 0 1", from: "f1", to: "b5", hint: "Follow the diagonal from f1 up to the left." },
      { kind: "quiz", say: "Can a bishop on a light square ever reach a dark square?", options: ["Yes", "No"], answer: 1, why: "Diagonals keep it on its own colour for the whole game." },
    ],
  },
  {
    id: "queen",
    title: "The queen",
    icon: "♛",
    goal: "The strongest piece",
    steps: [
      { kind: "show", say: "The queen moves like a rook and a bishop together: any distance, straight or diagonal.", fen: "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1", marks: ["d1", "d8", "a4", "h4", "a1", "h8", "a7", "g1"] },
      { kind: "move", say: "Win the black rook with your queen.", fen: "4k3/8/8/7r/8/8/8/3QK3 w - - 0 1", from: "d1", to: "h5", hint: "Look along the diagonal from d1." },
      { kind: "quiz", say: "About how many pawns is a queen worth?", options: ["5", "9", "12"], answer: 1, why: "The queen is worth about 9 pawns." },
    ],
  },
  {
    id: "knight",
    title: "The knight",
    icon: "♞",
    goal: "Jump and fork",
    steps: [
      { kind: "show", say: "The knight moves in an L: two squares one way, then one to the side. It can jump over pieces.", fen: "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1", marks: ["b3", "b5", "c2", "c6", "e2", "e6", "f3", "f5"] },
      { kind: "tap", say: "Tap every square this knight can jump to.", fen: "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1", squares: ["b3", "b5", "c2", "c6", "e2", "e6", "f3", "f5"], hint: "Two squares in one direction, then one to the side: there are eight." },
      { kind: "move", say: "A fork! Jump to the square that attacks the king and the rook at once.", fen: "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", from: "b5", to: "c7", hint: "From c7 the knight would attack both a8 and e8." },
    ],
  },
  {
    id: "pawn",
    title: "The pawn",
    icon: "♟",
    goal: "Push, capture, promote",
    steps: [
      { kind: "show", say: "Pawns move straight forwards one square, or two on their very first move.", fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", demo: ["e2", "e4"] },
      { kind: "move", say: "Move the pawn two squares forwards.", fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", from: "e2", to: "e4", hint: "On its first move a pawn may jump two squares." },
      { kind: "move", say: "Pawns capture one square diagonally forwards. Take the knight.", fen: "4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1", from: "e4", to: "d5", hint: "Diagonally forwards, to the left." },
      { kind: "move", say: "A pawn that reaches the far side becomes a queen. Promote!", fen: "4k3/1P6/8/8/8/8/8/4K3 w - - 0 1", from: "b7", to: "b8", hint: "One more step forwards." },
    ],
  },
  {
    id: "castle",
    title: "Castling",
    icon: "🏰",
    goal: "Tuck the king away",
    steps: [
      { kind: "show", say: "Once a game, the king can castle: it moves two squares towards a rook, and the rook jumps over it.", fen: "4k3/8/8/8/8/8/8/4K2R w K - 0 1", demo: ["e1", "g1"] },
      { kind: "move", say: "Castle on the king's side.", fen: "4k3/8/8/8/8/8/8/4K2R w K - 0 1", from: "e1", to: "g1", hint: "Move the king two squares to the right." },
      { kind: "quiz", say: "Can you castle when your king is in check?", options: ["Yes", "No"], answer: 1, why: "You can never castle out of, through or into check." },
    ],
  },
  {
    id: "mate",
    title: "Check and checkmate",
    icon: "⚔️",
    goal: "Win the game",
    steps: [
      { kind: "show", say: "Check means the king is attacked. If it has no way out, that is checkmate, and the game is won.", fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", marks: ["a8", "b8", "c8", "d8", "e8", "f8", "g8", "h8"] },
      { kind: "move", say: "The black king is trapped behind its own pawns. Deliver checkmate!", fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", from: "a1", to: "a8", hint: "Bring your rook to the back rank." },
      { kind: "quiz", say: "A player has no legal move but is not in check. What is it?", options: ["Checkmate", "Stalemate: a draw", "They lose a turn"], answer: 1, why: "No legal move and no check is stalemate, which is a draw." },
    ],
  },
  {
    id: "values",
    title: "What pieces are worth",
    icon: "⚖️",
    goal: "Count before you trade",
    steps: [
      { kind: "show", say: "Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king cannot be traded at all.", fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1" },
      { kind: "quiz", say: "Which is worth more?", options: ["A rook", "A bishop", "They are equal"], answer: 0, why: "A rook is about 5, a bishop about 3." },
      { kind: "quiz", say: "You give a knight and win a rook. Is that good?", options: ["Yes, I gain about 2", "No, I lose about 2"], answer: 0, why: "5 minus 3: you are about two pawns up." },
    ],
  },
  {
    id: "opening",
    title: "How to start",
    icon: "🌅",
    goal: "Take the centre",
    steps: [
      { kind: "show", say: "Good openings take the centre, bring out the knights and bishops, and castle early.", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", marks: ["d4", "e4", "d5", "e5"] },
      { kind: "move", say: "Take the centre: push your king's pawn two squares.", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", from: "e2", to: "e4", hint: "The pawn in front of your king." },
      { kind: "move", say: "Now bring a knight towards the centre.", fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", to: ["f3", "c3"], hint: "Knights love f3 and c3." },
      { kind: "quiz", say: "Should you bring your queen out early?", options: ["Yes, attack at once", "No, she can be chased around"], answer: 1, why: "An early queen loses time running from smaller pieces." },
    ],
  },
  {
    id: "tactics",
    title: "Pins and skewers",
    icon: "🗡️",
    goal: "Win material with tactics",
    steps: [
      { kind: "show", say: "A skewer attacks a valuable piece; when it moves away, the piece behind it falls.", fen: "4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1", marks: ["e5", "e8"] },
      { kind: "move", say: "Skewer! Check the king along the e-file.", fen: "4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1", from: "a1", to: "e1", hint: "Put your rook on the same file as the king and the queen." },
      { kind: "quiz", say: "Which piece is the master of forks?", options: ["The knight", "The rook", "The king"], answer: 0, why: "Its L-shaped jump attacks squares no other piece sees." },
    ],
  },
  {
    id: "mates",
    title: "Your first checkmates",
    icon: "👑",
    goal: "Queen and king together",
    steps: [
      { kind: "show", say: "With a queen and a king, push the enemy king to the edge and then finish it.", fen: "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", marks: ["g7", "h7", "g8"] },
      { kind: "move", say: "Your king guards g7 and h7. Checkmate with the queen!", fen: "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", from: "f1", to: "f8", hint: "The back rank is open." },
    ],
  },
  {
    id: "endgame",
    title: "The endgame",
    icon: "🏁",
    goal: "Push the passed pawn",
    steps: [
      { kind: "show", say: "When the board empties, the king becomes a fighter, and a pawn with no enemy pawns ahead must run.", fen: "8/8/3k4/8/8/8/1P2K3/8 w - - 0 1", marks: ["b8"] },
      { kind: "move", say: "Push your passed pawn as far as it can go.", fen: "8/8/3k4/8/8/8/1P2K3/8 w - - 0 1", from: "b2", to: "b4", hint: "On its first move a pawn may jump two squares." },
      { kind: "quiz", say: "Where does a rook belong in a pawn race?", options: ["Behind the passed pawn", "In the corner"], answer: 0, why: "Behind the pawn, the rook supports it all the way." },
    ],
  },
];
