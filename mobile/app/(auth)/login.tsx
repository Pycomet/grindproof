import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { supabase } from "~/lib/supabase";
import { Button } from "~/components/ui/Button";
import { TextField } from "~/components/ui/TextField";
import { ErrorBanner } from "~/components/ui/ErrorBanner";
import { color, font, space, text } from "~/theme/tokens";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setLoading(true);
    setError("");

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    if (!data.session) {
      setError("Login failed - no session created");
      setLoading(false);
      return;
    }

    // onAuthStateChange drives the redirect, but replace() here avoids a
    // frame of the login form while that propagates.
    router.replace("/tasks");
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
          <Text style={styles.subtitle}>Welcome back.</Text>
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
            textContentType="password"
            placeholder="••••••••"
          />

          {error ? <ErrorBanner message={error} /> : null}

          <Button
            label="Sign In"
            loadingLabel="Signing in..."
            variant="brand"
            pill
            loading={loading}
            disabled={!email || !password}
            onPress={handleLogin}
          />
        </View>

        <Link href="/forgot-password" style={styles.link}>
          Forgot password?
        </Link>

        <Text style={styles.footer}>
          Don&apos;t have an account?{" "}
          <Link href="/signup" style={styles.footerLink}>
            Sign up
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
  },
  form: { gap: space[4] },
  link: {
    marginTop: space[4],
    textAlign: "center",
    fontSize: text.sm, fontFamily: font.regular,
    color: color.brand,
  },
  footer: {
    marginTop: space[4],
    textAlign: "center",
    fontSize: text.sm, fontFamily: font.regular,
    color: color.fg3,
  },
  footerLink: { color: color.brand, fontFamily: font.medium },
});
