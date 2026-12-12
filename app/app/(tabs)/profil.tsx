import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '../../src/session';
import { colors, fonts } from '../../src/theme';
import { Body, Button, Card, Eyebrow, Title } from '../../src/ui';

export default function Profil() {
  const { profile, signOut } = useSession();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.cream }}>
      <View style={{ padding: 20, gap: 14 }}>
        <Eyebrow>Votre couple</Eyebrow>
        <Title>{profile?.user.name} & {profile?.partner?.name}</Title>
        <Card style={{ gap: 4 }}>
          <Eyebrow color={colors.muted}>Code couple</Eyebrow>
          <Text style={{ fontFamily: fonts.title, fontSize: 30, letterSpacing: 4, color: colors.rose }}>{profile?.couple?.code}</Text>
          <Body size={12}>{profile?.user.email}</Body>
        </Card>
        <Button variant="light" label="Se déconnecter" onPress={async () => { await signOut(); router.replace('/login'); }} />
      </View>
    </SafeAreaView>
  );
}
