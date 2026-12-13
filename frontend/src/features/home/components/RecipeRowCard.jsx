import Link from 'next/link';
import { formatRelativeTime } from '@/shared/lib/dateUtils';
import StarRating from './StarRating';

function resolveRecipeImage(image) {
  if (!image) return '/food-login.jpg';
  if (image.startsWith('http') || image.startsWith('/') || image.startsWith('data:')) {
    return image;
  }
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=500&h=500&q=80`;
}

export default function RecipeRowCard({ recipe, rank }) {
  const imageUrl = resolveRecipeImage(recipe.image);
  const targetHref = `/recipe-detail/${recipe.id}`;

  return (
    <Link href={targetHref} className="block h-full group focus-visible:outline-2 focus-visible:outline-green-700 rounded-2xl">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer">
        <div className="relative aspect-square w-full overflow-hidden bg-stone-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={`Foto masakan ${recipe.name}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {rank && (
            <span
              aria-label={`Peringkat ${rank}`}
              className="absolute left-2.5 top-2.5 z-10 flex size-9 items-center justify-center rounded-full bg-[#200e3f] text-base font-black text-white shadow-md ring-2 ring-white/70 sm:size-10 sm:text-lg"
            >
              {rank}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3 sm:p-3.5">
          <h3 className="line-clamp-2 text-sm font-bold text-stone-900 transition-colors group-hover:text-green-800 sm:text-base leading-snug">
            {recipe.name}
          </h3>

          <div className="mt-1">
            {recipe.rating != null ? (
              <StarRating rating={recipe.rating} comments={recipe.comments} />
            ) : (
              <div className="flex items-center gap-2.5 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1" title="Jumlah dilihat">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 text-green-700">
                    <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>{(recipe.views ?? 0).toLocaleString('id-ID')}</span>
                </span>
                <span className="inline-flex items-center gap-1" title="Jumlah komentar">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 text-stone-400">
                    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.8L3 21l1.8-5.7a8.5 8.5 0 1 1 16.2-3.8Z" />
                  </svg>
                  <span>{recipe.comments ?? 0}</span>
                </span>
              </div>
            )}
          </div>

          {recipe.cookingTime && (
            <div className="mt-1.5 flex items-center gap-1 text-[11px] text-stone-600 sm:text-xs">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3.5 shrink-0 text-stone-400"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{recipe.cookingTime}</span>
            </div>
          )}

          <p className="mt-1 text-[11px] text-stone-500 sm:text-xs">
            Oleh <span className="font-semibold text-stone-800">{recipe.author}</span>
          </p>

          {recipe.datePosted && (
            <time
              dateTime={recipe.datePosted}
              suppressHydrationWarning
              className="mt-1 block text-[10px] text-stone-400 sm:text-[11px]"
            >
              {formatRelativeTime(recipe.datePosted)}
            </time>
          )}
        </div>
      </article>
    </Link>
  );
}
