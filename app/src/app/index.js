// The first screen decides where to go: first time -> slides, logged out -> login, logged in -> home (customer or tailor).
import { useEffect } from "react";
import { router } from "expo-router";
import { Splash } from "../components/Splash";
import { useSession } from "../lib/session";
import { useSettings } from "../lib/settings";

export default function Start() {
  const { profile } = useSession();
  const { seenSlides } = useSettings();
  // Home and Login are locked and unlocked in _layout.js when the login changes. That takes a moment,
  // and opening a locked screen does nothing, so we wait for the next tick.
  const next = profile?.role === "shop_owner" ? "/shop/home" : profile ? "/home" : seenSlides ? "/login" : "/onboarding";
  useEffect(() => {
    const timer = setTimeout(() => router.replace(next), 0);
    return () => clearTimeout(timer);
  }, [next]);
  return <Splash />;
}
