import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'BOOTSTRAPPING') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner label="Validando sessão..." size="lg" />
      </div>
    );
  }

  if (status !== 'AUTHENTICATED') {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
}
