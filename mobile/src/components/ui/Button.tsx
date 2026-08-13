import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { color, font, radius, space, text } from "~/theme/tokens";

type Variant = "brand" | "primary" | "secondary";

/**
 * `brand` (amber) is for marketing and auth CTAs only — the design system
 * rations it. Inside the app, the primary action is inverted zinc, which is
 * what `primary` gives you.
 */
export function Button({
  label,
  loadingLabel,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  pill = false,
}: {
  label: string;
  loadingLabel?: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  pill?: boolean;
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { borderRadius: pill ? radius.pill : radius.input },
        variant === "brand" && styles.brand,
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "secondary" ? color.fg : color.bg}
          size="small"
        />
      ) : (
        <Text
          style={[
            styles.label,
            variant === "secondary" ? styles.labelOnDark : styles.labelOnLight,
          ]}
        >
          {loading ? (loadingLabel ?? label) : label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[5],
    paddingVertical: space[3],
  },
  brand: { backgroundColor: color.brand },
  primary: { backgroundColor: color.fg },
  secondary: {
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.borderStrong,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  label: { fontSize: text.md, fontFamily: font.semibold },
  labelOnLight: { color: color.zinc[900] },
  labelOnDark: { color: color.fg },
});
