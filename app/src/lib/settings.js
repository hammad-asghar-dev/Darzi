// Settings kept on this phone: text size, order messages, and whether the first slides were seen
import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "darzi-settings";
const START = { largeText: false, orderMessages: true, seenSlides: false };
const SettingsContext = createContext({ ...START, scale: 1 });
export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((text) => setSettings({ ...START, ...JSON.parse(text) })).catch(() => setSettings(START));
  }, []);
  const change = (changes) => {
    const next = { ...settings, ...changes };
    setSettings(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };
  if (!settings) return null;           // a few milliseconds; the splash picture is still on the screen
  return <SettingsContext.Provider value={{ ...settings, scale: settings.largeText ? 1.2 : 1, change }}>{children}</SettingsContext.Provider>;
}
