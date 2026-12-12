import { Redirect } from 'expo-router';
import { useSession } from '../src/session';

export default function Entry() {
  const { loading, profile } = useSession();
  if (loading) return null;
  if (!profile) return <Redirect href="/login" />;
  if (!profile.couple || !profile.partner) return <Redirect href="/couple-setup" />;
  return <Redirect href="/(tabs)" />;
}
