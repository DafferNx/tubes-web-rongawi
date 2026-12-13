'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DynamicInput } from './DynamicInput';
import { useAddRecipe } from '../hooks/useAddRecipe';
import { ErrorAlert } from '@/shared/ui/ErrorAlert';
import { StatusModal } from '@/shared/ui/StatusModal';

export function AddRecipeForm() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    setIsAuthenticated(Boolean(window.localStorage.getItem('auth-token')));
  }, []);

  const {
    title,
    setTitle,
    category,
    setCategory,
    cookingTime,
    setCookingTime,
    servings,
    setServings,
    difficulty,
    setDifficulty,
    desc,
    setDesc,
    ingredient,
    setIngredient,
    steps,
    setSteps,
    previewImg,
    fileInputKey,
    categories,
    isLoadingCategories,
    categoryError,
    aiInput,
    setAiInput,
    isGeneratingAi,
    aiError,
    errors,
    isLoading,
    message,
    isSuccess,
    loadCategories,
    handleAiAutofill,
    handleImg,
    handleSubmit,
    submitRecipe,
    closeModal,
  } = useAddRecipe();

  if (isAuthenticated === false) {
    return (
      <section className="mx-4 sm:mx-auto mt-10 mb-12 max-w-xl rounded-xl border border-gray-100 bg-white p-8 text-center text-gray-800 shadow-lg">
        <h1 className="mb-3 text-2xl font-bold text-green-800">Login Diperlukan</h1>
        <p className="mb-6 text-sm text-gray-600">
          Silakan masuk ke akun Anda terlebih dahulu untuk menulis dan membagikan resep baru.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-md bg-green-800 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-900"
        >
          Masuk ke Akun
        </Link>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="add-recipe-heading"
      className="mx-4 sm:mx-auto mt-6 sm:mt-10 mb-12 max-w-xl md:max-w-2xl lg:max-w-3xl rounded-xl border border-gray-100 bg-white p-5 sm:p-8 lg:p-10 text-gray-800 shadow-lg"
    >
      <header className="mb-6">
        <Link
          href="/"
          aria-label="Kembali ke Beranda"
          title="Kembali"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-green-800 text-green-800 transition-colors hover:bg-green-800 hover:text-white focus:ring-2 focus:ring-green-800 outline-none"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={3}
            stroke="currentColor"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h17" />
          </svg>
        </Link>

        <h1 id="add-recipe-heading" className="pb-2 text-center text-2xl sm:text-3xl font-bold text-green-800">
          Tambah Resep
        </h1>
      </header>

      <ErrorAlert message={categoryError} onRetry={loadCategories} />

      <div className="mb-8 rounded-xl border border-green-200 bg-green-50/70 p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label htmlFor="ai-notes" className="font-bold text-green-900">
            Input Resep dengan AI
          </label>
        </div>
        <p className="mb-3 text-xs sm:text-sm text-green-800/80">
          Tulis catatan resep Anda (atau ketik nama masakan), AI akan otomatis mengisi seluruh kolom di bawah.
        </p>
        <textarea
          id="ai-notes"
          rows="3"
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          disabled={isGeneratingAi}
          placeholder="Contoh: nasgor kampung, nasi 2 piring, telur 2, bawang putih 3, kecap. tumis bawang masukin telur orak arik masukin nasi kasih kecap..."
          className="w-full resize-y rounded-md border border-green-200 bg-white p-2.5 text-sm text-gray-700 outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800 disabled:bg-gray-100"
        />
        {aiError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
            {aiError}
          </p>
        )}
        <button
          type="button"
          onClick={handleAiAutofill}
          disabled={isGeneratingAi}
          className="mt-3 inline-flex items-center justify-center rounded-md bg-green-800 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-green-900 focus:ring-2 focus:ring-green-800 focus:ring-offset-2 outline-none disabled:cursor-wait disabled:opacity-70"
        >
          {isGeneratingAi ? 'Merapikan dengan AI...' : 'Rapikan & Isi Otomatis'}
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="title" className="mb-1.5 block font-semibold text-gray-800">
              Judul <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              className={`w-full rounded-md border p-2.5 text-gray-700 outline-none transition-all focus:ring-2 ${errors.title
                ? 'border-red-400 focus:border-red-600 focus:ring-red-200'
                : 'border-gray-300 focus:border-green-800 focus:ring-green-800'
                }`}
              placeholder="Contoh: Nasi Goreng Spesial"
            />
            {errors.title && (
              <p id="title-error" role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block font-semibold text-gray-800">
              Kategori Masakan <span className="text-red-500">*</span>
            </label>

            {isLoadingCategories ? (
              <div
                role="status"
                aria-label="Memuat daftar kategori"
                className="h-11 w-full animate-pulse rounded-md bg-gray-200"
              />
            ) : (
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={categories.length === 0}
                className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-700 outline-none transition-all focus:border-green-800 focus:ring-2 focus:ring-green-800 disabled:bg-gray-100"
              >
                {categories.length === 0 ? (
                  <option value="">Kategori tidak tersedia</option>
                ) : (
                  categories.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))
                )}
              </select>
            )}

            {errors.category && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.category}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <label htmlFor="cookingTime" className="mb-1.5 block font-semibold text-gray-800">
              Waktu Memasak <span className="text-xs font-normal text-gray-500">(Opsional)</span>
            </label>
            <input
              type="text"
              id="cookingTime"
              value={cookingTime}
              onChange={(e) => setCookingTime(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-2.5 text-gray-700 outline-none transition-all focus:border-green-800 focus:ring-2 focus:ring-green-800"
              placeholder="Contoh: 25 menit"
            />
          </div>

          <div>
            <label htmlFor="servings" className="mb-1.5 block font-semibold text-gray-800">
              Porsi <span className="text-xs font-normal text-gray-500">(Opsional)</span>
            </label>
            <input
              type="number"
              id="servings"
              min="1"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-2.5 text-gray-700 outline-none transition-all focus:border-green-800 focus:ring-2 focus:ring-green-800"
              placeholder="Contoh: 2"
            />
          </div>

          <div>
            <label htmlFor="difficulty" className="mb-1.5 block font-semibold text-gray-800">
              Tingkat Kesulitan
            </label>
            <select
              id="difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-700 outline-none transition-all focus:border-green-800 focus:ring-2 focus:ring-green-800"
            >
              <option value="Mudah">Mudah</option>
              <option value="Sedang">Sedang</option>
              <option value="Sulit">Sulit</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block font-semibold text-gray-800">
            Deskripsi <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            rows="4"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            aria-invalid={Boolean(errors.desc)}
            aria-describedby={errors.desc ? 'desc-error' : undefined}
            className={`w-full resize-y rounded-md border p-2.5 text-gray-700 outline-none transition-all focus:ring-2 ${errors.desc
              ? 'border-red-400 focus:border-red-600 focus:ring-red-200'
              : 'border-gray-300 focus:border-green-800 focus:ring-green-800'
              }`}
            placeholder="Deskripsikan resep ini..."
          />
          {errors.desc && (
            <p id="desc-error" role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.desc}
            </p>
          )}
        </div>

        <DynamicInput
          title="Bahan-bahan"
          items={ingredient}
          placeholder="Bahan"
          error={errors.ingredient}
          onChange={setIngredient}
        />

        <DynamicInput
          title="Langkah-langkah"
          items={steps}
          placeholder="Langkah"
          error={errors.steps}
          onChange={setSteps}
        />

        <div>
          <label htmlFor="photo" className="mb-1.5 block font-semibold text-gray-800">
            Upload Foto Makanan <span className="text-xs font-normal text-gray-500">(Maks. 2MB)</span>
          </label>
          <input
            key={fileInputKey}
            type="file"
            id="photo"
            accept="image/*"
            onChange={handleImg}
            className="block w-full cursor-pointer rounded-md border border-gray-300 text-sm text-gray-600 transition-all file:mr-4 file:cursor-pointer file:border-0 file:bg-green-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-green-800 hover:file:bg-green-100 focus:ring-2 focus:ring-green-800 outline-none"
          />

          {errors.photo && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.photo}
            </p>
          )}

          {previewImg && (
            <figure className="mt-4">
              <figcaption className="mb-2 block text-sm text-gray-500">Pratinjau Foto:</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImg}
                alt="Preview Foto Resep"
                className="max-h-56 sm:max-h-64 md:max-h-72 w-full rounded-lg border border-gray-200 object-cover shadow-sm"
              />
            </figure>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-8 w-full rounded-md bg-green-800 p-3.5 text-base sm:text-lg font-bold text-white shadow-md transition-colors hover:bg-green-900 focus:ring-2 focus:ring-green-800 focus:ring-offset-2 outline-none disabled:cursor-wait disabled:opacity-70"
        >
          {isLoading ? 'Menambahkan Resep...' : 'Simpan Resep'}
        </button>

        <StatusModal
          isOpen={message !== ''}
          isSuccess={isSuccess}
          message={message}
          onClose={closeModal}
          onRetry={submitRecipe}
        />
      </form>
    </section>
  );
}
