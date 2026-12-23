// 3. Log in and sign up, with the same checks and messages as the website
import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { SvgXml } from "react-native-svg";
import { Button, ErrorText, Field, LinkText, Segments, Txt } from "../components/Base";
import { LOGO } from "../components/drawings";
import { askUser } from "../components/Messages";
import { Screen } from "../components/Screen";
import { checkEmail, checkNewPassword } from "../lib/forms";
import { friendlyError, useSession } from "../lib/session";
import { colors } from "../theme";

export default function Login() {
  const { logIn, signUp, sendReset } = useSession();
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const signup = tab === "signup";
  const checks = {
    name: (v) => !signup || v.trim().length >= 2 ? "" : "Enter your full name.",
    email: checkEmail,
    password: (v) => signup ? checkNewPassword(v) : v ? "" : "Enter your password.",
    confirm: (v) => !signup ? "" : !v ? "Type your password again." : v === form.password ? "" : "The two passwords are not the same."
  };
  const field = (id) => ({
    value: form[id], error: errors[id], editable: !busy,
    onChangeText: (v) => { setForm({ ...form, [id]: v }); if (errors[id] || errors.all) setErrors({ ...errors, [id]: "", all: "" }); }
  });
  async function submit() {
    const found = Object.fromEntries(Object.keys(checks).map((id) => [id, checks[id](form[id])]));
    setErrors(found);
    if (busy || Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      if (signup) await signUp(form.name.trim(), form.email.trim(), form.password);
      else await logIn(form.email.trim(), form.password);
      // Logging in opens Home by itself, see _layout.js
    } catch (error) { setErrors({ all: friendlyError(error) }); setBusy(false); }
  }
  async function forgot() {
    const problem = checkEmail(form.email);
    if (problem) return setErrors({ email: problem });
    try {
      await sendReset(form.email.trim());
      await askUser({ title: "Check your email", text: "If this email has an account, we have sent a link to set a new password. Check your spam folder too.", yes: "OK", no: null });
    } catch (error) { setErrors({ all: friendlyError(error) }); }
  }
  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 16, marginBottom: 20 }}><SvgXml xml={LOGO} width={36} height={36} aria-hidden /><Txt kind="h2" accessibilityRole="text" color={colors.maroon}>Darzi</Txt></View>
      <Txt kind="h1" style={{ marginBottom: 16 }}>{signup ? "Make your account" : "Welcome back"}</Txt>
      <Segments items={[["login", "Log in"], ["signup", "Sign up"]]} value={tab} onChange={(t) => { setTab(t); setErrors({}); }} />
      {signup ? <Field label="Full name" autoComplete="name" maxLength={60} {...field("name")} /> : null}
      <Field label="Email" keyboardType="email-address" inputMode="email" autoCapitalize="none" autoCorrect={false} autoComplete="email" {...field("email")} />
      <Field label="Password" secret autoCapitalize="none" autoComplete={signup ? "new-password" : "current-password"} help={signup ? "Use at least 8 characters." : undefined} onSubmitEditing={signup ? undefined : submit} {...field("password")} />
      {signup ? <Field label="Password again" secret autoCapitalize="none" autoComplete="new-password" onSubmitEditing={submit} {...field("confirm")} />
        : <LinkText title="Forgot password?" onPress={forgot} style={{ marginTop: -12, marginBottom: 8, alignSelf: "flex-start" }} />}
      {errors.all ? <View style={{ marginBottom: 16 }}><ErrorText>{errors.all}</ErrorText></View> : null}
      <Button title={signup ? "Make my account" : "Log in"} busy={busy} busyText={signup ? "Making your account" : "Logging in"} onPress={submit} />
      <View style={{ marginTop: 28, paddingTop: 16, borderTopWidth: 1, borderColor: colors.line }}><Txt>{signup ? "This account is for ordering clothes." : "Tailors log in here too."} Do you have a tailor shop?</Txt>
        <LinkText title="Open your shop" onPress={() => { if (!busy) router.push("/shop-register"); }} style={{ alignSelf: "flex-start" }} /></View>
    </Screen>
  );
}
