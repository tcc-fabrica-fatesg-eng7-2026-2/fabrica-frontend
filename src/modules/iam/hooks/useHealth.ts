import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api/authApi';

export const HEALTH_QUERY_KEY = ['iam', 'health'] as const;

export function useHealth() {
  return useQuery({
    queryKey: HEALTH_QUERY_KEY,
    queryFn: ({ signal }) => authApi.getHealth(signal),
    retry: false,
    staleTime: 30_000,
  });
}
