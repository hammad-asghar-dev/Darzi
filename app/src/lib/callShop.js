// Opens the phone's dialler with the shop's number. If the phone cannot call, the number is shown.
import { Linking } from "react-native";
import { toast } from "../components/Messages";
import { callLink } from "./format";

export const callShop = (phone) => Linking.openURL(callLink(phone)).catch(() => toast(`Call this number: ${phone}`));
