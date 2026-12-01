import { Building2, Factory, FolderTree, Gauge, SlidersHorizontal } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const TABS = [
  { to: '/cadastros/instrumentos', label: 'Instrumentos', icon: Gauge },
  { to: '/cadastros/filiais', label: 'Filiais', icon: Building2 },
  { to: '/cadastros/departamentos', label: 'Departamentos', icon: FolderTree },
  { to: '/cadastros/terceirizadas', label: 'Terceirizadas', icon: Factory },
  { to: '/cadastros/parametros', label: 'Parâmetros', icon: SlidersHorizontal },
];

export function CadastrosLayoutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Cadastros Industriais</h1>
        <p className="mt-1 text-sm text-slate-600">
          Estrutura organizacional, instrumentos de medição AN-NR-MAN-1001, importação em lote e
          parâmetros operacionais.
        </p>
      </div>

      <nav
        aria-label="Submódulos de Cadastros Industriais"
        className="flex flex-wrap gap-1 border-b border-slate-200 pb-2"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <Outlet />
    </div>
  );
}
