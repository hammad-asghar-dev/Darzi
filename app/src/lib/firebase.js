// Connects the app to the same Firebase project as the website.
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import * as authSdk from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { firebaseConfig } from "./firebase-config";

const app = initializeApp(firebaseConfig);
// On a phone the login is kept in AsyncStorage, so people stay logged in after closing the app.
// In a browser Firebase does this by itself.
export const auth = Platform.OS === "web" ? authSdk.getAuth(app)
  : authSdk.initializeAuth(app, { persistence: authSdk.getReactNativePersistence(AsyncStorage) });
export const db = getFirestore(app);

// For testing only: EXPO_PUBLIC_EMULATOR=1 uses a private copy of Firebase on this computer
if (process.env.EXPO_PUBLIC_EMULATOR === "1") {
  authSdk.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
