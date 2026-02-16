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

type RegisterCredentials = Omit<User, "id" | "avatar">;
type LoginCredentials = Omit<User, "id" | "avatar" | "name">;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  updateUser: (updates: Partial<User>) => void;
  register: (credentials: RegisterCredentials) => boolean;
  login: (credentials: LoginCredentials) => boolean;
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
  
  const updateUser = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const register = (credentials: RegisterCredentials): boolean => {
    const userExists = users.some((u) => u.email === credentials.email);
    if (userExists) {
      return false;
    }
    const newUser: User = { 
      id: Date.now().toString(), 
      ...credentials,
      avatar: `https://avatar.vercel.sh/${credentials.email}.png`
    };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const login = (credentials: LoginCredentials): boolean => {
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

  const value = { user: currentUser, loading, register, login, logout, updateUser };

  return React.createElement(AuthContext.Provider, { value }, children);
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
