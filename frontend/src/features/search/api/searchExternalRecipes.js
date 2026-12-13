const backend = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function searchExternalRecipes(request) {
  const { search } = new URL(request.url);
  try {
    const response = await fetch(`${backend}/recipes/search${search}`, {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(10000)]),
      cache: 'no-store',
    });
    return Response.json(await response.json(), { status: response.status });
  } catch (error) {
    const timeout = error.name === 'TimeoutError';
    return Response.json({
      message: timeout ? 'Pencarian terlalu lama. Coba lagi.' : 'Tidak dapat terhubung ke server resep.',
    }, { status: timeout ? 504 : 502 });
  }
}
