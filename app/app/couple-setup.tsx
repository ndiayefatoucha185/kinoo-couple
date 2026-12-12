import { useEffect, useState } from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { useSession } from '../src/session';
import { colors, fonts } from '../src/theme';
import { Body, Button, Card, ErrorText, Eyebrow, Field, Title } from '../src/ui';

export default function CoupleSetup() {
  const { profile, refresh, signOut } = useSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Une fois le code créé, on attend que le partenaire le saisisse.
  const waiting = !!profile?.couple && !profile?.partner;
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(async () => {
      const p = await refresh();
      if (p?.partner) router.replace('/');
    }, 4000);
    return () => clearInterval(id);
  }, [waiting, refresh]);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      const p = await refresh();
      if (p?.partner) router.replace('/');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.cream }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Eyebrow>Bonjour {profile?.user.name}</Eyebrow>
        <Title size={32}>Réunissez votre couple</Title>

        {waiting ? (
          <Card style={{ gap: 10, alignItems: 'center' }}>
            <Body>Donnez ce code à votre partenaire</Body>
            <Text style={{ fontFamily: fonts.title, fontSize: 44, letterSpacing: 6, color: colors.rose }}>{profile?.couple?.code}</Text>
            <Body>En attente de votre partenaire…</Body>
            <Button variant="dark" label="Partager le code" onPress={() => Share.share({ message: `Rejoins-moi sur Kinoo Couple avec le code ${profile?.couple?.code}` })} />
          </Card>
        ) : (
          <>
            <Card style={{ gap: 10 }}>
              <Title size={20}>Je commence</Title>
              <Body>Créez votre espace et recevez un code à envoyer à votre partenaire.</Body>
              <Button label="Créer notre espace" onPress={() => run(() => api.createCouple())} loading={busy} />
            </Card>
            <Card style={{ gap: 12 }}>
              <Title size={20}>J'ai un code</Title>
              <Field label="Code à 6 caractères" value={code} onChangeText={(t) => setCode(t.toUpperCase())} autoCapitalize="characters" maxLength={6} />
              <Button variant="dark" label="Rejoindre mon partenaire" onPress={() => run(() => api.joinCouple(code))} loading={busy} disabled={code.length !== 6} />
            </Card>
          </>
        )}
        <ErrorText>{error}</ErrorText>
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <Text onPress={async () => { await signOut(); router.replace('/login'); }} style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>Se déconnecter</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
