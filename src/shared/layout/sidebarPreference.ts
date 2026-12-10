// Chave definida em specs/006-modernizacao-ui-marca-readme/data-model.md (SidebarPreference.STORAGE_KEY)
export const SIDEBAR_PREFERENCE_KEY = 'fabrica.ui.sidebarCollapsed';

export const sidebarPreferenceStorage = {
  getCollapsed(): boolean {
    try {
      return window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY) === 'true';
    } catch {
      return false;
    }
  },

  setCollapsed(collapsed: boolean): void {
    try {
      window.localStorage.setItem(SIDEBAR_PREFERENCE_KEY, collapsed ? 'true' : 'false');
    } catch {
      // Fallback silencioso para ambientes com localStorage bloqueado
    }
  },
};
