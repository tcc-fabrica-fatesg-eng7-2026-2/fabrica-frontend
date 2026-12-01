import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { useAuth } from '../context/AuthContext';

export function PublicOnlyRoute() {
  const { status } = useAuth();

  if (status === 'BOOTSTRAPPING') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-200">
        <Spinner label="Iniciando plataforma..." size="lg" />
      </div>
    );
  }

  if (status === 'AUTHENTICATED') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
