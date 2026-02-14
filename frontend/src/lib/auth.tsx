import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { loginUser, setPassword } from "./api";

interface User {
  _id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  completeSignup: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("grabpic_token");
    const savedUser = localStorage.getItem("grabpic_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const saveAuth = (t: string, u: User) => {
    localStorage.setItem("grabpic_token", t);
    localStorage.setItem("grabpic_user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const login = async (email: string, password: string) => {
    const { data } = await loginUser({ email, password });
    saveAuth(data.token, data.user);
  };

  const completeSignup = async (email: string, password: string) => {
    const { data } = await setPassword({ email, password });
    saveAuth(data.token, data.user);
  };

  const logout = () => {
    localStorage.removeItem("grabpic_token");
    localStorage.removeItem("grabpic_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, completeSignup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
