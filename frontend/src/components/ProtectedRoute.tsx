import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { SplashScreen } from "@/components/SplashScreen";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Redirect immediately if not authenticated (don't wait for loading to finish)
    if (!isLoading) {
      if (!isAuthenticated) {
        setLocation("/login");
        return;
      }
    }
  }, [isAuthenticated, isLoading, setLocation]);

  // Show loader only briefly while checking auth
  if (isLoading) {
    return <SplashScreen />;
  }

  // If not authenticated, redirect will happen via useEffect, show loader briefly
  if (!isAuthenticated) {
    return <SplashScreen />;
  }

  // Authenticated - show content
  return <>{children}</>;
}

