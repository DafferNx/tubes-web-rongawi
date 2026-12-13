import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function authConfig(signal) {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('auth-token') : null;
  return {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
}

function mapRecipe(recipe) {
  const date = recipe.createdAt ? new Date(recipe.createdAt) : null;
  return {
    ...recipe,
    title: recipe.title ?? recipe.name ?? 'Tanpa Judul',
    category: recipe.category?.name ?? recipe.category ?? 'Tanpa kategori',
    description: recipe.description ?? '',
    image: recipe.imageUrl ?? recipe.image ?? '/food-login.jpg',
    time: recipe.cookingTime ?? recipe.time ?? 'Waktu tidak dicantumkan',
    date: date && !Number.isNaN(date.valueOf())
      ? date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      : recipe.date ?? 'Tanggal tidak tersedia',
    tools: Array.isArray(recipe.tools) ? recipe.tools : [],
    ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
    steps: Array.isArray(recipe.steps) ? recipe.steps : [],
  };
}

export async function getProfile(signal) {
  const { data } = await axiosClient.get(`${BACKEND_URL}/profile`, authConfig(signal));
  if (!data?.id || !data?.name || !data?.email) {
    throw new Error('Informasi profil dari server tidak sesuai.');
  }
  return { ...data, recipeCount: data._count?.recipes ?? 0 };
}

export async function getMyRecipes(signal, category) {
  const { data } = await axiosClient.get(`${BACKEND_URL}/profile/recipes`, {
    ...authConfig(signal),
    params: category ? { category } : undefined,
  });
  if (!Array.isArray(data)) {
    throw new Error('Daftar resep dari server tidak sesuai.');
  }
  return data.map(mapRecipe);
}

export async function updateMyRecipe(id, changes) {
  const { image, ...fields } = changes;
  const { data } = await axiosClient.patch(`${BACKEND_URL}/profile/recipes/${id}`, {
    ...fields,
    imageUrl: image,
  }, authConfig());
  return mapRecipe(data);
}

export async function deleteMyRecipe(id) {
  const { data } = await axiosClient.delete(`${BACKEND_URL}/profile/recipes/${id}`, authConfig());
  return data;
}
