import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/api';
import { useSession } from '../../src/session';
import { colors } from '../../src/theme';
import { Body, Button, ErrorText, Eyebrow, Field, Title } from '../../src/ui';

export default function Register() {
  const { signIn } = useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const { token } = await api.register({ name, email, password });
      await signIn(token);
      router.replace('/');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.cream }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24, gap: 16, flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
          <Eyebrow>Bienvenue</Eyebrow>
          <Title size={34}>Créez votre compte</Title>
          <Body>Ensuite, vous inviterez votre partenaire avec un code.</Body>
          <Field label="Prénom" value={name} onChangeText={setName} autoComplete="given-name" />
          <Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          <Field label="Mot de passe (8 caractères minimum)" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
          <ErrorText>{error}</ErrorText>
          <Button label="Créer mon compte" onPress={submit} loading={busy} />
          <View style={{ alignItems: 'center' }}>
            <Link href="/login"><Body color={colors.rose}>J'ai déjà un compte</Body></Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
