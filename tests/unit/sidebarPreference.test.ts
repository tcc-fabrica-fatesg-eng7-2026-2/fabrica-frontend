import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SIDEBAR_PREFERENCE_KEY,
  sidebarPreferenceStorage,
} from '../../src/shared/layout/sidebarPreference';

describe('sidebarPreferenceStorage (Spec 006 — T002)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('retorna false por padrao quando nao ha preferencia salva', () => {
    expect(sidebarPreferenceStorage.getCollapsed()).toBe(false);
  });

  it('persiste e recupera o estado recolhido usando a chave oficial', () => {
    sidebarPreferenceStorage.setCollapsed(true);
    expect(window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY)).toBe('true');
    expect(sidebarPreferenceStorage.getCollapsed()).toBe(true);

    sidebarPreferenceStorage.setCollapsed(false);
    expect(window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY)).toBe('false');
    expect(sidebarPreferenceStorage.getCollapsed()).toBe(false);
  });

  it('retorna false de forma segura quando o localStorage lanca excecao', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });

    expect(() => sidebarPreferenceStorage.setCollapsed(true)).not.toThrow();
    expect(sidebarPreferenceStorage.getCollapsed()).toBe(false);
  });
});
