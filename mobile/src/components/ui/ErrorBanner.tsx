import { StyleSheet, Text } from "react-native";
import { font, radius, space, text } from "~/theme/tokens";

/** Inline form error. Mirrors the web's role="alert" red banner. */
export function ErrorBanner({ message }: { message: string }) {
  return (
    <Text accessibilityRole="alert" style={styles.banner}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "rgba(69, 10, 10, 0.35)",
    color: "#f87171",
    borderRadius: radius.card,
    padding: space[3],
    fontSize: text.sm, fontFamily: font.regular,
  },
});
