import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, getToken, setToken, type Profile } from './api';

type Session = {
  loading: boolean;
  profile: Profile | null;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<Profile | null>;
};

const Ctx = createContext<Session>(null as unknown as Session);
export const useSession = () => useContext(Ctx);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  const refresh = useCallback(async () => {
    if (!(await getToken())) {
      setProfile(null);
      return null;
    }
    try {
      const p = await api.me();
      setProfile(p);
      return p;
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 404) await setToken(null);
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const signIn = useCallback(async (token: string) => {
    await setToken(token);
    await refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await setToken(null);
    setProfile(null);
  }, []);

  return <Ctx.Provider value={{ loading, profile, signIn, signOut, refresh }}>{children}</Ctx.Provider>;
}
