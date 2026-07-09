import { db } from "./firebase-config.js";
import { doc, onSnapshot }
  from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

let gameId = null, myMark = null, latest = null, unsubscribe = null, onEndCb = null;

const boardEl  = document.getElementById("board");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

// Called by main.js once we're in a game.
export function startGame(id, mark, onEnd) {
  gameId = id; myMark = mark; onEndCb = onEnd || null;
  buildBoard();

  // THE multiplayer engine: fires on every change to the game doc, for BOTH players.
  unsubscribe = onSnapshot(doc(db, "games", gameId), (snap) => {
    if (!snap.exists()) return;     // (stretch goal: handle opponent leaving)
    latest = snap.data();
    render();
  });
}

function buildBoard() {
  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.setAttribute("aria-label", `Cell ${i + 1}: empty`);  // screen-reader label
    // click handling comes in Milestone 5
    boardEl.appendChild(cell);
  }
}

function render() {
  const cells = boardEl.querySelectorAll(".cell");
  latest.board.forEach((value, i) => {
    cells[i].textContent = value;
    cells[i].setAttribute("aria-label", `Cell ${i + 1}: ${value || "empty"}`);
  });
  resultEl.innerHTML = "";

  if (latest.status === "waiting") {
    statusEl.textContent = `Waiting in the lobby for an opponent… (you are ${myMark})`;
    boardEl.classList.add("locked");
    return;
  }
  if (latest.status === "active") {
    const myTurn = latest.turn === myMark;
    statusEl.textContent = myTurn ? "Your move" : "Opponent's move";
    boardEl.classList.toggle("locked", !myTurn);
    return;
  }
  // game over states are handled in Milestone 6
}