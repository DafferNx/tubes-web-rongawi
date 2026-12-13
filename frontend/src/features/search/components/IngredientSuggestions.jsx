import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Fields';
import styles from './SearchInput.module.css';
import { suggestByIngredients } from '../api/searchRecipes';

export default function IngredientSuggestions({ onSearch, onStart }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  function reset() {
    request.current?.abort();
    setLoading(false);
    setError('');
    setResult(null);
  }

  async function submit(event) {
    event.preventDefault();
    const raw = event.currentTarget.elements.ingredients.value;
    const ingredients = [...new Set(raw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))];
    reset();
    if (!ingredients.length || ingredients.length > 20 || ingredients.some(s => s.length > 80)) {
      setError('Masukkan 1–20 bahan, masing-masing maksimal 80 karakter.');
      return;
    }
    const controller = new AbortController();
    onStart();
    request.current = controller;
    setLoading(true);
    try {
      const data = await suggestByIngredients(ingredients, controller.signal);
      if (!controller.signal.aborted) setResult(data);
    } catch {
      if (!controller.signal.aborted) {
        setError('Saran AI belum tersedia. Coba lagi atau cari resep lewat kolom di atas.');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <details className="group mt-4 rounded-xl border border-green-200 bg-green-50/70 text-green-950">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 text-green-700" fill="currentColor">
          <path d="m10 3 2.5 7.5L20 13l-7.5 2.5L10 23l-2.5-7.5L0 13l7.5-2.5ZM19 0l1.3 3.7L24 5l-3.7 1.3L19 10l-1.3-3.7L14 5l3.7-1.3Z" />
        </svg>
        Cari ide dari bahan yang ada
        <span className="rounded bg-green-800 px-1.5 py-0.5 text-xs text-white">AI</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="ml-auto size-5 group-open:rotate-180">
          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      </summary>
      <div className="px-4 pb-4 text-sm">
        <form onSubmit={submit}>
          <label htmlFor="search-ingredients">Pisahkan bahan dengan koma. Resep harus memuat semua bahan yang kamu tulis.</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input id="search-ingredients" name="ingredients" required spellCheck={false} autoComplete="off"
              placeholder="Misalnya ayam, telur, bawang putih"
              className={`${styles.field} min-w-0 px-3`} onChange={reset} />
            <Button type="submit" disabled={loading}>{loading ? 'Mencari ide…' : 'Minta saran AI'}</Button>
          </div>
        </form>
        {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
        <div aria-live="polite">
          {result && (
            <>
              <p className="mt-4 font-semibold">Resep yang memakai semua bahan</p>
              {result.matches.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {result.matches.map(title => (
                    <Button key={title} variant="ghost" className="max-w-full border border-green-200 bg-white"
                      onClick={() => onSearch(title)}><span className="truncate">{title}</span></Button>
                  ))}
                </div>
              ) : <p className="mt-1">Belum ada resep yang cocok. Coba kurangi satu bahan.</p>}
              <p className="mt-4 border-t border-green-200 pt-3 font-semibold">Ide masakan dari AI</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {result.suggestions.map(idea => (
                  <li key={idea} className="rounded-lg border border-green-100 bg-white px-3 py-2">{idea}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </details>
  );
}
