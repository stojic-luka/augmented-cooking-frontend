import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { useAuthUser } from '@features/auth/providers/user';
import { shoppingKeys } from '../query-keys';
import {
  addShoppingItems,
  createShoppingList,
  deleteCheckedItems,
  deleteShoppingItem,
  deleteShoppingList,
  fetchShoppingItems,
  fetchShoppingLists,
  updateShoppingItem,
  type ShoppingItemInput,
} from '../services';

export const useShoppingListsOptions = (userId: string | null) =>
  queryOptions({
    queryKey: shoppingKeys.lists(userId ?? 'anonymous'),
    queryFn: () => fetchShoppingLists(userId),
  });
export const useShoppingLists = (userId: string | null) => useQuery(useShoppingListsOptions(userId));

export const useShoppingItemsOptions = (userId: string | null, listId: string | null) =>
  queryOptions({
    queryKey: shoppingKeys.list(listId ?? 'none'),
    queryFn: () => fetchShoppingItems(userId, listId as string),
    enabled: Boolean(listId && userId),
  });
export const useShoppingItems = (listId: string | null) => {
  const { user } = useAuthUser();
  return useQuery(useShoppingItemsOptions(user?.id ?? null, listId));
};

function useInvalidateLists(userId: string | null) {
  const queryClient = useQueryClient();
  return () => {
    if (userId) {
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists(userId) });
    }
  };
}

export function useCreateShoppingList(userId: string | null) {
  const invalidate = useInvalidateLists(userId);

  return useMutation({
    mutationFn: (name: string) => createShoppingList(userId, name),
    onSuccess: () => {
      invalidate();
      notifications.show({ message: 'Shopping list created.', color: 'green' });
    },
  });
}

export function useDeleteShoppingList(userId: string | null) {
  const invalidate = useInvalidateLists(userId);

  return useMutation({
    mutationFn: (listId: string) => deleteShoppingList(listId, userId),
    onSuccess: () => invalidate(),
  });
}

export function useAddShoppingItems() {
  const { user } = useAuthUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, items }: { listId: string; items: ShoppingItemInput[] }) => addShoppingItems(user?.id ?? null, listId, items),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: shoppingKeys.list(variables.listId) });
      notifications.show({ message: 'Items added to your shopping list.', color: 'green' });
    },
  });
}

export function useUpdateShoppingItem(listId: string | null) {
  const { user } = useAuthUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, patch }: { itemId: string; patch: Parameters<typeof updateShoppingItem>[2] }) =>
      updateShoppingItem(user?.id ?? null, itemId, patch),
    onSuccess: () => {
      if (listId) {
        queryClient.invalidateQueries({ queryKey: shoppingKeys.list(listId) });
      }
    },
  });
}

export function useDeleteShoppingItem(listId: string | null) {
  const { user } = useAuthUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => deleteShoppingItem(user?.id ?? null, itemId),
    onSuccess: () => {
      if (listId) {
        queryClient.invalidateQueries({ queryKey: shoppingKeys.list(listId) });
      }
    },
  });
}

export function useClearCheckedItems(listId: string | null) {
  const { user } = useAuthUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => {
      if (!listId) return Promise.reject(new Error('No list selected.'));
      return deleteCheckedItems(user?.id ?? null, listId);
    },
    onSuccess: () => {
      if (listId) {
        queryClient.invalidateQueries({ queryKey: shoppingKeys.list(listId) });
      }
    },
  });
}
