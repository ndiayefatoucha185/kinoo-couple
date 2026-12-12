import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/theme';
import { Body, Eyebrow, Title } from '../../src/ui';

export default function Screen() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.cream }}>
      <View style={{ padding: 20, gap: 8 }}>
        <Eyebrow>Vos échanges</Eyebrow>
        <Title>Moments</Title>
        <Body>Messages, notes vocales et photos : prochaine étape.</Body>
      </View>
    </SafeAreaView>
  );
}
