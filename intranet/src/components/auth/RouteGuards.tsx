import { Navigate, Outlet } from 'react-router-dom';
import { getRoleHome } from '@/components/layout/nav';
import { useCurrentUser } from '@/store/authStore';
import type { Role } from '@/types';

export function RequireAuth() {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function RequireRole({ role }: { role: Role }) {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={getRoleHome(user.role)} replace />;
  return <Outlet />;
}