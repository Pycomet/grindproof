import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { color, font, radius, space, text } from "~/theme/tokens";

export function TextField({
  label,
  ...inputProps
}: { label: string } & TextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.zinc[500]}
        {...inputProps}
        onFocus={(e) => {
          setFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          inputProps.onBlur?.(e);
        }}
        style={[styles.input, focused && styles.inputFocused]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[1] },
  label: {
    fontSize: text.sm,
    fontFamily: font.medium,
    color: color.zinc[300],
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: color.inputBorder,
    borderRadius: radius.input,
    backgroundColor: color.surface,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    fontSize: text.md, fontFamily: font.regular,
    color: color.fg,
  },
  // Focus is instant — the design system gives focus rings no transition.
  inputFocused: { borderColor: color.fg },
});
