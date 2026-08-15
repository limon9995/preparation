// Auth screen: lets an existing user sign in with email + password.
// On success, useAuthStore.login() updates global auth state, which the root
// navigator listens to in order to switch from the auth stack into the app.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { PandaMascot } from '../../components/PandaMascot';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TextField } from '../../components/TextField';
import { useAuthStore } from '../../store/authStore';
import { ApiError } from '../../api/client';
import { colors, spacing, typography } from '../../theme/tokens';

// Renders the login form (email/password) and handles submitting credentials
// to the auth store. Navigation is untyped (`any`) since this predates the
// screen param typing; `navigation.navigate('Register')` below hops to sign-up.
export function LoginScreen({ navigation }: any) {
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Submits the trimmed email + password to the auth store. Surfaces the
  // API's own error message when available (ApiError), otherwise falls back
  // to a generic message so raw network/parse errors aren't shown to users.
  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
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
          <PandaMascot pose="welcome" size={72} />
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Log in to continue your prep</Text>
        </View>

        <View style={styles.form}>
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
            placeholder="••••••••"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Log in" onPress={onSubmit} loading={loading} disabled={!email || !password} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account?</Text>
          <Button label="Create one" variant="ghost" onPress={() => navigation.navigate('Register')} />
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
