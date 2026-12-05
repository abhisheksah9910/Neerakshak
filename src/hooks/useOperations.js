// Custom hooks for rescue operations
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

export const useOperations = (options = {}) =>
  useQuery({ queryKey: ['operations'], queryFn: api.getOperations, ...options });

const useOperationMutation = (mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      // the server also changes the status of the linked rescue request
      queryClient.invalidateQueries({ queryKey: ['operations'] });
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
};

export const useAddOperation = () => useOperationMutation(api.addOperation);
export const useUpdateOperation = () => useOperationMutation(api.updateOperation);
