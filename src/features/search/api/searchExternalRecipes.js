import axios from 'axios';
import { mealCategories } from '../data/categories';
import { searchRecipes } from './searchRecipes';

export async function searchExternalRecipes(request) {
  const { searchParams } = new URL(request.url);
  const keyword = (searchParams.get('keyword') ?? '').trim();
  const category = searchParams.get('category') ?? '';

  if (keyword.length > 80 || (category && !Object.hasOwn(mealCategories, category))) {
    return Response.json({ message: 'Kata kunci atau kategori tidak valid.' }, { status: 400 });
  }

  try {
    const recipes = await searchRecipes({ keyword, category }, request.signal);
    return Response.json({ recipes });
  } catch (error) {
    const timeout = axios.isAxiosError(error) && error.code === 'ECONNABORTED';
    return Response.json({
      message: timeout ? 'API resep terlalu lama merespons. Silakan coba lagi.' : 'Gagal mengambil resep dari API eksternal. Silakan coba lagi.',
    }, { status: timeout ? 504 : 502 });
  }
}
