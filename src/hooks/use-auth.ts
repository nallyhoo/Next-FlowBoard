"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { useLocalStorage } from "./use-local-storage";
import type { User } from "@/lib/types";

type UserCredentials = Omit<User, "id">;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  register: (credentials: UserCredentials) => boolean;
  login: (credentials: UserCredentials) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useLocalStorage<User[]>("users", []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>(
    "currentUser",
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [currentUser]);

  const register = (credentials: UserCredentials): boolean => {
    const userExists = users.some((u) => u.email === credentials.email);
    if (userExists) {
      return false;
    }
    const newUser: User = { id: Date.now().toString(), ...credentials };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const login = (credentials: UserCredentials): boolean => {
    const user = users.find(
      (u) =>
        u.email === credentials.email && u.password === credentials.password
    );
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const value = { user: currentUser, loading, register, login, logout };

  return React.createElement(AuthContext.Provider, { value }, children);
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
