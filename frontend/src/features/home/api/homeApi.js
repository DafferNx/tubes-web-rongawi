import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function mapHomeRecipe(recipe) {
  return {
    id: recipe.id,
    name: recipe.title ?? recipe.name ?? 'Tanpa Judul',
    author:
      typeof recipe.author === 'string'
        ? recipe.author
        : recipe.author?.name ?? 'Pengguna Ruang Resep',
    category:
      typeof recipe.category === 'string'
        ? recipe.category
        : recipe.category?.name ?? null,
    image: recipe.imageUrl || recipe.image || '/food-login.jpg',
    cookingTime: recipe.cookingTime ?? null,
    datePosted: recipe.createdAt ?? recipe.datePosted ?? null,
    views: recipe.views ?? 0,
    comments: recipe._count?.comments ?? recipe.comments ?? 0,
    rating: recipe.rating ?? null,
  };
}

function extractRecipeList(data) {
  if (Array.isArray(data)) {
    return data.map(mapHomeRecipe);
  }
  if (Array.isArray(data?.recipes)) {
    return data.recipes.map(mapHomeRecipe);
  }
  throw new Error('Format data resep dari server tidak sesuai.');
}

export async function getLatestRecipes(take = 10, signal) {
  const response = await axiosClient.get(`${BACKEND_URL}/recipes/latest`, {
    params: { take },
    signal,
    timeout: 12000,
  });
  return extractRecipeList(response.data);
}

export async function getPopularRecipes(take = 10, signal) {
  const response = await axiosClient.get(`${BACKEND_URL}/recipes/popular`, {
    params: { take },
    signal,
    timeout: 12000,
  });
  return extractRecipeList(response.data);
}

export async function getHomeRecipes(signal) {
  return getLatestRecipes(10, signal);
}

export async function getDailyMenu(preference = '', signal) {
  const payload = preference?.trim() ? { preference: preference.trim() } : {};
  const response = await axiosClient.post(`${BACKEND_URL}/ai/daily-menu`, payload, {
    signal,
    timeout: 35000,
  });
  const data = response.data;
  if (!data?.breakfast || !data?.lunch || !data?.dinner) {
    throw new Error('Format rekomendasi menu harian dari AI tidak sesuai.');
  }
  return data;
}
