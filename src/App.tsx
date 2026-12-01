import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AgendamentosPage } from './modules/agendamentos/pages/AgendamentosPage';
import { CertificadosPage } from './modules/agendamentos/pages/CertificadosPage';
import { PainelVencimentosPage } from './modules/agendamentos/pages/PainelVencimentosPage';
import { CadastrosLayoutPage } from './modules/cadastros/pages/CadastrosLayoutPage';
import { DepartamentosPage } from './modules/cadastros/pages/DepartamentosPage';
import { FiliaisPage } from './modules/cadastros/pages/FiliaisPage';
import { InstrumentosPage } from './modules/cadastros/pages/InstrumentosPage';
import { ParametrosPage } from './modules/cadastros/pages/ParametrosPage';
import { TerceirizadasPage } from './modules/cadastros/pages/TerceirizadasPage';
import { AuthProvider } from './modules/iam/context/AuthContext';
import { ProtectedRoute } from './modules/iam/guards/ProtectedRoute';
import { PublicOnlyRoute } from './modules/iam/guards/PublicOnlyRoute';
import { RoleGuard } from './modules/iam/guards/RoleGuard';
import { ForbiddenPage } from './modules/iam/pages/ForbiddenPage';
import { InstrumentadoresPage } from './modules/iam/pages/InstrumentadoresPage';
import { LoginPage } from './modules/iam/pages/LoginPage';
import { NotFoundPage } from './modules/iam/pages/NotFoundPage';
import { OverviewPage } from './modules/iam/pages/OverviewPage';
import { ProfilePage } from './modules/iam/pages/ProfilePage';
import { IntegracoesPage } from './modules/integracoes/pages/IntegracoesPage';
import { NotificacoesPage } from './modules/notificacoes/pages/NotificacoesPage';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { ToastProvider } from './shared/components/ToastProvider';
import { AppShell } from './shared/layout/AppShell';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/painel" element={<PainelVencimentosPage />} />
          <Route path="/agendamentos" element={<AgendamentosPage />} />
          <Route path="/certificados" element={<CertificadosPage />} />
          <Route path="/integracoes" element={<IntegracoesPage />} />
          <Route path="/notificacoes" element={<NotificacoesPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/acesso-negado" element={<ForbiddenPage />} />
          <Route path="/cadastros" element={<CadastrosLayoutPage />}>
            <Route index element={<Navigate to="/cadastros/instrumentos" replace />} />
            <Route path="instrumentos" element={<InstrumentosPage />} />
            <Route path="filiais" element={<FiliaisPage />} />
            <Route path="departamentos" element={<DepartamentosPage />} />
            <Route path="terceirizadas" element={<TerceirizadasPage />} />
            <Route path="parametros" element={<ParametrosPage />} />
          </Route>
          <Route path="/instrumentadores" element={<InstrumentadoresPage />} />
          <Route
            path="/instrumentadores/novo"
            element={
              <RoleGuard allowedRoles={['ADMINISTRADOR']}>
                <InstrumentadoresPage initialAction="create" />
              </RoleGuard>
            }
          />
          <Route
            path="/instrumentadores/:id/editar"
            element={
              <RoleGuard allowedRoles={['ADMINISTRADOR']}>
                <InstrumentadoresPage initialAction="edit" />
              </RoleGuard>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <BrowserRouter>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
