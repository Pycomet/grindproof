import { Redirect, Stack } from "expo-router";
import { useAuth } from "~/contexts/AuthContext";
import { color } from "~/theme/tokens";

export default function AuthLayout() {
  const { session, isLoading } = useAuth();

  // Already signed in — never show the login form again.
  if (!isLoading && session) return <Redirect href="/tasks" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.bg },
      }}
    />
  );
}
