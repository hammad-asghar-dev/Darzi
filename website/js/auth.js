// Accounts: sign up, log in, log out and page access.
import { auth, authSdk } from "./firebase.js";
import { getUserProfile, createCustomerProfile } from "./db.js";

// Plain-language messages. HCI: help users recognise and fix errors.
const MESSAGES = {
  "auth/email-already-in-use": "This email already has an account. Try logging in.",
  "auth/invalid-credential": "The email or password is not correct. Please check both and try again.",
  "auth/wrong-password": "The email or password is not correct. Please check both and try again.",
  "auth/user-not-found": "The email or password is not correct. Please check both and try again.",
  "auth/invalid-email": "This email does not look right. Example: name@gmail.com",
  "auth/weak-password": "This password is too easy to guess. Use at least 8 characters.",
  "auth/password-does-not-meet-requirements": "This password is too easy to guess. Use at least 8 characters.",
  "auth/too-many-requests": "Too many tries. Please wait a few minutes and try again.",
  "auth/user-disabled": "This account has been turned off.",
  "auth/network-request-failed": "No internet connection. Check your connection and try again.",
  "unavailable": "No internet connection. Check your connection and try again."
};
export function friendlyError(error) {
  return MESSAGES[error?.code] || "Something went wrong. Please try again.";
}

export async function signUpCustomer(name, email, password) {
  return createCustomerProfile(await makeLogin(name, email, password), name);
}
// For shop registration: only makes the login. The shop itself is saved by registerShop() in db.js.
export async function makeLogin(name, email, password) {
  const { user } = await authSdk.createUserWithEmailAndPassword(auth, email, password);
  await authSdk.updateProfile(user, { displayName: name }).catch(() => {});   // the name is also saved in the database
  return user;
}
export async function logIn(email, password) {
  const { user } = await authSdk.signInWithEmailAndPassword(auth, email, password);
  return { user, profile: await getUserProfile(user.uid) };
}
export function logOut() { return authSdk.signOut(auth); }
export function sendReset(email) { return authSdk.sendPasswordResetEmail(auth, email); }

// Waits until Firebase knows if someone is logged in. Returns { user, profile }; both are null when logged out.
export async function currentSession() {
  await auth.authStateReady();
  const user = auth.currentUser;
  return { user, profile: user ? await getUserProfile(user.uid) : null };
}

export function homeFor(profile) {
  return ["shop_owner", "super_admin"].includes(profile.role) ? "dashboard.html" : "home.html";
}

// Only allows a page of this website, so a bad link cannot send people to another site after login
export function safeNext(value) {
  return /^[a-z0-9-]+\.html(\?[\w=&%.+-]*)?$/i.test(value || "") ? value : null;
}

// For pages that need an account. Sends logged-out people to login and brings them back after.
// Returns { user, profile, allowed }.
export async function requireRole(...roles) {
  const session = await currentSession();
  if (!session.profile) {
    const page = (location.pathname.split("/").pop() || "index.html") + location.search;
    location.replace("login.html?next=" + encodeURIComponent(page));
    return new Promise(() => {});            // stop here while the page changes
  }
  return { ...session, allowed: roles.includes(session.profile.role) };
}
