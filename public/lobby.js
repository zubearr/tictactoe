import { auth, db } from "./firebase-config.js";
import { signInAnonymously } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  where
} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

const WAITING_GAME_MAX_AGE_MS = 20 * 60 * 1000;

// Anonymous sign-in: Firebase creates a temporary player account with no password.
export async function signIn(name) {
  const credential = await signInAnonymously(auth);
  return {
    uid: credential.user.uid,
    name
  };
}

// Find a waiting game to join, or create a new waiting game.
export async function findOrCreateGame(uid, name) {
  const waitingGames = await getDocs(
    query(
      collection(db, "games"),
      where("status", "==", "waiting"),
      limit(20)
    )
  );

  const candidate = waitingGames.docs
    .filter((docSnapshot) => isJoinableWaitingGame(docSnapshot.data(), uid))
    .sort((a, b) => b.data().createdAt.toMillis() - a.data().createdAt.toMillis())[0];

  if (candidate) {
    try {
      await runTransaction(db, async (transaction) => {
        const freshGame = await transaction.get(candidate.ref);
        const game = freshGame.data();

        if (!game || game.status !== "waiting" || game.players.O) {
          throw new Error("That game was just taken");
        }

        transaction.update(candidate.ref, {
          "players.O": uid,
          "playerNames.O": name,
          status: "active"
        });
      });

      return {
        gameId: candidate.id,
        myMark: "O"
      };
    } catch (error) {
      console.log("Couldn't join, hosting our own instead:", error.message);
    }
  }

  const newGame = await addDoc(collection(db, "games"), {
    board: ["", "", "", "", "", "", "", "", ""],
    players: {
      X: uid,
      O: null
    },
    playerNames: {
      X: name,
      O: null
    },
    turn: "X",
    status: "waiting",
    winner: null,
    rematch: {
      X: false,
      O: false
    },
    createdAt: serverTimestamp()
  });

  return {
    gameId: newGame.id,
    myMark: "X"
  };
}

function isJoinableWaitingGame(game, uid) {
  if (!game || game.players.X === uid || game.players.O) {
    return false;
  }

  if (!Array.isArray(game.board) || game.board.some((cell) => cell)) {
    return false;
  }

  const createdAt = game.createdAt?.toMillis?.();
  if (!createdAt) {
    return false;
  }

  return Date.now() - createdAt < WAITING_GAME_MAX_AGE_MS;
}