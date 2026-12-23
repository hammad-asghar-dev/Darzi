// Connects the website to Firebase. Every other file imports from here,
// so the Firebase version number is written in one place only.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import * as authSdk from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import * as storeSdk from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
export const auth = authSdk.getAuth(app);
export const db = storeSdk.getFirestore(app);
export { authSdk, storeSdk };

// Before each request Firebase reads a small usage statistic (its "heartbeat") from browser storage.
// If the page changed quickly just before, that read can hang and the login button would spin forever.
// Login does not need the statistic, so wait one second at most and then carry on without it.
const heartbeat = auth.heartbeatServiceProvider?.getImmediate({ optional: true });
if (heartbeat?.getHeartbeatsHeader) {
  const read = heartbeat.getHeartbeatsHeader.bind(heartbeat);
  heartbeat.getHeartbeatsHeader = () => Promise.race([read(), new Promise((done) => setTimeout(done, 1000, ""))]);
}

// For testing only: on localhost, opening a page once with ?emulator=1 uses a private
// copy of Firebase on this computer, so tests never touch the real data. ?emulator=0 turns it off.
if (["localhost", "127.0.0.1"].includes(location.hostname)) {
  const choice = new URLSearchParams(location.search).get("emulator");
  if (choice) sessionStorage.setItem("emulator", choice);
  if (sessionStorage.getItem("emulator") === "1") {
    authSdk.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    storeSdk.connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
}
