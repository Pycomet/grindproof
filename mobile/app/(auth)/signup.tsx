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
import { Button } from "~/components/ui/Button";
import { TextField } from "~/components/ui/TextField";
import { ErrorBanner } from "~/components/ui/ErrorBanner";
import { color, font, space, text } from "~/theme/tokens";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSignup() {
    setLoading(true);
    setError("");

    const { error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    setLoading(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // Email confirmation is enabled on the project, so signUp returns no
    // session — the web signup page behaves the same way. Do not navigate.
    setSent(true);
  }

  if (sent) {
    return (
      <View style={styles.centered}>
        <Text style={styles.heading}>Check your email</Text>
        <Text style={styles.body}>
          We sent you a confirmation link. Click it to activate your account,
          then come back and sign in.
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
        <View style={styles.header}>
          <Text style={styles.wordmark}>GrindProof</Text>
          <Text style={styles.subtitle}>
            Say what you&apos;ll do. Prove you did it.
          </Text>
        </View>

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
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
            placeholder="At least 6 characters"
          />

          {error ? <ErrorBanner message={error} /> : null}

          <Button
            label="Create account"
            loadingLabel="Creating..."
            variant="brand"
            pill
            loading={loading}
            disabled={!email || !password}
            onPress={handleSignup}
          />
        </View>

        <Text style={styles.footer}>
          Already have an account?{" "}
          <Link href="/login" style={styles.footerLink}>
            Sign in
          </Link>
        </Text>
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
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: color.bg,
    paddingHorizontal: space[6],
    gap: space[3],
  },
  header: { alignItems: "center", marginBottom: space[8] },
  wordmark: {
    fontSize: text.xxl,
    fontFamily: font.bold,
    color: color.fg,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: space[4],
    fontSize: text.sm, fontFamily: font.regular,
    color: color.zinc[300],
    textAlign: "center",
  },
  heading: { fontSize: text.xl, fontFamily: font.semibold, color: color.fg },
  body: { fontSize: text.base, fontFamily: font.regular, color: color.fg3, lineHeight: 24 },
  form: { gap: space[4] },
  link: { marginTop: space[2], fontSize: text.sm, fontFamily: font.regular, color: color.brand },
  footer: {
    marginTop: space[6],
    textAlign: "center",
    fontSize: text.sm, fontFamily: font.regular,
    color: color.fg3,
  },
  footerLink: { color: color.brand, fontFamily: font.medium },
});
