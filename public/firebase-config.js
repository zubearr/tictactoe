import { initializeApp }
  from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";
import { getAuth }
  from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";
import { getFirestore }
  from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC3pvIXcz8kr-Zg3W5Fl7Dt5WxRap1NOuo",
  authDomain: "multiplayer-demo-44c50.firebaseapp.com",
  databaseURL: "https://multiplayer-demo-44c50-default-rtdb.firebaseio.com",
  projectId: "multiplayer-demo-44c50",
  storageBucket: "multiplayer-demo-44c50.firebasestorage.app",
  messagingSenderId: "930822596064",
  appId: "1:930822596064:web:6fff8a61ccf8503dccf785",
  measurementId: "G-P8WPK05LRR"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);   // used in Milestone 2
export const db = getFirestore(app); // used from Milestone 3 on