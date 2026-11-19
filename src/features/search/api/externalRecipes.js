import axios from 'axios';
import { mealCategories } from '../data/categories';

export const recipeApi = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 8000,
});

// Sesuaikan data API dengan data yang dipakai kartu hasil pencarian.
export function normalizeRecipe(recipe) {
  const duration = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  return {
    id: `external-${recipe.id}`,
    source: 'DummyJSON',
    name: recipe.name,
    image: recipe.image,
    category: Object.keys(mealCategories).find((label) =>
      recipe.mealType.includes(mealCategories[label]) ||
      (label === 'Camilan' && recipe.mealType.includes('Snacks'))) || recipe.cuisine,
    author: `Pengguna ${recipe.userId}`,
    cookingTime: duration,
    duration,
    rating: recipe.rating,
  };
}
