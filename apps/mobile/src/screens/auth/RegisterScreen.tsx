// Auth screen: lets a new user create an account with name + email + password.
// On success, useAuthStore.register() logs the user in and updates global
// auth state, same as LoginScreen, so the root navigator moves into the app.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { PandaMascot } from '../../components/PandaMascot';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TextField } from '../../components/TextField';
import { useAuthStore } from '../../store/authStore';
import { ApiError } from '../../api/client';
import { colors, spacing, typography } from '../../theme/tokens';

// Renders the sign-up form (name/email/password) and submits it to the auth
// store. `navigation.navigate('Login')` below sends existing users back.
export function RegisterScreen({ navigation }: any) {
  const register = useAuthStore((s) => s.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Submits trimmed name/email + password to the auth store. Same
  // ApiError-vs-generic-message fallback pattern as LoginScreen.
  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await register(email.trim(), password, name.trim());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.header}>
          <PandaMascot pose="celebration" size={72} />
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Let's set up your prep space</Text>
        </View>

        <View style={styles.form}>
          <TextField label="Name" value={name} onChangeText={setName} placeholder="Your full name" />
          <TextField
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
          />
          <TextField
            label="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {/* Register button stays disabled until all fields are filled and
              the password meets the 8-character minimum (matches the
              placeholder hint above and the backend's password policy). */}
          <Button
            label="Register"
            onPress={onSubmit}
            loading={loading}
            disabled={!email || !password || !name || password.length < 8}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Button label="Log in" variant="ghost" onPress={() => navigation.navigate('Login')} />
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'center' },
  header: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
  form: { gap: spacing.md },
  error: { ...typography.caption, color: colors.danger },
  footer: { alignItems: 'center', marginTop: spacing.lg, gap: spacing.xs },
  footerText: { ...typography.caption, color: colors.textSecondary },
});
