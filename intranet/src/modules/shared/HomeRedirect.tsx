import { Navigate } from 'react-router-dom';
import { getRoleHome } from '@/components/layout/nav';
import { useCurrentUser } from '@/store/authStore';

export function HomeRedirect() {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getRoleHome(user.role)} replace />;
}