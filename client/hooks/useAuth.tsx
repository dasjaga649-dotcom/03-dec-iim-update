import React, { createContext, useContext, useState, useEffect } from "react";
import { apiClient } from "@/lib/api";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "SUPER_ADMIN" | "COLLEGE_ADMIN" | "TEACHER" | "STUDENT";
  tenantId?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: string,
    tenantId?: string
  ) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
        apiClient.setToken(token);
      } catch (error) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiClient.post("/auth/login", {
        email,
        password,
      });

      console.log("Login response:", response);

      // Support both response formats: wrapped in data or at top level
      const userData = response.data?.user || response.user;
      const accessToken = response.data?.accessToken || response.accessToken;
      const refreshToken = response.data?.refreshToken || response.refreshToken;

      if (userData && accessToken) {
        // Save token first
        localStorage.setItem("accessToken", accessToken);
        apiClient.setToken(accessToken);
        
        // Save user data
        localStorage.setItem("user", JSON.stringify(userData));
        
        // Save refresh token if available
        if (refreshToken) {
          localStorage.setItem("refreshToken", refreshToken);
        }
        
        // Update auth state last
        setUser(userData);
      } else {
        console.error("Missing user or accessToken in response:", response);
        throw new Error("Invalid login response");
      }
    } catch (error) {
      throw error;
    }
  };

  const register = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: string,
    tenantId?: string
  ) => {
    try {
      const response = await apiClient.post("/auth/register", {
        email,
        password,
        firstName,
        lastName,
        role,
        tenantId,
      });

      // Support both response formats: wrapped in data or at top level
      const userData = response.data?.user || response.user;
      const accessToken = response.data?.accessToken || response.accessToken;
      const refreshToken = response.data?.refreshToken || response.refreshToken;

      if (userData && accessToken) {
        localStorage.setItem("accessToken", accessToken);
        apiClient.setToken(accessToken);
        localStorage.setItem("user", JSON.stringify(userData));
        if (refreshToken) {
          localStorage.setItem("refreshToken", refreshToken);
        }
        setUser(userData);
      } else {
        throw new Error("Invalid registration response");
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    apiClient.setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  };

  const refreshUser = async () => {
    // This would call a refresh endpoint
    // For now, we'll keep it simple
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
