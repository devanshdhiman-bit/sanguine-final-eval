import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as authService from '../features/auth/authService';

// Demo authentication state shared by the header, protected routes and forms.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession()); // lazy initial state

  const login = useCallback((credentials) => {
    const signedIn = authService.login(credentials);
    setUser(signedIn);
    return signedIn;
  }, []);

  const signup = useCallback((details) => {
    const created = authService.signup(details);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(() => {
    authService.clearSession();
    setUser(null);
  }, []);

  const linkDonor = useCallback(
    (donorId) => {
      if (!user) return;
      authService.linkDonorToUser(user.email, donorId);
      setUser({ ...user, donorId });
    },
    [user]
  );

  const value = useMemo(() => ({ user, isAuthenticated: !!user, login, signup, logout, linkDonor }), [user, login, signup, logout, linkDonor]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
