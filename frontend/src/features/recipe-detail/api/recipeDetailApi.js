import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function toRecipe(data) {
  return {
    id: data.id,
    name: data.title,
    description: data.description,
    category: data.category?.name ?? 'Tanpa kategori',
    author: data.author?.name ?? 'Anonim',
    imageUrl: data.imageUrl,
    cookingTime: data.cookingTime,
    servings: data.servings,
    difficulty: data.difficulty,
    views: data.views ?? 0,
    ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
    steps: Array.isArray(data.steps) ? data.steps : [],
  };
}

function toComment(data) {
  return {
    id: data.id,
    user: data.user?.name ?? 'Anonim',
    userId: data.user?.id ?? data.userId,
    text: data.text,
    createdAt: data.createdAt,
  };
}

export async function getRecipeById(id, signal) {
  const { data } = await axiosClient.get(`${BACKEND_URL}/recipes/${id}`, { signal });
  if (!data?.id) {
    throw new Error('Data resep tidak bisa dibaca. Silakan coba lagi.');
  }
  return toRecipe(data);
}

export async function getComments(id, signal) {
  const { data } = await axiosClient.get(`${BACKEND_URL}/comments/recipe/${id}`, { signal });
  if (!Array.isArray(data)) {
    throw new Error('Data komentar tidak bisa dibaca. Silakan coba lagi.');
  }
  return data.map(toComment);
}

export async function postComment(id, { text }) {
  const { data } = await axiosClient.post(`${BACKEND_URL}/comments/recipe/${id}`, { text });
  return toComment(data);
}