import { GLOBAL_FILIAL_ID, type Role } from '../../modules/iam/types/iam.types';

export function formatRoleLabel(role: Role): string {
  return role === 'ADMINISTRADOR' ? 'Administrador' : 'Instrumentador';
}

export function formatFilialLabel(filialId: string): string {
  if (filialId === GLOBAL_FILIAL_ID) {
    return 'Acesso Global';
  }
  return filialId;
}

export function formatDateTimePtBr(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}
