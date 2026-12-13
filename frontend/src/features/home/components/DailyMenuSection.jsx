'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getDailyMenu } from '../api/homeApi';
import { getErrorMessage } from '@/shared/lib/axiosClient';

const MEAL_SLOTS = [
  { key: 'breakfast', label: 'Sarapan', badgeClass: 'bg-amber-100 text-amber-900' },
  { key: 'lunch', label: 'Makan Siang', badgeClass: 'bg-emerald-100 text-emerald-900' },
  { key: 'dinner', label: 'Makan Malam', badgeClass: 'bg-indigo-100 text-indigo-900' },
];

export default function DailyMenuSection() {
  const [preference, setPreference] = useState('');
  const [menu, setMenu] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleGenerate = async (event) => {
    event?.preventDefault();
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const data = await getDailyMenu(preference);
      setMenu(data);
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="judul-menu-harian-ai"
      className="mb-14 rounded-2xl border border-green-200 bg-gradient-to-br from-green-50/80 via-white to-stone-50 p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-800 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            Rekomendasi AI
          </span>
          <h2
            id="judul-menu-harian-ai"
            className="mt-2 font-sans text-xl font-bold tracking-tight text-stone-900 sm:text-2xl"
          >
            Ide Menu Harian Hari Ini
          </h2>
          <p className="mt-1 text-xs text-stone-600 sm:text-sm">
            Bingung masak apa hari ini? Dapatkan saran sarapan, makan siang, dan makan malam otomatis dari AI.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          <input
            type="text"
            value={preference}
            onChange={(e) => setPreference(e.target.value)}
            maxLength={200}
            aria-label="Preferensi menu harian"
            placeholder="Opsional: sehat, pedas, hemat..."
            className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-green-700 focus:outline-none sm:w-64"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-xl bg-green-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm cursor-pointer shrink-0"
          >
            {isLoading ? 'Menyusun Menu...' : menu ? 'Buat Ulang Menu' : 'Buat Menu Hari Ini'}
          </button>
        </form>
      </div>

      {errorMessage && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 sm:text-sm">
          {errorMessage}
        </div>
      )}

      {isLoading && (
        <div aria-hidden="true" className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5 animate-pulse">
              <div className="h-5 w-24 rounded-full bg-stone-200" />
              <div className="h-5 w-3/4 rounded bg-stone-200" />
              <div className="h-3.5 w-full rounded bg-stone-100" />
              <div className="h-3.5 w-2/3 rounded bg-stone-100" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && menu && (
        <div className="mt-6">
          {menu.summary && (
            <p className="mb-4 text-xs font-medium text-green-900 sm:text-sm">
              {menu.summary}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {MEAL_SLOTS.map(({ key, label, badgeClass }) => {
              const meal = menu[key];
              if (!meal) return null;

              return (
                <article
                  key={key}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}>
                        {label}
                      </span>
                      {meal.cookingTime && (
                        <span className="text-[11px] font-medium text-stone-500">
                          {meal.cookingTime}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-stone-900">
                      {meal.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {meal.description}
                    </p>
                  </div>

                  <div className="mt-3 border-t border-stone-100 pt-2.5">
                    <p className="text-[11px] text-stone-500">{meal.reason}</p>
                    {meal.matchedRecipeId ? (
                      <Link
                        href={`/recipe-detail/${meal.matchedRecipeId}`}
                        className="mt-2 inline-block text-xs font-semibold text-green-700 hover:text-green-800 hover:underline"
                      >
                        Lihat resep di Ruang Resep →
                      </Link>
                    ) : (
                      <Link
                        href={`/search?keyword=${encodeURIComponent(meal.name)}`}
                        className="mt-2 inline-block text-xs font-semibold text-green-700 hover:text-green-800 hover:underline"
                      >
                        Cari resep serupa →
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
