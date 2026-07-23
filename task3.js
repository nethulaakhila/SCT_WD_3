// Game State Variables
let gameState = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isGameActive = true;
let gameMode = "pvp"; // 'pvp' or 'ai'
let difficulty = "medium"; // 'easy', 'medium', 'hard'
let scores = { X: 0, O: 0, ties: 0 };

const winConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

// DOM Elements
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const resetBtn = document.getElementById('reset-btn');
const modeButtons = document.querySelectorAll('#mode-select button');
const diffButtons = document.querySelectorAll('#diff-select button');
const diffContainer = document.getElementById('diff-select');
const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const scoreTiesEl = document.getElementById('score-ties');

// Event Listeners
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);

modeButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    modeButtons.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    gameMode = e.target.dataset.mode;
    diffContainer.style.display = gameMode === 'ai' ? 'flex' : 'none';
    resetGame();
  });
});

diffButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    diffButtons.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    difficulty = e.target.dataset.diff;
    resetGame();
  });
});

// Main Game Handlers
function handleCellClick(e) {
  const index = e.target.dataset.index;

  if (gameState[index] !== "" || !isGameActive) return;

  makeMove(index, currentPlayer);

  if (isGameActive && gameMode === 'ai' && currentPlayer === 'O') {
    setTimeout(makeAIMove, 400); // Artificial delay for natural visual flow
  }
}

function makeMove(index, player) {
  gameState[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add(player.toLowerCase(), 'taken');

  checkResult();
}

function checkResult() {
  let roundWon = false;
  let winningCombo = [];

  for (let i = 0; i < winConditions.length; i++) {
    const [a, b, c] = winConditions[i];
    if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
      roundWon = true;
      winningCombo = [a, b, c];
      break;
    }
  }

  if (roundWon) {
    statusText.innerHTML = `Player <span class="${currentPlayer.toLowerCase()}">${currentPlayer}</span> Wins!`;
    highlightWinningCells(winningCombo);
    scores[currentPlayer]++;
    updateScores();
    isGameActive = false;
    return;
  }

  if (!gameState.includes("")) {
    statusText.textContent = "It's a Draw!";
    scores.ties++;
    updateScores();
    isGameActive = false;
    return;
  }

  // Switch Turn
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.innerHTML = `Player <span class="${currentPlayer.toLowerCase()}">${currentPlayer}</span>'s Turn`;
}

function highlightWinningCells(combo) {
  combo.forEach(index => cells[index].classList.add('winning'));
}

function updateScores() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreTiesEl.textContent = scores.ties;
}

function resetGame() {
  gameState = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  isGameActive = true;
  statusText.innerHTML = `Player <span class="x">X</span>'s Turn`;

  cells.forEach(cell => {
    cell.textContent = "";
    cell.className = "cell";
  });
}

// AI Engine
function makeAIMove() {
  if (!isGameActive) return;

  let emptyIndices = gameState
    .map((val, idx) => val === "" ? idx : null)
    .filter(val => val !== null);

  let move;

  if (difficulty === "easy") {
    move = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  } else if (difficulty === "medium") {
    // 50/50 blend of strategic moves and random placements
    if (Math.random() > 0.5) {
      move = minimax(gameState, "O").index;
    } else {
      move = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }
  } else {
    // Unbeatable strategy via Minimax
    move = minimax(gameState, "O").index;
  }

  if (move !== undefined) {
    makeMove(move, "O");
  }
}

// Minimax Algorithm
function minimax(newBoard, player) {
  const availSpots = newBoard
    .map((val, idx) => val === "" ? idx : null)
    .filter(val => val !== null);

  if (checkWinForMinimax(newBoard, "X")) return { score: -10 };
  if (checkWinForMinimax(newBoard, "O")) return { score: 10 };
  if (availSpots.length === 0) return { score: 0 };

  const moves = [];

  for (let i = 0; i < availSpots.length; i++) {
    const move = {};
    move.index = availSpots[i];
    newBoard[availSpots[i]] = player;

    if (player === "O") {
      const result = minimax(newBoard, "X");
      move.score = result.score;
    } else {
      const result = minimax(newBoard, "O");
      move.score = result.score;
    }

    newBoard[availSpots[i]] = "";
    moves.push(move);
  }

  let bestMove;
  if (player === "O") {
    let bestScore = -10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = 10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }

  return moves[bestMove];
}

function checkWinForMinimax(board, player) {
  return winConditions.some(condition => {
    return condition.every(index => board[index] === player);
  });
}