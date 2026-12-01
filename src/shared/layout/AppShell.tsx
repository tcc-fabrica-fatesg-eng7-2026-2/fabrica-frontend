import {
  Activity,
  Bell,
  Building2,
  CalendarClock,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../modules/iam/context/AuthContext';
import { isGlobalAdmin } from '../../modules/iam/types/iam.types';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatFilialLabel, formatRoleLabel } from '../utils/formatters';

interface ActiveNavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const ACTIVE_NAV_ITEMS: ActiveNavItem[] = [
  { to: '/', label: 'Visão Geral', icon: LayoutDashboard, end: true },
  { to: '/painel', label: 'Painel de Vencimentos', icon: Activity },
  { to: '/agendamentos', label: 'Agendamentos', icon: CalendarClock },
  { to: '/certificados', label: 'Certificados', icon: FileCheck2 },
  { to: '/cadastros', label: 'Filiais e Equipamentos', icon: Building2 },
  { to: '/instrumentadores', label: 'Instrumentadores', icon: Users },
  { to: '/perfil', label: 'Meu Perfil', icon: UserCircle2 },
];

const UPCOMING_NAV_ITEMS = [
  { label: 'Integrações e Notificações', icon: Bell, spec: 'Spec 004' },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderNavContent = (showCloseButton: boolean) => (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">Fábrica Calibração</p>
            <p className="text-xs text-slate-400">Gestão Metrológica</p>
          </div>
        </div>
        {showCloseButton && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fechar menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav aria-label="Navegação principal" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Módulos Ativos
          </p>
          {ACTIVE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Próximas Entregas
          </p>
          {UPCOMING_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                aria-disabled="true"
                className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-slate-500"
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                  Em breve
                </span>
              </div>
            );
          })}
        </div>
      </nav>

      {user && (
        <div className="border-t border-slate-800 p-4 text-xs text-slate-300">
          <p className="truncate font-semibold text-white">{user.nome}</p>
          <p className="mt-0.5 text-slate-400">
            {formatRoleLabel(user.role)} · {formatFilialLabel(user.filialId)}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 lg:block">{renderNavContent(false)}</aside>

      {/* Drawer Mobile / Tablet */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw]">{renderNavContent(true)}</aside>
        </div>
      )}

      {/* Área Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 shadow-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            {user && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={user.role === 'ADMINISTRADOR' ? 'primary' : 'neutral'}>
                  {formatRoleLabel(user.role)}
                </Badge>
                <Badge variant={isGlobalAdmin(user) ? 'success' : 'neutral'}>
                  {formatFilialLabel(user.filialId)}
                </Badge>
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{user.nome}</p>
                <p className="text-xs text-slate-500">{user.matricula}</p>
              </div>
              <Button variant="secondary" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </Button>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
