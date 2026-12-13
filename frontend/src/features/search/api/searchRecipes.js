import { axiosClient } from '@/shared/lib/axiosClient';

const backend = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getSearchCategories(signal) {
  const { data } = await axiosClient.get(`${backend}/categories`, { signal });
  return data.map(item => item.name);
}

export async function suggestByIngredients(ingredients, signal) {
  const { data } = await axiosClient.post(
    `${backend}/ai/suggest-by-ingredients`, { ingredients }, { signal, timeout: 35000 }
  );
  if (!Array.isArray(data?.suggestions) || !data.suggestions.length) {
    throw new Error('Belum ada ide masakan. Coba kombinasi bahan lain.');
  }
  return { suggestions: data.suggestions, matches: data.matches ?? [] };
}

export async function searchRecipes(params, signal) {
  const { data } = await axiosClient.get('/api/recipes/search', { params, signal, timeout: 12000 });
  if (!Array.isArray(data?.recipes) || !Number.isInteger(data.total)) {
    throw new Error('Data resep tidak bisa dibaca. Silakan coba lagi.');
  }

  return {
    total: data.total,
    recipes: data.recipes.map((recipe) => ({
      id: recipe.id,
      name: recipe.title,
      author: recipe.author.name,
      category: recipe.category?.name ?? 'Tanpa kategori',
      image: recipe.imageUrl || '/food-login.jpg',
      cookingTime: recipe.cookingTime,
      datePosted: recipe.createdAt,
      views: recipe.views,
      comments: recipe._count.comments,
    })),
  };
}
