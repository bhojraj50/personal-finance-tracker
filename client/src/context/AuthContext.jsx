import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, getToken, setToken } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(getToken() ? 'loading' : 'ready');

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  // After a refresh, turn the stored token back into a user.
  const restore = useCallback(async () => {
    if (!getToken()) return;
    setStatus('loading');
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setStatus('ready');
    } catch (error) {
      setStatus(error.response?.status === 401 ? 'ready' : 'offline');
    }
  }, []);

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    const expired = () => {
      logout();
      toast.error('Please log in again.', { id: 'session' });
    };
    window.addEventListener('session-expired', expired);
    return () => window.removeEventListener('session-expired', expired);
  }, [logout]);

  // action is "login" or "register"
  const authenticate = async (action, values) => {
    const { data } = await api.post(`/auth/${action}`, values);
    setToken(data.token);
    setUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ user, status, retry: restore, authenticate, logout }}>{children}</AuthContext.Provider>
  );
}
