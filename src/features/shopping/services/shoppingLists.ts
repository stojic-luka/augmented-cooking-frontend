import { shoppingDb } from '../lib/shoppingDb';
import {
  shoppingItemCategorySchema,
  shoppingItemSchema,
  shoppingListSchema,
  type ShoppingItem,
  type ShoppingList,
} from '../types';

export async function fetchShoppingLists(_userId: string | null): Promise<ShoppingList[]> {
  if (!_userId) return [];
  const rows = await shoppingDb.shoppingLists.where('userId').equals(_userId).sortBy('created_at');
  return rows.map((row) => shoppingListSchema.parse(row));
}

export async function createShoppingList(_userId: string | null, name: string): Promise<ShoppingList> {
  if (!_userId) throw new Error('You must be signed in to create a shopping list.');
  const list: ShoppingList = {
    id: crypto.randomUUID(),
    userId: _userId,
    name: name.trim() || 'My shopping list',
    created_at: new Date().toISOString(),
  };
  await shoppingDb.shoppingLists.add(list);
  return list;
}

export async function deleteShoppingList(listId: string, _userId: string | null): Promise<void> {
  if (!_userId) return;
  const list = await shoppingDb.shoppingLists.get(listId);
  if (list?.userId !== _userId) return;
  await shoppingDb.transaction('rw', shoppingDb.shoppingLists, shoppingDb.shoppingItems, async () => {
    await shoppingDb.shoppingLists.delete(listId);
    await shoppingDb.shoppingItems.where('list_id').equals(listId).filter((item) => item.userId === _userId).delete();
  });
}

export interface ShoppingItemInput {
  name: string;
  quantity: number | string | null;
  unit: string | null;
  category?: string;
  sourceRecipeId?: string | null;
}

export async function addShoppingItems(userId: string | null, listId: string, items: ShoppingItemInput[]): Promise<void> {
  if (!userId) return;
  const list = await shoppingDb.shoppingLists.get(listId);
  if (list?.userId !== userId) return;
  if (items.length === 0) return;

  const { guessCategory } = await import('../utils/categories');

  const rows: ShoppingItem[] = items.map((item) => ({
    id: crypto.randomUUID(),
    userId,
    list_id: listId,
    name: item.name,
    quantity: typeof item.quantity === 'string' ? Number.parseFloat(item.quantity) || null : item.quantity,
    unit: item.unit,
    category: shoppingItemCategorySchema.catch('other').parse(item.category ?? guessCategory(item.name)),
    checked: false,
    source_recipe_id: item.sourceRecipeId ?? null,
    created_at: new Date().toISOString(),
  }));

  await shoppingDb.shoppingItems.bulkAdd(rows);
}

export async function fetchShoppingItems(userId: string | null, listId: string): Promise<ShoppingItem[]> {
  if (!userId) return [];
  const list = await shoppingDb.shoppingLists.get(listId);
  if (list?.userId !== userId) return [];
  const rows = await shoppingDb.shoppingItems.where('list_id').equals(listId).filter((item) => item.userId === userId).sortBy('created_at');
  return rows.map((row) => shoppingItemSchema.parse(row));
}
