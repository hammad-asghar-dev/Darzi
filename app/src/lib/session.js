// Who is logged in. Every screen can ask with useSession().
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, sendPasswordResetEmail, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { getUserProfile, createCustomerProfile, registerShop } from "./db";

// Plain messages, the same as on the website. HCI: help users recognise and fix errors.
const WRONG = "The email or password is not correct. Please check both and try again.";
const OFFLINE = "No internet connection. Check your connection and try again.";
const MESSAGES = {
  "auth/email-already-in-use": "This email already has an account. Try logging in.",
  "auth/invalid-credential": WRONG, "auth/wrong-password": WRONG, "auth/user-not-found": WRONG,
  "auth/invalid-email": "This email does not look right. Example: name@gmail.com",
  "auth/weak-password": "This password is too easy to guess. Use at least 8 characters.",
  "auth/password-does-not-meet-requirements": "This password is too easy to guess. Use at least 8 characters.",
  "auth/too-many-requests": "Too many tries. Please wait a few minutes and try again.",
  "auth/user-disabled": "This account has been turned off.",
  "auth/network-request-failed": OFFLINE, "unavailable": OFFLINE,
  "shop-not-saved": "Your login is ready, but the shop was not saved. Check your internet and press Open my shop again.",
  "admin-account": "This is the admin account. Please use it on the Darzi website."
};
export const friendlyError = (error) => MESSAGES[error?.code] || "Something went wrong. Please try again.";
// The app has a customer side and a tailor side. The admin uses the website.
const inApp = (profile) => ["customer", "shop_owner"].includes(profile?.role);
const problem = (code) => Object.assign(new Error(code), { code });

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  // state: "loading", "error" (no internet at the start) or "ready"
  const [session, setSession] = useState({ state: "loading", profile: null });
  const busy = useRef(false);         // true while logging in or signing up, which set the session themselves

  async function open(user) {
    try {
      const profile = user && await getUserProfile(user.uid);
      if (user && !inApp(profile)) await signOut(auth);
      setSession({ state: "ready", profile: inApp(profile) ? profile : null });
    } catch { setSession({ state: "error", profile: null }); }
  }
  useEffect(() => onAuthStateChanged(auth, (user) => { if (!busy.current) open(user); }), []);

  async function run(action) {
    busy.current = true;
    try { setSession({ state: "ready", profile: await action() }); }
    finally { busy.current = false; }
  }
  const value = {
    ...session,
    retry: () => { setSession({ state: "loading", profile: null }); open(auth.currentUser); },
    logIn: (email, password) => run(async () => {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      try {
        // No details saved means the internet stopped during sign up, so finish it now
        const profile = await getUserProfile(user.uid) || await createCustomerProfile(user, user.displayName || email.split("@")[0]);
        if (!inApp(profile)) throw problem("admin-account");
        return profile;
      } catch (error) { await signOut(auth); throw error; }
    }),
    signUp: (name, email, password) => run(async () => {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name }).catch(() => {});
      return createCustomerProfile(user, name);
    }),
    // The login is made once. If only the shop could not be saved, pressing the button again uses the same login.
    openShop: (name, email, password, shop, plan) => run(async () => {
      let user = auth.currentUser;
      if (user?.email !== email.toLowerCase()) {
        ({ user } = await createUserWithEmailAndPassword(auth, email, password));
        await updateProfile(user, { displayName: name }).catch(() => {});
      }
      try { return await registerShop(user, name, shop, plan); }
      catch (error) { console.warn(error); throw problem("shop-not-saved"); }
    }),
    sendReset: async (email) => {
      try { await sendPasswordResetEmail(auth, email); }
      catch (error) { if (error.code !== "auth/user-not-found") throw error; }      // do not tell strangers who has an account
    },
    logOut: () => signOut(auth)
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
