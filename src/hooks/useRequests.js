// ============================================================
// useRequests.js - custom hooks that wrap TanStack React Query
// React Query = SERVER STATE manager. It fetches, caches and refreshes data,
// and tells us isLoading / error, so we do not write useEffect + useState by hand.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

// queryKey = the name of the cache entry. Same key = same cached data everywhere.
export const useRequests = (options = {}) =>
  useQuery({ queryKey: ['requests'], queryFn: api.getRequests, ...options });

export const useRequest = (id) => useQuery({ queryKey: ['requests', id], queryFn: () => api.getRequest(id) });

export const useAddRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.addRequest,
    // After saving, mark the cached list as old. React Query refetches it, and
    // every component that shows requests (Dashboard too) updates by itself.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['requests'] }),
  });
};

export const useUpdateRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.updateRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['requests'] }),
  });
};

export const useDeleteRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteRequest,
    onSuccess: () => {
      // deleting a request also deletes its operations and allocation history
      queryClient.invalidateQueries({ queryKey: ['requests'] });
      queryClient.invalidateQueries({ queryKey: ['operations'] });
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
    },
  });
};
