# 🔴🟡 Connect Four — Minimax + Alpha-Beta AI

A browser-playable Connect Four game where you face off against an AI opponent
powered by the **minimax algorithm with alpha-beta pruning**. Pure HTML, CSS,
and vanilla JavaScript — no frameworks, no build step, no dependencies.

![Connect Four gameplay — AI wins on a 6x5 board](image.png)

## ▶️ Play it

Open [`index.html`](index.html) in any browser, or play the live hosted
version once GitHub Pages is enabled:

> **https://mohamedk14.github.io/connect-four/**

## 🎮 How to play

1. The board is **6 rows × 5 columns**.
2. Click any column to drop your disc (yellow — Player 1). It animates down
   to the lowest open row.
3. The AI (red — Player 2) responds automatically.
4. First to connect **four in a row** — horizontally, vertically, or
   diagonally — wins. The winning line is highlighted and pulses.
5. Hit **Reset Game** to start over at any time.

## 🧠 The AI: minimax with alpha-beta pruning

The opponent is a classic adversarial-search agent, implemented in
[`scripts.js`](scripts.js). Connect Four is a two-player, zero-sum,
perfect-information game, which makes it a natural fit for **minimax**:

- The AI (Player 2) is the **maximizing** player.
- The human (Player 1) is modeled as the **minimizing** player.
- At each node, the algorithm simulates dropping a piece in every legal
  column, recurses on the resulting board, and picks the move that leads to
  the best guaranteed outcome assuming the opponent also plays optimally.

```
function minimax(board, depth, maximizing, alpha, beta):
    if AI has won:      return  +100000
    if human has won:   return  -100000
    if depth == 0:      return  evaluateBoard(board)

    if maximizing:
        best = -∞
        for each legal column:
            score = minimax(child, depth-1, false, alpha, beta)
            best  = max(best, score)
            alpha = max(alpha, score)
            if beta <= alpha: break     // 🔪 prune — opponent won't allow this line
        return best
    else:
        best = +∞
        for each legal column:
            score = minimax(child, depth-1, true, alpha, beta)
            best  = min(best, score)
            beta  = min(beta, score)
            if beta <= alpha: break     // 🔪 prune
        return best
```

### Alpha-beta pruning

Plain minimax has to explore the *entire* game tree down to the search
depth — for Connect Four's branching factor that gets expensive fast.
Alpha-beta pruning tracks two bounds as it searches:

- **alpha** — the best score the maximizer (AI) can already guarantee
- **beta** — the best score the minimizer (human) can already guarantee

Whenever `beta <= alpha`, the current branch can't possibly change the final
decision (the opponent would simply never steer the game into it), so the
rest of that branch is skipped entirely — `break` cuts the loop short. This
returns the **exact same move** minimax alone would choose, just without
wasting time proving the outcome of branches that can never be reached under
optimal play.

### Search depth

`getBestMove()` kicks off the search at a fixed **depth of 4 plies** (2 full
AI ↔ human exchanges look-ahead). This keeps each AI move responsive in the
browser while still letting it spot short-term tactics — forks, immediate
wins, and immediate blocks.

### Evaluation function

When the search bottoms out (`depth === 0`) without either side having won,
`evaluateBoard()` scores the position heuristically rather than searching
further. The current heuristic is intentionally simple: it rewards discs
placed in the **center column**, since a center piece participates in more
possible horizontal, vertical, and diagonal lines than an edge piece — a
well-known Connect Four opening principle.

```js
function evaluateBoard(board) {
    let score = 0;
    const center = Math.floor(COLS / 2);
    for (let r = 0; r < ROWS; r++) {
        if (board[r][center] === 2) score += 3;  // AI disc in center
        if (board[r][center] === 1) score -= 3;  // human disc in center
    }
    return score;
}
```

### Win detection

`checkWinner()` scans the full board for four-in-a-row along all four
directions — horizontal, vertical, and both diagonals — and returns the
exact winning cells so the UI can highlight them.

## ✨ Features

- Animated disc-drop with a falling effect (`animateDrop`)
- Highlighted, pulsing win line on game end
- Turn/status messaging and a dedicated winner banner
- One-click reset that fully re-initializes board state
- Responsive, gradient-styled board with distinct disc colors per player
- Zero dependencies — runs entirely client-side

## 🗂️ Project structure

```
connect-four/
├── index.html    # page structure & layout
├── styles.css    # board, disc, and UI styling
├── scripts.js    # game logic + minimax/alpha-beta AI
├── image.png     # gameplay screenshot
├── LICENSE
└── README.md
```

## 🛠️ Tech stack

Vanilla **HTML5**, **CSS3**, and **JavaScript (ES6+)** — no build tools, no
package manager, no external libraries. Clone it and open the HTML file; that's
the entire setup.

## 🚀 Possible future improvements

This is presented as a first working version of the AI. Natural next steps
for a stronger opponent:

- A real **time limit** per AI move via iterative deepening, instead of a
  fixed depth
- **Move ordering** (e.g., searching center columns first) so alpha-beta
  prunes more aggressively
- A richer evaluation function that scores partial connections (open
  two-/three-in-a-rows) and threats, not just center-column occupancy
- Instrumentation to report nodes visited and effective search depth per move

## 📄 License

Released under the [MIT License](LICENSE).
