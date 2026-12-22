import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, isDemoMode, setDemoMode } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoModeState] = useState(() => isDemoMode());
  const [backendOffline, setBackendOffline] = useState(false);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authApi.me();
      setUser(data.user || null);
      setBackendOffline(false);
    } catch (err) {
      setUser(null);
      if (err.isBackendUnavailable) {
        setBackendOffline(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    setBackendOffline(false);
    return data;
  };

  const loginWithDemo = async () => {
    const data = await authApi.loginDemoQuick();
    setDemoModeState(true);
    setBackendOffline(false);
    setUser(data.user);
    return data;
  };

  const exitDemoMode = async () => {
    await authApi.logout();
    setDemoMode(false);
    setDemoModeState(false);
    setUser(null);
    await refreshUser();
  };

  const register = async (payload) => {
    return authApi.register(payload);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network error on logout and clear client session state
    }
    setUser(null);
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        demoMode,
        backendOffline,
        login,
        loginWithDemo,
        exitDemoMode,
        register,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
