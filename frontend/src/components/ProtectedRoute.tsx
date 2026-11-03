import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from 'react';
import { useAuth } from "../context/AuthContext.tsx";
import LoadingSpinner from "./LoadingSpinner.tsx";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner full />;
  if (!user)
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}
