import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, type Home } from '../../src/api';
import { colors, fonts, gradient } from '../../src/theme';
import { Body, Card, Eyebrow, Title } from '../../src/ui';

const MOODS = ['Heureux', 'Détendu', 'Fatigué', 'Stressé', 'Amoureux'];

export default function Accueil() {
  const [home, setHome] = useState<Home | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setHome(await api.home());
      setError(null);
    } catch (e: any) {
      setError(e.message);
    }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function think() {
    setSent(true);
    try { await api.sendThought(); await load(); } catch (e: any) { setError(e.message); }
    setTimeout(() => setSent(false), 2500);
  }
  async function pickMood(m: string) {
    try { await api.setMood(m); await load(); } catch (e: any) { setError(e.message); }
  }

  const partner = home?.partner;
  const myMood = home ? home.moods[home.user.id] : undefined;
  const partnerMood = home && partner ? home.moods[partner.id] : undefined;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.cream }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flexDirection: 'row' }}>
            <LinearGradient colors={gradient} style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.cream }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: '#fff' }}>{home?.user.name[0]}</Text>
            </LinearGradient>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.aubergine, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.cream, marginLeft: -10 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: '#fff' }}>{partner?.name[0]}</Text>
            </View>
          </View>
          <Title size={22}>Notre bulle</Title>
        </View>

        {error ? <Body color="#C62E4F">{error}</Body> : null}
        <Body>{partner ? `${partner.name} est dans votre bulle.` : ' '}</Body>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ backgroundColor: colors.blush, borderRadius: 12, paddingVertical: 6, paddingHorizontal: 12 }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.rose }}>Flamme du couple · {home?.flame ?? 0} jour{(home?.flame ?? 0) > 1 ? 's' : ''}</Text>
          </View>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.muted }}>{partnerMood ? `${partner?.name} : ${partnerMood}` : ''}</Text>
        </View>

        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 6 }}>
          <Pressable onPress={think} accessibilityLabel="Envoyer un je pense à toi">
            <View style={{ width: 132, height: 132, borderRadius: 66, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' }}>
              <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="heart" size={46} color="#fff" />
              </LinearGradient>
            </View>
          </Pressable>
          <Title size={18}>{sent ? 'Envoyé !' : 'Je pense à toi'}</Title>
          <Body size={12}>{home?.lastThought ? (home.lastThought.fromMe ? 'Votre dernière pensée est partie.' : `${partner?.name} a pensé à vous.`) : 'Touchez le cœur pour lui envoyer une pensée.'}</Body>
        </View>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Card style={{ flex: 1, gap: 4 }}>
            <Eyebrow color={colors.muted}>Ensemble</Eyebrow>
            <Text style={{ fontFamily: fonts.title, fontSize: 30, color: colors.aubergine }}>{home?.daysTogether ?? 0} j</Text>
            <Body size={12}>depuis le {home ? new Date(home.couple!.startedOn).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</Body>
          </Card>
          <Card style={{ flex: 1, gap: 4 }}>
            <Eyebrow color={colors.muted}>Mon humeur</Eyebrow>
            <Text style={{ fontFamily: fonts.title, fontSize: 24, color: colors.rose }}>{myMood ?? '—'}</Text>
            <Body size={12}>Choisissez ci-dessous</Body>
          </Card>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {MOODS.map((m) => (
            <Pressable key={m} onPress={() => pickMood(m)} style={{ backgroundColor: myMood === m ? colors.aubergine : colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: myMood === m ? '#fff' : colors.aubergine }}>{m}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Card style={{ gap: 6 }}>
          <Eyebrow color={colors.muted}>Question du jour</Eyebrow>
          <Text style={{ fontFamily: fonts.titleMedium, fontSize: 17, lineHeight: 22, color: colors.aubergine }}>Quel est le premier souvenir de nous deux qui te fait sourire ?</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
