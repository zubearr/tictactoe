import { auth, db } from "./firebase-config.js";

console.log("Firebase connected:", db.app.options.projectId);

// We'll wire up the button in the next milestones.
import { signIn } from "./lobby.js";

const joinBtn   = document.getElementById("join");
const nameInput = document.getElementById("name");

joinBtn.addEventListener("click", async () => {
  const name = (nameInput.value || "Anonymous").trim();
  const uid = await signIn(name);
  console.log("Signed in as:", name, "uid:", uid);
  // Milestone 3 will add: findOrCreateGame(uid, name)
  // Milestone 4 will add: startGame(...)
});