import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradient } from './theme';

export function Title({ children, size = 28 }: { children: ReactNode; size?: number }) {
  return <Text style={{ fontFamily: fonts.title, fontSize: size, color: colors.aubergine, lineHeight: size * 1.12 }}>{children}</Text>;
}
export function Eyebrow({ children, color = colors.rose }: { children: ReactNode; color?: string }) {
  return <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 0.7, textTransform: 'uppercase', color }}>{children}</Text>;
}
export function Body({ children, color = colors.muted, size = 13 }: { children: ReactNode; color?: string; size?: number }) {
  return <Text style={{ fontFamily: fonts.body, fontSize: size, color, lineHeight: size * 1.45 }}>{children}</Text>;
}
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Button({ label, onPress, loading, variant = 'gradient', disabled }: { label: string; onPress: () => void; loading?: boolean; variant?: 'gradient' | 'dark' | 'light'; disabled?: boolean }) {
  const inner = loading ? (
    <ActivityIndicator color={variant === 'light' ? colors.aubergine : colors.white} />
  ) : (
    <Text style={[s.btnText, variant === 'light' && { color: colors.aubergine }]}>{label}</Text>
  );
  return (
    <Pressable onPress={onPress} disabled={loading || disabled} style={({ pressed }) => [{ opacity: pressed || disabled ? 0.7 : 1 }]}>
      {variant === 'gradient' ? (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.btn}>{inner}</LinearGradient>
      ) : (
        <View style={[s.btn, { backgroundColor: variant === 'dark' ? colors.aubergine : colors.white, borderWidth: variant === 'light' ? 1 : 0, borderColor: colors.border }]}>{inner}</View>
      )}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.muted }}>{label}</Text>
      <TextInput placeholderTextColor={colors.faint} {...rest} style={s.input} />
    </View>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  return children ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: '#C62E4F' }}>{children}</Text> : null;
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 20, padding: 16 },
  btn: { height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.white },
  input: { height: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: fonts.body, fontSize: 15, color: colors.aubergine },
});
