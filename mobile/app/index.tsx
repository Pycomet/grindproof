import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "~/contexts/AuthContext";
import { color } from "~/theme/tokens";

/** Entry gate: hold until the stored session resolves, then route once. */
export default function Index() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={color.fg3} />
      </View>
    );
  }

  return <Redirect href={session ? "/tasks" : "/login"} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.bg,
  },
});
