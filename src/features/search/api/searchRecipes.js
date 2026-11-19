import { mealCategories } from '../data/categories';
import { normalizeRecipe, recipeApi } from './externalRecipes';

export async function searchRecipes(params, signal) {
  const { keyword = '', category = '' } = params;
  const { data } = await recipeApi.get('/recipes/search', {
    params: { q: keyword, limit: 0 },
    signal,
  });
  if (!Array.isArray(data?.recipes)) {
    throw new Error('Data resep tidak bisa dibaca. Silakan coba lagi.');
  }
  return data.recipes
    .filter((recipe) => !category || recipe.mealType.includes(mealCategories[category]) ||
      (category === 'Camilan' && recipe.mealType.includes('Snacks')))
    .map((recipe) => {
      const normalized = normalizeRecipe(recipe);
      return { ...normalized, category: category || normalized.category };
    });
}
