import * as SecureStore from 'expo-secure-store';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
const TOKEN_KEY = 'kc_token';

export type Profile = {
  user: { id: string; name: string; email: string };
  couple: { code: string; startedOn: string } | null;
  partner: { id: string; name: string } | null;
};
export type Home = Profile & {
  daysTogether: number;
  lastThought: { fromMe: boolean; at: string } | null;
  moods: Record<string, string>;
  flame: number;
};

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}
export async function setToken(token: string | null) {
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = await getToken();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: init.method ?? 'GET',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError('Connexion impossible. Vérifiez votre réseau.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? 'Une erreur est survenue.', res.status);
  return data as T;
}

export const api = {
  register: (b: { name: string; email: string; password: string }) => request<{ token: string }>('/auth/register', { method: 'POST', body: b }),
  login: (b: { email: string; password: string }) => request<{ token: string }>('/auth/login', { method: 'POST', body: b }),
  me: () => request<Profile>('/me'),
  createCouple: (startedOn?: string) => request<Profile>('/couple/create', { method: 'POST', body: { startedOn } }),
  joinCouple: (code: string) => request<Profile>('/couple/join', { method: 'POST', body: { code } }),
  home: () => request<Home>('/home'),
  sendThought: () => request<{ ok: true }>('/thoughts', { method: 'POST' }),
  setMood: (mood: string) => request<{ ok: true }>('/mood', { method: 'PUT', body: { mood } }),
};
