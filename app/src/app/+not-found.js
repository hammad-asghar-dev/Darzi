// Shown for a wrong link
import { router } from "expo-router";
import { Screen, StateBox } from "../components/Screen";

export default function NotFound() {
  return <Screen title="Page not found"><StateBox text="This link does not open anything in Darzi." action="Open Darzi" onPress={() => router.replace("/")} /></Screen>;
}
