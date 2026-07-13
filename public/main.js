import { auth, db } from "./firebase-config.js";
import { startGame } from "./game.js";
import { findOrCreateGame, signIn } from "./lobby.js";

console.log("Firebase connected:", db.app.options.projectId);
console.log("Auth ready:", auth.app.options.projectId);

const joinButton = document.getElementById("join");
const nameInput = document.getElementById("name");
const statusText = document.getElementById("status");
const loginScreen = document.getElementById("login-screen");
const gameScreen = document.getElementById("game-screen");

joinButton.addEventListener("click", async () => {
  const name = (nameInput.value || "Anonymous").trim();

  joinButton.disabled = true;
  joinButton.textContent = "Joining...";

  try {
    const player = await signIn(name);
    const game = await findOrCreateGame(player.uid, player.name);

    console.log("Signed in as:", player.name, "uid:", player.uid);
    console.log("Matched game:", game.gameId, "mark:", game.myMark);
    loginScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    statusText.textContent = `Hi ${player.name}, you are ${game.myMark}.`;
    startGame(game.gameId, game.myMark);
  } catch (error) {
    console.error("Join failed:", error);
    if (error.code === "auth/configuration-not-found") {
      statusText.textContent = "Anonymous sign-in needs to be enabled in Firebase first.";
    } else {
      statusText.textContent = `Join failed: ${error.code || error.message}`;
    }

    joinButton.disabled = false;
    joinButton.textContent = "Join game";
  }
});