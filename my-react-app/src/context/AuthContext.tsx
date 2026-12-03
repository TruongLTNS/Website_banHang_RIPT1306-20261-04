// Trường-code (có thêm đoạn Mạnh-code, đánh dấu bên dưới)
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import api from '../services/api';
import type { AuthResponse, RegisterForm, User } from '../types/user';
// Mạnh-code
import type { Shop } from '../types/shop';

interface AuthContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (form: RegisterForm) => Promise<User>;
  logout: () => void;
  // Mạnh-code
  shop: Shop | null;
  refreshShop: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // Mạnh-code
  const [shop, setShop] = useState<Shop | null>(null);
  const refreshShop = useCallback(async () => {
    try {
      const { data } = await api.get<{ shop: Shop | null }>('/shops/mine');
      setShop(data.shop);
    } catch {
      setShop(null);
    }
  }, []);

  // Khôi phục phiên đăng nhập khi tải lại trang
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    api
      .get<{ user: User }>('/auth/me')
      // Mạnh-code (sửa dòng gốc của Trường: .then((res) => setUser(res.data.user)))
      .then(async (res) => {
        setUser(res.data.user);
        await refreshShop();
      })
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, [refreshShop]); // Mạnh-code

  // Nghe sự kiện đăng xuất từ interceptor
  useEffect(() => {
    const onLogout = () => {
      setUser(null);
      setShop(null); // Mạnh-code
    };
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const saveSession = (data: AuthResponse): User => {
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    const u = saveSession(data);
    await refreshShop(); // Mạnh-code
    return u;
  };

  const register = async (form: RegisterForm) => {
    const { data } = await api.post<AuthResponse>('/auth/register', form);
    const u = saveSession(data);
    await refreshShop(); // Mạnh-code
    return u;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setShop(null); // Mạnh-code
  };

  const value: AuthContextValue = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    shop, // Mạnh-code
    refreshShop, // Mạnh-code
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải dùng bên trong <AuthProvider>');
  return ctx;
}