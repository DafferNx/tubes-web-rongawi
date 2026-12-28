'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ErrorAlert } from '@/shared/ui/ErrorAlert';
import { useAccount } from '../hooks/useAccount';

export default function AccountPage() {
  const {
    account,
    loading,
    error,
    notice,
    actionError,
    loadAccount,
    handleUpdateAccount,
    handleChangePassword,
    handleDeleteAccount,
    aiResult,
    aiLoading,
    aiError,
    handleGenerateRecommendation,
  } = useAccount();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [dietGoal, setDietGoal] = useState('');
  const [avoidText, setAvoidText] = useState('');
  const [maxCookingMinutes, setMaxCookingMinutes] = useState('30');

  useEffect(() => {
    if (account) {
      setName(account.name || '');
      setEmail(account.email || '');
    }
  }, [account]);

  const onSubmitProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    await handleUpdateAccount({ name, email });
    setSavingProfile(false);
  };

  const onSubmitPassword = async (event) => {
    event.preventDefault();
    setSavingPassword(true);
    const ok = await handleChangePassword({ currentPassword, newPassword });
    setSavingPassword(false);
    if (ok) {
      setCurrentPassword('');
      setNewPassword('');
    }
  };

  const onSubmitDelete = async (event) => {
    event.preventDefault();
    setDeleting(true);
    await handleDeleteAccount(deletePassword);
    setDeleting(false);
  };

  const onSubmitAi = async (event) => {
    event.preventDefault();
    const avoidIngredients = avoidText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const parsedMinutes = Number(maxCookingMinutes);

    await handleGenerateRecommendation({
      dietGoal,
      ...(avoidIngredients.length ? { avoidIngredients } : {}),
      ...(Number.isFinite(parsedMinutes) && parsedMinutes >= 5
        ? { maxCookingMinutes: parsedMinutes }
        : {}),
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="animate-pulse space-y-6">
          <div className="h-9 w-64 rounded-lg bg-stone-200" />
          <div className="h-32 rounded-2xl bg-stone-200" />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-64 rounded-2xl bg-stone-200" />
            <div className="h-64 rounded-2xl bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <ErrorAlert
          message={error || 'Silakan login untuk mengakses pengaturan akun.'}
          onRetry={() => loadAccount()}
        />
        <div className="mt-4">
          <Link
            href="/login"
            className="inline-flex rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
          >
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-800">
            Pengaturan Akun & Asisten AI
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#234332]">
            Halo, {account.name}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Kelola informasi akun, keamanan password, dan dapatkan rekomendasi menu personal berbasis Groq AI.
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <div className="rounded-xl border border-green-100 bg-green-50/70 px-4 py-2.5 text-center">
            <p className="font-bold text-green-900">{account._count?.recipes ?? 0}</p>
            <p className="text-xs text-stone-600">Resep</p>
          </div>
          <div className="rounded-xl border border-green-100 bg-green-50/70 px-4 py-2.5 text-center">
            <p className="font-bold text-green-900">{account._count?.comments ?? 0}</p>
            <p className="text-xs text-stone-600">Komentar</p>
          </div>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900"
        >
          {notice}
        </div>
      )}
      {actionError && <ErrorAlert message={actionError} />}

      <section className="rounded-2xl border border-green-100 bg-gradient-to-br from-green-50/80 via-white to-emerald-50/50 p-6 shadow-xs">
        <div className="mb-4">
          <span className="inline-flex items-center rounded-full bg-green-800 px-3 py-1 text-xs font-semibold text-white">
            Groq AI Personal
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-[#234332]">
            Rekomendasi Menu Sesuai Preferensi Diet
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Masukkan target makan, alergi/bahan yang dihindari, dan waktu masak untuk saran hidangan khusus untukmu.
          </p>
        </div>

        <form onSubmit={onSubmitAi} className="grid gap-4 md:grid-cols-3">
          <label className="block text-sm font-semibold text-stone-700">
            Tujuan Diet / Gaya Makan
            <input
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={dietGoal}
              onChange={(e) => setDietGoal(e.target.value)}
              placeholder="Contoh: Tinggi protein & hemat"
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>

          <label className="block text-sm font-semibold text-stone-700">
            Bahan Dihindari (pisahkan koma)
            <input
              type="text"
              value={avoidText}
              onChange={(e) => setAvoidText(e.target.value)}
              placeholder="Contoh: udang, kacang tanah"
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>

          <label className="block text-sm font-semibold text-stone-700">
            Maks. Waktu Masak (menit)
            <input
              type="number"
              min={5}
              max={240}
              value={maxCookingMinutes}
              onChange={(e) => setMaxCookingMinutes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={aiLoading}
              className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-900 disabled:opacity-60"
            >
              {aiLoading ? 'Meminta rekomendasi AI...' : 'Buat Rekomendasi AI'}
            </button>
          </div>
        </form>

        {aiError && (
          <div className="mt-4">
            <ErrorAlert message={aiError} />
          </div>
        )}

        {aiResult && (
          <div className="mt-6 space-y-4 border-t border-green-100 pt-5">
            <p className="text-sm font-medium text-stone-700">{aiResult.summary}</p>

            {aiResult.nutritionTips?.length > 0 && (
              <div className="rounded-xl bg-white/90 p-4 ring-1 ring-green-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-green-800">
                  Tips Nutrisi
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">
                  {aiResult.nutritionTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {aiResult.recommendations?.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#234332]">{item.title}</h3>
                      <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        {item.estimatedTime}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-stone-600">{item.reason}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
                    <span>Tingkat: {item.difficulty}</span>
                    {item.matchedRecipeId && (
                      <Link
                        href={`/recipe-detail/${item.matchedRecipeId}`}
                        className="font-semibold text-green-800 hover:underline"
                      >
                        Lihat Resep →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={onSubmitProfile}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs"
        >
          <h2 className="font-serif text-xl font-bold text-[#234332]">
            Edit Informasi Akun
          </h2>
          <label className="block text-sm font-semibold text-stone-700">
            Nama Lengkap
            <input
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>
          <label className="block text-sm font-semibold text-stone-700">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-60"
          >
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>

        <form
          onSubmit={onSubmitPassword}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs"
        >
          <h2 className="font-serif text-xl font-bold text-[#234332]">
            Ganti Password
          </h2>
          <label className="block text-sm font-semibold text-stone-700">
            Password Saat Ini
            <input
              type="password"
              required
              minLength={6}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>
          <label className="block text-sm font-semibold text-stone-700">
            Password Baru
            <input
              type="password"
              required
              minLength={6}
              maxLength={100}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-green-800"
            />
          </label>
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-60"
          >
            {savingPassword ? 'Memperbarui...' : 'Perbarui Password'}
          </button>
        </form>
      </div>

      <form
        onSubmit={onSubmitDelete}
        className="space-y-4 rounded-2xl border border-red-200 bg-red-50/40 p-6"
      >
        <div>
          <h2 className="font-serif text-xl font-bold text-red-900">
            Hapus Akun Permanen
          </h2>
          <p className="mt-1 text-sm text-red-800/80">
            Tindakan ini akan menghapus akun, semua resep, dan komentar milikmu secara permanen.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="block flex-1 text-sm font-semibold text-red-900">
            Konfirmasi Password
            <input
              type="password"
              required
              minLength={6}
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Masukkan password untuk konfirmasi"
              className="mt-1.5 w-full rounded-xl border border-red-300 bg-white px-3.5 py-2.5 text-sm font-normal outline-none focus:border-red-700"
            />
          </label>
          <button
            type="submit"
            disabled={deleting}
            className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
          >
            {deleting ? 'Menghapus...' : 'Hapus Akun'}
          </button>
        </div>
      </form>
    </div>
  );
}
