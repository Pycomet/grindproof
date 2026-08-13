import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Link } from "expo-router";
import { supabase } from "~/lib/supabase";
import { env } from "~/lib/env";
import { Button } from "~/components/ui/Button";
import { TextField } from "~/components/ui/TextField";
import { ErrorBanner } from "~/components/ui/ErrorBanner";
import { color, font, space, text } from "~/theme/tokens";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleReset() {
    setLoading(true);
    setError("");

    // Reset completes on the web, not in the app. That keeps a deep-linked
    // password-reset flow (and its Supabase redirect allowlist entries) out of
    // v1 — the user resets in a browser and comes back to sign in.
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${env.API_BASE_URL}/auth/reset-password` }
    );

    setLoading(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <View style={styles.centered}>
        <Text style={styles.heading}>Check your email</Text>
        <Text style={styles.body}>
          If that address has an account, a reset link is on its way. Open it in
          a browser, set a new password, then come back and sign in.
        </Text>
        <Link href="/login" style={styles.link}>
          Back to sign in
        </Link>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Reset your password</Text>
        <Text style={styles.body}>
          Enter the email you signed up with.
        </Text>

        <View style={styles.form}>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            placeholder="you@example.com"
          />

          {error ? <ErrorBanner message={error} /> : null}

          <Button
            label="Send reset link"
            loadingLabel="Sending..."
            variant="brand"
            pill
            loading={loading}
            disabled={!email}
            onPress={handleReset}
          />
        </View>

        <Link href="/login" style={styles.link}>
          Back to sign in
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: color.bg },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: space[4],
    paddingVertical: space[10],
    gap: space[3],
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: color.bg,
    paddingHorizontal: space[6],
    gap: space[3],
  },
  heading: { fontSize: text.xl, fontFamily: font.semibold, color: color.fg },
  body: { fontSize: text.base, fontFamily: font.regular, color: color.fg3, lineHeight: 24 },
  form: { gap: space[4], marginTop: space[4] },
  link: {
    marginTop: space[4],
    textAlign: "center",
    fontSize: text.sm, fontFamily: font.regular,
    color: color.brand,
  },
});
