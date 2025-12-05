import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Organization {
  id: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  organizations: Organization[];
  currentOrganizationId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    organizationName?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  switchOrganization: (organizationId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [currentOrganizationId, setCurrentOrganizationId] = useState<string | null>(null);

  // Fetch current user with timeout protection
  const { data: authData, isLoading, refetch } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      try {
        // Add timeout to prevent hanging
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
        
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (res.status === 401) {
          return null;
        }
        if (!res.ok) {
          return null;
        }
        return res.json() as Promise<{
          user: User;
          organizations: Organization[];
          currentOrganizationId: string | null;
        }>;
      } catch (error) {
        // Handle abort and other errors - always return null to allow app to continue
        if (error instanceof Error && error.name === 'AbortError') {
          console.warn("Auth check timed out - assuming not authenticated");
        } else {
          console.error("Auth check error:", error);
        }
        return null;
      }
    },
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });

  // Set current organization from auth data
  useEffect(() => {
    if (authData?.currentOrganizationId) {
      setCurrentOrganizationId(authData.currentOrganizationId);
    } else if (authData?.organizations?.[0]?.id) {
      setCurrentOrganizationId(authData.organizations[0].id);
    }
  }, [authData]);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      try {
        const res = await apiRequest("POST", "/api/auth/login", { email, password });
        const data = await res.json();
        
        // Set organization ID
        if (data.currentOrganizationId) {
          setCurrentOrganizationId(data.currentOrganizationId);
        } else if (data.organizations?.[0]?.id) {
          setCurrentOrganizationId(data.organizations[0].id);
        }
        
        return data;
      } catch (error) {
        // Re-throw with better error message
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("Failed to login");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      password: string;
      organizationName?: string;
    }) => {
      try {
        const res = await apiRequest("POST", "/api/auth/register", data);
        const result = await res.json();
        
        // Set organization ID if created
        if (result.organization?.id) {
          setCurrentOrganizationId(result.organization.id);
        }
        
        return result;
      } catch (error) {
        // Re-throw with better error message
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("Failed to register");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout", {});
    },
    onSuccess: () => {
      setCurrentOrganizationId(null);
      queryClient.clear();
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  // Switch organization mutation
  const switchOrgMutation = useMutation({
    mutationFn: async (organizationId: string) => {
      await apiRequest("POST", "/api/auth/switch-organization", { organizationId });
      setCurrentOrganizationId(organizationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      refetch();
    },
  });

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password });
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    organizationName?: string;
  }) => {
    await registerMutation.mutateAsync(data);
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
    setLocation("/login");
  };

  const switchOrganization = async (organizationId: string) => {
    await switchOrgMutation.mutateAsync(organizationId);
  };

  const refresh = async () => {
    await refetch();
  };

  const value: AuthContextType = {
    user: authData?.user || null,
    organizations: authData?.organizations || [],
    currentOrganizationId,
    isLoading,
    isAuthenticated: !!authData?.user,
    login,
    register,
    logout,
    switchOrganization,
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

