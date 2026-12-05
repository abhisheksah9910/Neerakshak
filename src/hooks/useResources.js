// Custom hooks for resources (same pattern as useRequests.js)
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

export const useResources = (options = {}) =>
  useQuery({ queryKey: ['resources'], queryFn: api.getResources, ...options });

// Small helper so the three mutations below do not repeat the same code
const useResourceMutation = (mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resources'] }),
  });
};

export const useAddResource = () => useResourceMutation(api.addResource);
export const useUpdateResource = () => useResourceMutation(api.updateResource);
export const useDeleteResource = () => useResourceMutation(api.deleteResource);
