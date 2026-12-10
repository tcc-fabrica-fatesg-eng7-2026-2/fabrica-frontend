import {
  Activity,
  Bell,
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  Users,
  Webhook,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../modules/iam/context/AuthContext';
import { isGlobalAdmin } from '../../modules/iam/types/iam.types';
import { BrandLogo } from '../components/BrandLogo';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatFilialLabel, formatRoleLabel } from '../utils/formatters';
import { sidebarPreferenceStorage } from './sidebarPreference';

interface NavigationItem {
  to: string;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

interface NavigationGroup {
  id: 'operacao' | 'cadastros' | 'governanca';
  label: string;
  items: NavigationItem[];
}

const NAVIGATION_GROUPS: NavigationGroup[] = [
  {
    id: 'operacao',
    label: 'Operação Metrológica',
    items: [
      {
        to: '/',
        label: 'Visão Geral',
        description: 'Resumo executivo e acessos rápidos da plataforma',
        icon: LayoutDashboard,
        end: true,
      },
      {
        to: '/painel',
        label: 'Painel de Vencimentos',
        description: 'Monitoramento de prazos e cronogramas de calibração',
        icon: Activity,
      },
      {
        to: '/agendamentos',
        label: 'Agendamentos',
        description: 'Fluxo de aprovação, envio e acompanhamento de calibrações',
        icon: CalendarClock,
      },
      {
        to: '/certificados',
        label: 'Certificados',
        description: 'Validação metrológica e download autenticado de PDF',
        icon: FileCheck2,
      },
    ],
  },
  {
    id: 'cadastros',
    label: 'Cadastros & Infraestrutura',
    items: [
      {
        to: '/cadastros',
        label: 'Filiais e Equipamentos',
        description: 'Instrumentos AN-NR-MAN-1001, importação em lote e estrutura',
        icon: Building2,
      },
      {
        to: '/integracoes',
        label: 'Integrações',
        description: 'Sincronização com laboratórios externos e trilha de logs',
        icon: Webhook,
      },
      {
        to: '/notificacoes',
        label: 'Notificações',
        description: 'Histórico de alertas e configuração de canais externos',
        icon: Bell,
      },
    ],
  },
  {
    id: 'governanca',
    label: 'Governança & Conta',
    items: [
      {
        to: '/instrumentadores',
        label: 'Instrumentadores',
        description: 'Gestão de usuários, perfis RBAC e escopo por filial',
        icon: Users,
      },
      {
        to: '/perfil',
        label: 'Meu Perfil',
        description: 'Dados cadastrais e permissões da sessão atual',
        icon: UserCircle2,
      },
    ],
  },
];

const ALL_NAV_ITEMS: Array<NavigationItem & { groupLabel: string }> = NAVIGATION_GROUPS.flatMap(
  (group) => group.items.map((item) => ({ ...item, groupLabel: group.label }))
);

const DEFAULT_ROUTE_META = {
  label: 'Visão Geral',
  groupLabel: 'Operação Metrológica',
};

function resolveCurrentRouteMeta(pathname: string): { label: string; groupLabel: string } {
  const exact = ALL_NAV_ITEMS.find((item) => item.end && pathname === item.to);
  if (exact) return { label: exact.label, groupLabel: exact.groupLabel };
  const matched = ALL_NAV_ITEMS.find((item) => !item.end && pathname.startsWith(item.to));
  if (matched) return { label: matched.label, groupLabel: matched.groupLabel };
  return DEFAULT_ROUTE_META;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return 'FC';
  const last = parts[parts.length - 1];
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    sidebarPreferenceStorage.getCollapsed()
  );

  const currentRoute = resolveCurrentRouteMeta(location.pathname);

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      sidebarPreferenceStorage.setCollapsed(next);
      return next;
    });
  };

  const renderNavContent = (options: { showCloseButton: boolean; isCompact: boolean }) => {
    const { showCloseButton, isCompact } = options;

    return (
      <div className="flex h-full flex-col border-r border-slate-800/80 bg-slate-950 text-slate-100">
        {/* Topo da Marca */}
        <div
          className={`flex items-center border-b border-slate-800/80 py-4 ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo variant={isCompact ? 'mark' : 'full'} theme="dark" size="md" />

          {showCloseButton && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fechar menu"
              className="cursor-pointer rounded-xl p-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navegação Agrupada */}
        <nav
          aria-label="Navegação principal"
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        >
          {NAVIGATION_GROUPS.map((group, groupIndex) => (
            <div key={group.id} className="space-y-1">
              {isCompact ? (
                groupIndex > 0 && <div className="mx-2 my-3 border-t border-slate-800/90" />
              ) : (
                <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {group.label}
                </p>
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={isCompact ? item.label : undefined}
                    aria-label={item.label}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center rounded-xl text-sm font-medium transition-all duration-150 ${
                        isCompact ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5'
                      } ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-sm shadow-blue-950/60'
                          : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-cyan-300'
                          }`}
                          aria-hidden="true"
                        />
                        {!isCompact && <span className="truncate">{item.label}</span>}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Controle de Colapso Desktop + Cartão do Operador */}
        <div className="border-t border-slate-800/80 p-3 space-y-2.5">
          {!showCloseButton && (
            <button
              type="button"
              onClick={handleToggleCollapse}
              aria-expanded={!sidebarCollapsed}
              aria-label={sidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
              title={sidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
              className={`hidden w-full cursor-pointer items-center rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white lg:flex ${
                isCompact ? 'justify-center px-2' : 'justify-between'
              }`}
            >
              {!isCompact && <span>Recolher menu</span>}
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          )}

          {user && (
            <div
              className={`flex items-center rounded-xl bg-slate-900/70 p-2.5 ${
                isCompact ? 'justify-center' : 'gap-3'
              }`}
            >
              <div
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/20 text-xs font-bold text-cyan-300 ring-1 ring-blue-500/30"
              >
                {getInitials(user.nome)}
              </div>
              {!isCompact && (
                <div className="min-w-0 flex-1 text-xs">
                  <p className="truncate font-semibold text-white">{user.nome}</p>
                  <p className="mt-0.5 truncate text-slate-400">
                    {formatRoleLabel(user.role)} · {formatFilialLabel(user.filialId)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50/90">
      {/* Sidebar Desktop */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          sidebarCollapsed ? 'w-20' : 'w-68'
        }`}
      >
        <div className="sticky top-0 h-screen">
          {renderNavContent({ showCloseButton: false, isCompact: sidebarCollapsed })}
        </div>
      </aside>

      {/* Drawer Mobile / Tablet */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw]">
            {renderNavContent({ showCloseButton: true, isCompact: false })}
          </aside>
        </div>
      )}

      {/* Área Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 py-3 shadow-2xs backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden min-w-0 md:block">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {currentRoute.groupLabel}
              </p>
              <p className="truncate text-sm font-bold text-slate-900">{currentRoute.label}</p>
            </div>

            {user && (
              <div className="flex flex-wrap items-center gap-2 md:border-l md:border-slate-200 md:pl-3">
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
                <p className="font-mono text-xs text-slate-500">{user.matricula}</p>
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
