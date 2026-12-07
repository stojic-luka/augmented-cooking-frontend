import { getSupabaseBrowserClient } from '@lib/supabase';
import { fullRecipeSchema, RECIPE_SELECT, type FullRecipe } from '@features/recipes';
import { planDb } from '../lib/planDb';
import { mealPlanEntryWithRecipeSchema, type MealPlanEntryWithRecipe, type MealType } from '../types';

async function fetchPlanRecipes(recipeIds: string[]): Promise<Map<string, FullRecipe>> {
  if (recipeIds.length === 0) return new Map();

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('recipes')
    .select(RECIPE_SELECT)
    .in('id', recipeIds)
    .order('position', { referencedTable: 'recipe_ingredients', ascending: true })
    .order('position', { referencedTable: 'recipe_steps', ascending: true });

  if (error) {
    throw new Error(`Failed to fetch planned recipes: ${error.message}`);
  }

  return new Map(
    (data ?? []).map((row) => {
      const recipe = fullRecipeSchema.parse(row);
      return [recipe.id, recipe];
    }),
  );
}

export async function fetchMealPlan(
  userId: string | null,
  weekStart: string,
  weekEnd: string,
): Promise<MealPlanEntryWithRecipe[]> {
  if (!userId) return [];
  const entries = await planDb.mealPlanEntries
    .where('[userId+date]')
    .between([userId, weekStart], [userId, weekEnd], true, true)
    .toArray();

  const recipes = await fetchPlanRecipes([...new Set(entries.map((entry) => entry.recipe_id))]);

  return entries
    .toSorted((a, b) => a.date.localeCompare(b.date) || a.meal_type.localeCompare(b.meal_type))
    .map((entry) =>
      mealPlanEntryWithRecipeSchema.parse({
        ...entry,
        recipes: recipes.get(entry.recipe_id) ?? null,
      }),
    );
}

export async function addMealEntry(
  userId: string | null,
  input: { date: string; mealType: MealType; recipeId: string; servings: number },
): Promise<void> {
  if (!userId) throw new Error('You must be signed in to update your meal plan.');
  await planDb.mealPlanEntries.add({
    id: crypto.randomUUID(),
    userId,
    date: input.date,
    meal_type: input.mealType,
    recipe_id: input.recipeId,
    servings: input.servings,
    created_at: new Date().toISOString(),
  });
}

export async function updateMealEntryServings(userId: string | null, entryId: string, servings: number): Promise<void> {
  if (!userId) return;
  const entry = await planDb.mealPlanEntries.get(entryId);
  if (entry?.userId === userId) await planDb.mealPlanEntries.update(entryId, { servings });
}

export async function removeMealEntry(userId: string | null, entryId: string): Promise<void> {
  if (!userId) return;
  const entry = await planDb.mealPlanEntries.get(entryId);
  if (entry?.userId === userId) await planDb.mealPlanEntries.delete(entryId);
}
