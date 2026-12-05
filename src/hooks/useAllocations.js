// Custom hooks for allocations
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

export const useAllocations = () => useQuery({ queryKey: ['allocations'], queryFn: api.getAllocations });

export const useAddAllocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.addAllocation,
    onSuccess: () => {
      // history changed AND the stock numbers changed
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};
