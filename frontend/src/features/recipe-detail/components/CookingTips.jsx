'use client';
import { useCookingTips, QUESTION_MAX } from '../hooks/useCookingTips';
import { ErrorAlert } from '@/shared/ui/ErrorAlert';
import { Skeleton } from '@/shared/ui/SearchPrimitives';

export function CookingTips({ recipeId }) {
  const { question, setQuestion, result, status, error, askTips } = useCookingTips(recipeId);
  const isLoading = status === 'loading';

  return (
    <section aria-labelledby="tips-ai-heading" className="mt-10 rounded-2xl border border-green-100 bg-green-50/60 p-5 sm:p-6">
      <h2 id="tips-ai-heading" className="font-serif text-2xl font-bold text-[#234332]">Tips Memasak dari AI</h2>
      <p className="mt-1 text-sm text-stone-600">
        Minta tips agar resep ini berhasil, plus bahan pengganti kalau ada yang tidak tersedia.
      </p>

      <form onSubmit={askTips} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="tips-pertanyaan" className="sr-only">Pertanyaan untuk AI (opsional)</label>
        <input
          id="tips-pertanyaan"
          type="text"
          value={question}
          maxLength={QUESTION_MAX}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Opsional: Kalau tidak ada saus tiram, bisa diganti apa?"
          className="w-full rounded-xl border border-green-200 bg-white px-3.5 py-2.5 text-stone-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-300"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="shrink-0 rounded-xl bg-green-800 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:opacity-60"
        >
          {isLoading ? 'AI sedang berpikir…' : 'Minta Tips AI'}
        </button>
      </form>

      <div aria-live="polite" className="mt-5">
        {isLoading && (
          <div role="status" className="space-y-2">
            <span className="sr-only">Memuat tips dari AI…</span>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        )}

        {status === 'error' && <ErrorAlert message={error} />}

        {status === 'success' && result && (
          <div className="grid gap-6 md:grid-cols-2">
            {result.answer && (
              <div className="rounded-xl border border-green-200 bg-white p-4 md:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-green-800">Jawaban</p>
                <p className="mt-1 text-stone-800">{result.answer}</p>
              </div>
            )}

            <div>
              <h3 className="font-semibold text-green-950">Tips</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-stone-700">
                {result.tips.map((tip, index) => <li key={index}>{tip}</li>)}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-green-950">Bahan Pengganti</h3>
              {result.substitutes.length === 0 ? (
                <p className="mt-2 text-sm text-stone-500">Tidak ada saran bahan pengganti.</p>
              ) : (
                <ul className="mt-2 space-y-1.5 text-stone-700">
                  {result.substitutes.map((item, index) => (
                    <li key={index}>
                      <span className="font-medium text-green-950">{item.ingredient}</span>
                      {' → '}
                      {item.substitute}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-stone-500">Saran dibuat oleh AI dan bisa saja kurang tepat. Sesuaikan dengan selera.</p>
    </section>
  );
}
