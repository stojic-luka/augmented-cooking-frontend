import { shoppingDb } from '../lib/shoppingDb';
import type { ShoppingItem } from '../types';

export async function updateShoppingItem(
  userId: string | null,
  itemId: string,
  patch: Partial<Pick<ShoppingItem, 'checked' | 'quantity' | 'unit' | 'name'>>,
): Promise<void> {
  if (!userId) return;
  const item = await shoppingDb.shoppingItems.get(itemId);
  if (item?.userId !== userId) return;
  await shoppingDb.shoppingItems.update(itemId, patch);
}

export async function deleteShoppingItem(userId: string | null, itemId: string): Promise<void> {
  if (!userId) return;
  const item = await shoppingDb.shoppingItems.get(itemId);
  if (item?.userId !== userId) return;
  await shoppingDb.shoppingItems.delete(itemId);
}

export async function deleteCheckedItems(userId: string | null, listId: string): Promise<void> {
  if (!userId) return;
  const list = await shoppingDb.shoppingLists.get(listId);
  if (list?.userId !== userId) return;
  await shoppingDb.shoppingItems.where('list_id').equals(listId).filter((item) => item.userId === userId && item.checked).delete();
}
