import { auth, db } from "./firebase-config.js";
import { signInAnonymously }
  from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";

// Anonymous sign-in: instant login, no password. Returns the player's uid.
export async function signIn(name) {
  const credential = await signInAnonymously(auth);
  return credential.user.uid;
}