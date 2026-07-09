import { db } from "./firebase-config.js";
import {
  doc,
  onSnapshot,
  runTransaction
} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";
const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],   // rows
  [0,3,6],[1,4,7],[2,5,8],   // columns
  [0,4,8],[2,4,6],           // diagonals
];
let gameId = null;
let myMark = null;
let latest = null;
let unsubscribe = null;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

// Called by main.js once the player has joined or created a game.
function handleClick(i) {
  if (!latest || latest.status !== "active") return;
  if (latest.turn !== myMark) return;
  if (latest.board[i] !== "") return;

  const board = [...latest.board];
  board[i] = myMark;

  const winner = getWinner(board);
  const full = board.every((c) => c !== "");
  const update = { board };
  if (winner)    { update.status = "won";  update.winner = winner; }
  else if (full) { update.status = "draw"; }
  else           { update.turn = myMark === "X" ? "O" : "X"; }

  updateDoc(doc(db, "games", gameId), update);
}
function getWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return null;
}
export function startGame(id, mark) {
  gameId = id;
  myMark = mark;
  latest = null;

  if (unsubscribe) {
    unsubscribe();
  }

  buildBoard();

  unsubscribe = onSnapshot(doc(db, "games", gameId), (snap) => {
    if (!snap.exists()) {
      statusEl.textContent = "This game no longer exists.";
      boardEl.classList.add("locked");
      boardEl.classList.add("hidden");
      return;
    }

    latest = snap.data();
    render();
  });
}

function buildBoard() {
  boardEl.innerHTML = "";

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.type = "button";
    cell.dataset.index = i;
    cell.setAttribute("aria-label", `Cell ${i + 1}: empty`);
    cell.addEventListener("click", () => makeMove(i));
    boardEl.appendChild(cell);
  }
}

async function makeMove(index) {
  if (!latest || latest.status !== "active") {
    return;
  }

  if (latest.turn !== myMark) {
    statusEl.textContent = "Wait for your turn.";
    return;
  }

  if (latest.board[index]) {
    statusEl.textContent = "That square is already taken.";
    return;
  }

  const gameRef = doc(db, "games", gameId);

  try {
    await runTransaction(db, async (transaction) => {
      const freshGame = await transaction.get(gameRef);

      if (!freshGame.exists()) {
        throw new Error("This game no longer exists.");
      }

      const game = freshGame.data();

      if (game.status !== "active") {
        throw new Error("This game is not active.");
      }

      if (game.turn !== myMark) {
        throw new Error("It is not your turn.");
      }

      if (game.board[index]) {
        throw new Error("That square is already taken.");
      }

      const nextBoard = [...game.board];
      nextBoard[index] = myMark;

        const winner = getWinner(nextBoard);
        const full = nextBoard.every((c) => c !== "");

        const update = { board: nextBoard };
        if (winner)    { update.status = "won";  update.winner = winner; }
        else if (full) { update.status = "draw"; }
        else           { update.turn = myMark === "X" ? "O" : "X"; }

        transaction.update(gameRef, update);
    });
  } catch (error) {
    statusEl.textContent = error.message;
  }
}

function render() {
  const cells = boardEl.querySelectorAll(".cell");

  latest.board.forEach((value, i) => {
    cells[i].textContent = value;
    cells[i].disabled = latest.status !== "active" || latest.turn !== myMark || Boolean(value);
    cells[i].setAttribute("aria-label", `Cell ${i + 1}: ${value || "empty"}`);
  });

  resultEl.innerHTML = "";

  if (latest.status === "waiting") {
    statusEl.textContent = `Waiting in the lobby for an opponent... you are ${myMark}.`;
    boardEl.classList.add("locked");
    boardEl.classList.add("hidden");
    return;
  }

  if (latest.status === "active") {
    const myTurn = latest.turn === myMark;
    statusEl.textContent = myTurn ? `Your move. You are ${myMark}.` : "Opponent's move.";
    boardEl.classList.remove("hidden");
    boardEl.classList.toggle("locked", !myTurn);
    return;
  }
  // game over
  boardEl.classList.add("locked");
  if (latest.status === "draw") statusEl.textContent = "It's a draw!";
  else statusEl.textContent = latest.winner === myMark ? "You win! 🎉" : "You lose 😖";
  showEndButtons();   // the buttons themselves come in Milestone 7

  boardEl.classList.add("locked");
  boardEl.classList.remove("hidden");
}
function showEndButtons() {
  // Milestone 7 fills this in.
}
