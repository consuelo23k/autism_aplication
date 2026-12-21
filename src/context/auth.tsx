import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const PROFILE_KEY = 'parent_profile';

/** childName pode faltar em cadastros feitos antes desse campo existir. */
type Profile = { name: string; childName?: string; pin: string };

type AuthContextValue = {
  /** false enquanto lê o cadastro salvo no aparelho. */
  loaded: boolean;
  profile: Profile | null;
  loggedIn: boolean;
  register: (name: string, childName: string, pin: string) => Promise<void>;
  login: (pin: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Cadastro da mãe (nome, nome da criança e senha de 4 dígitos), guardado só neste aparelho. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(PROFILE_KEY)
      .then((raw) => setProfile(raw ? (JSON.parse(raw) as Profile) : null))
      .catch(() => setProfile(null))
      .finally(() => setLoaded(true));
  }, []);

  const register = useCallback(async (name: string, childName: string, pin: string) => {
    const next = { name, childName, pin };
    await SecureStore.setItemAsync(PROFILE_KEY, JSON.stringify(next));
    setProfile(next);
    setLoggedIn(true);
  }, []);

  const login = useCallback(
    (pin: string) => {
      const ok = profile?.pin === pin;
      if (ok) setLoggedIn(true);
      return ok;
    },
    [profile],
  );

  const logout = useCallback(() => setLoggedIn(false), []);

  const value = useMemo(
    () => ({ loaded, profile, loggedIn, register, login, logout }),
    [loaded, profile, loggedIn, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}
