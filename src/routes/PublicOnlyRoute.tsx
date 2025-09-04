// src/components/PublicOnlyRoute.tsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/authContext";

export default function PublicOnlyRoute() {
  const { isAuthenticated, ready } = useAuth();
  const location = useLocation();

  // avoid flicker until AuthProvider reads localStorage
  if (!ready) return null; // or a small spinner

  // already logged in? bounce to dashboard (preserve where they came from if you want)
  return isAuthenticated
    ? <Navigate to="/dashboard" state={{ from: location }} replace />
    : <Outlet />;
}
