// Trường-code, Quyen-code
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "../services/api";
import type { AuthResponse, RegisterForm, User } from "../types/user";
import type { Shop } from "../types/shop"; // Quyen-code

interface AuthContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (form: RegisterForm) => Promise<User>;
  logout: () => void;
  shop: Shop | null; // Quyen-code
  refreshShop: () => Promise<void>; // Quyen-code
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // Quyen-code: bắt đầu
  const [shop, setShop] = useState<Shop | null>(null);
  const refreshShop = useCallback(async () => {
    try {
      const { data } = await api.get<{ shop: Shop | null }>("/shops/mine");
      setShop(data.shop);
    } catch {
      setShop(null);
    }
  }, []);
  // Quyen-code: kết thúc

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }
    api
      .get<{ user: User }>("/auth/me")
      // Quyen-code: bắt đầu (thay dòng gốc của Trường: .then((res) => setUser(res.data.user)))
      .then(async (res) => {
        setUser(res.data.user);
        await refreshShop();
      })
      // Quyen-code: kết thúc
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, [refreshShop]); // Quyen-code

  useEffect(() => {
    const onLogout = () => {
      setUser(null);
      setShop(null); // Quyen-code
    };
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const saveSession = (data: AuthResponse): User => {
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    const u = saveSession(data);
    await refreshShop(); // Quyen-code
    return u;
  };

  const register = async (form: RegisterForm) => {
    const { data } = await api.post<AuthResponse>("/auth/register", form);
    const u = saveSession(data);
    await refreshShop(); // Quyen-code
    return u;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setShop(null); // Quyen-code
  };

  const value: AuthContextValue = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    shop, // Quyen-code
    refreshShop, // Quyen-code
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải dùng bên trong <AuthProvider>");
  return ctx;
}
