import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getCookingTips(recipeId, question) {
  const { data } = await axiosClient.post(
    `${BACKEND_URL}/ai/cooking-tips`,
    { recipeId: Number(recipeId), ...(question ? { question } : {}) },
    { timeout: 35000 },
  );
  if (!Array.isArray(data?.tips)) {
    throw new Error('Tips dari AI tidak bisa dibaca. Silakan coba lagi.');
  }
  return {
    tips: data.tips,
    substitutes: Array.isArray(data.substitutes) ? data.substitutes : [],
    answer: data.answer ?? null,
  };
}
