import { Pressable, Text, View } from 'react-native';
import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSession } from '../../src/session';
import { colors, fonts, gradient } from '../../src/theme';

const TABS: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  index: { label: 'Accueil', icon: 'home-outline' },
  moments: { label: 'Moments', icon: 'chatbubble-outline' },
  cinema: { label: 'Cinéma', icon: 'play' },
  projets: { label: 'Projets', icon: 'trending-up-outline' },
  profil: { label: 'Profil', icon: 'person-outline' },
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, paddingBottom: insets.bottom, height: 68 + insets.bottom }}>
      {state.routes.map((route, i) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = state.index === i;
        const go = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
        };
        if (route.name === 'cinema') {
          return (
            <Pressable key={route.key} onPress={go} accessibilityLabel="Cinéma" style={{ marginTop: -30 }}>
              <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.cream, shadowColor: colors.coral, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
                <Ionicons name="play" size={26} color="#fff" />
              </LinearGradient>
            </Pressable>
          );
        }
        const tint = focused ? colors.rose : colors.faint;
        return (
          <Pressable key={route.key} onPress={go} style={{ width: 64, alignItems: 'center', gap: 3 }}>
            <Ionicons name={meta.icon} size={24} color={tint} />
            <Text style={{ fontFamily: focused ? fonts.bodyBold : fonts.body, fontSize: 11, color: tint }}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { loading, profile } = useSession();
  if (loading) return null;
  if (!profile) return <Redirect href="/login" />;
  if (!profile.partner) return <Redirect href="/couple-setup" />;
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="moments" />
      <Tabs.Screen name="cinema" />
      <Tabs.Screen name="projets" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}
