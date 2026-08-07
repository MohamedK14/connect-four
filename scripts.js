// Connect Four – Alpha-Beta Minimax AI
// Mohamed – 2026-02-26

const ROWS = 6
const COLS = 5

let boardArr = Array.from({ length: ROWS }, () => Array(COLS).fill(0))
let gameOver = false
let winningCells = []

const board = document.getElementById("board")
const statusText = document.querySelector(".status")
const winnerText = document.querySelector(".winner")
const resetBtn = document.getElementById("reset-btn")

resetBtn.addEventListener("click", resetGame)

renderBoard()

// =======================
// RENDER BOARD
// =======================
function renderBoard() {
    board.innerHTML = ''

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cellDiv = document.createElement('div')
            cellDiv.className = 'cell'

            if (boardArr[r][c] === 1) cellDiv.classList.add('player1')
            if (boardArr[r][c] === 2) cellDiv.classList.add('player2')

            // highlight winning cells
            const isWinningCell = winningCells.some(([wr, wc]) => wr === r && wc === c)
            if (isWinningCell) cellDiv.classList.add('win')

            cellDiv.addEventListener("click", () => handleMove(c))
            board.appendChild(cellDiv)
        }
    }
}

// =======================
// HANDLE PLAYER MOVE
// =======================
async function handleMove(col) {
    if (gameOver) return

    for (let r = ROWS - 1; r >= 0; r--) {
        if (boardArr[r][col] === 0) {

            // Animate the disc falling
            await animateDrop(r, col, 1)

            // Check for player win
            const win = checkWinner(boardArr, 1)
            if (win) {
                winningCells = win
                gameOver = true
                renderBoard()
                winnerText.textContent = "Player wins!"
                statusText.textContent = ""
                return
            }

            statusText.textContent = "AI's turn..."
            await aiMove()
            return
        }
    }

    alert("Column is full!")
}

// =======================
// AI MOVE
// =======================
async function aiMove() {
    if (gameOver) return

    const col = getBestMove(boardArr)

    for (let r = ROWS - 1; r >= 0; r--) {
        if (boardArr[r][col] === 0) {

            // Animate AI disc falling
            await animateDrop(r, col, 2)

            // Check for AI win
            const win = checkWinner(boardArr, 2)
            if (win) {
                winningCells = win
                gameOver = true
                renderBoard()
                winnerText.textContent = "AI wins!"
                // winnerText.style.color = "red"
                statusText.textContent = ""
                return
            }

            statusText.textContent = "Your turn..."
            return
        }
    }
}

// =======================
// ANIMATE DISC DROP
// =======================
async function animateDrop(targetRow, col, player) {
    for (let r = 0; r <= targetRow; r++) {

        boardArr[r][col] = player
        renderBoard()

        // Wait a bit for smooth falling
        await delay(180)

        // Remove temporary disc if not final row
        if (r < targetRow) boardArr[r][col] = 0
    }
}

// =======================
// CHECK WINNER
// =======================
function checkWinner(board, player) {

    // horizontal
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (
                board[r][c] === player &&
                board[r][c+1] === player &&
                board[r][c+2] === player &&
                board[r][c+3] === player
            ) return [[r,c],[r,c+1],[r,c+2],[r,c+3]]
        }
    }

    // vertical
    for (let r = 0; r < ROWS - 3; r++) {
        for (let c = 0; c < COLS; c++) {
            if (
                board[r][c] === player &&
                board[r+1][c] === player &&
                board[r+2][c] === player &&
                board[r+3][c] === player
            ) return [[r,c],[r+1,c],[r+2,c],[r+3,c]]
        }
    }

    // diagonal ↘
    for (let r = 0; r < ROWS - 3; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (
                board[r][c] === player &&
                board[r+1][c+1] === player &&
                board[r+2][c+2] === player &&
                board[r+3][c+3] === player
            ) return [[r,c],[r+1,c+1],[r+2,c+2],[r+3,c+3]]
        }
    }

    // diagonal ↗
    for (let r = 3; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (
                board[r][c] === player &&
                board[r-1][c+1] === player &&
                board[r-2][c+2] === player &&
                board[r-3][c+3] === player
            ) return [[r,c],[r-1,c+1],[r-2,c+2],[r-3,c+3]]
        }
    }

    return null
}

// =======================
// RESET GAME
// =======================
function resetGame() {
    boardArr = Array.from({ length: ROWS }, () => Array(COLS).fill(0))
    winningCells = []
    gameOver = false
    renderBoard()
    statusText.textContent = "Player 1's turn"
    winnerText.textContent = ""
}

// =======================
// MINIMAX AI
// =======================

// return all columns not full
function getValidMoves(board) {
    return [...Array(COLS).keys()].filter(c => board[0][c] === 0)
}

// choose best column for AI
function getBestMove(board) {
    let bestScore = -Infinity
    let bestCol = getValidMoves(board)[0]

    for (let col of getValidMoves(board)) {

        // simulate move
        let tempBoard = board.map(row => [...row])
        dropPiece(tempBoard, col, 2)

        // evaluate future positions
        let score = minimax(tempBoard, 4, false, -Infinity, Infinity)

        if (score > bestScore) {
            bestScore = score
            bestCol = col
        }
    }

    return bestCol
}

/*
MINIMAX + ALPHA-BETA PRUNING

AI = maximizing player
Human = minimizing player

- The AI simulates future moves to choose best outcome
- Alpha-Beta pruning skips branches that can't affect the final decision
- Depth limit (4) controls search depth for performance
*/
function minimax(board, depth, maximizing, alpha, beta) {

    // stop searching if game finished
    if (checkWinner(board, 2)) return 100000
    if (checkWinner(board, 1)) return -100000
    if (depth === 0) return evaluateBoard(board)

    if (maximizing) {
        let maxEval = -Infinity
        for (let col of getValidMoves(board)) {
            let temp = board.map(r => [...r])
            dropPiece(temp, col, 2)
            let evalScore = minimax(temp, depth - 1, false, alpha, beta)
            maxEval = Math.max(maxEval, evalScore)
            alpha = Math.max(alpha, evalScore)
            if (beta <= alpha) break // prune
        }
        return maxEval
    } else {
        let minEval = Infinity
        for (let col of getValidMoves(board)) {
            let temp = board.map(r => [...r])
            dropPiece(temp, col, 1)
            let evalScore = minimax(temp, depth - 1, true, alpha, beta)
            minEval = Math.min(minEval, evalScore)
            beta = Math.min(beta, evalScore)
            if (beta <= alpha) break // prune
        }
        return minEval
    }
}

// drop piece into column
function dropPiece(board, col, player) {
    for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][col] === 0) {
            board[r][col] = player
            break
        }
    }
}

// simple heuristic evaluation
function evaluateBoard(board) {
    let score = 0
    const center = Math.floor(COLS / 2)

    for (let r = 0; r < ROWS; r++) {
        if (board[r][center] === 2) score += 3
        if (board[r][center] === 1) score -= 3
    }

    return score
}

// helper delay
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}