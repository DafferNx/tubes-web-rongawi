import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Ambil daftar kategori dari Backend NestJS (GET /categories)
export async function getCategories() {
  const response = await axiosClient.get(`${BACKEND_URL}/categories`);
  return response.data;
}

// Simpan resep baru ke Backend NestJS + Neon PostgreSQL (POST /recipes)
export async function saveRecipe(recipeData) {
  const response = await axiosClient.post(`${BACKEND_URL}/recipes`, recipeData);
  return response.data;
}

// Rapikan catatan resep mentah dengan Groq AI (POST /ai/parse-recipe)
export async function parseRecipeWithAi(rawText) {
  const response = await axiosClient.post(
    `${BACKEND_URL}/ai/parse-recipe`,
    { rawText },
    { timeout: 15000 },
  );
  return response.data;
}
