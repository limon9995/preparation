// Labeled text input used across forms (login/register, profile edit, etc.), with a
// built-in error message slot so screens don't hand-roll label/error layout each time.
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

// Wraps a React Native TextInput with a label above and an optional error message
// below; passes through all standard TextInput props (placeholder, onChangeText, etc.).
// Tracks its own focus state so the border picks up a brand-colored ring while typing —
// previously the input had no focus feedback at all.
export function TextField({ label, error, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[styles.input, focused && styles.inputFocused, error && styles.inputError, style]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { ...typography.captionStrong, color: colors.textSecondary },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    ...typography.body,
    color: colors.textPrimary,
  },
  inputFocused: { borderColor: colors.brandPrimary, borderWidth: 2, backgroundColor: colors.brandPrimaryLight },
  inputError: { borderColor: colors.danger },
  error: { ...typography.caption, color: colors.danger },
});
