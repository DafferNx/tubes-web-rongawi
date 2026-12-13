'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorAlert } from '@/shared/ui/ErrorAlert';
import { useProfile } from '../hooks/useProfile';

const categories = ['Semua resep', 'Makanan utama', 'Sarapan'];

function ProfileSkeleton() {
  return <div aria-label="Memuat profil" className="animate-pulse space-y-6">
    <div className="h-10 w-56 rounded-lg bg-stone-200" />
    <div className="h-36 rounded-2xl bg-stone-200" />
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-80 rounded-2xl bg-stone-200" />)}</div>
  </div>;
}

export default function ProfilePage() {
  const router = useRouter();
  const { profile, recipes, loading, error, actionError, notice, setNotice, loadProfile, removeRecipe, saveRecipe } = useProfile();
  const [filter, setFilter] = useState('Semua resep');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const visibleRecipes = filter === 'Semua resep' ? recipes : recipes.filter((recipe) => recipe.category === filter);

  const logout = () => {
    window.localStorage.removeItem('auth-token');
    window.localStorage.removeItem('auth-user');
    router.push('/login');
  };

  const openEdit = (recipe) => {
    setEditError('');
    setEditing({
      ...recipe,
      tools: recipe.tools?.length ? [...recipe.tools] : [''],
      ingredients: recipe.ingredients?.length ? [...recipe.ingredients] : [''],
      steps: recipe.steps?.length ? [...recipe.steps] : [''],
    });
  };

  const updateEditList = (key, index, value) => setEditing((current) => ({
    ...current,
    [key]: current[key].map((item, itemIndex) => itemIndex === index ? value : item),
  }));

  const submitEdit = async (event) => {
    event.preventDefault();
    setEditError('');
    const updated = {
      title: editing.title,
      description: editing.description,
      tools: editing.tools.map((item) => item.trim()).filter(Boolean),
      ingredients: editing.ingredients.map((item) => item.trim()).filter(Boolean),
      steps: editing.steps.map((item) => item.trim()).filter(Boolean),
      image: editing.image,
    };
    if (!updated.title.trim() || !updated.description.trim()) {
      setEditError('Nama dan deskripsi resep wajib diisi.');
      return;
    }
    if (!updated.ingredients.length || !updated.steps.length) {
      setEditError('Tambahkan minimal satu bahan dan satu langkah memasak.');
      return;
    }
    setSaving(true);
    const success = await saveRecipe(editing.id, updated);
    setSaving(false);
    if (success) setEditing(null);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setEditError('Pilih berkas gambar yang valid.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setEditError('Ukuran gambar maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setEditing((current) => ({ ...current, image: reader.result }));
    reader.onerror = () => setEditError('Gambar gagal dibaca. Silakan pilih ulang.');
    reader.readAsDataURL(file);
  };

  return <div data-testid="profile-page" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    {loading ? <ProfileSkeleton /> : error ? <div className="mx-auto max-w-xl py-12">
      <h1 className="mb-5 font-serif text-3xl font-bold text-[#234332]">Profil Saya</h1>
      <ErrorAlert message={error} onRetry={() => loadProfile()} />
    </div> : <>
      <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
        <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-green-800">Ruang Resep <span aria-hidden="true">·</span> Area Anggota</p><h1 className="mt-1 font-serif text-3xl font-bold leading-tight text-[#234332] sm:text-4xl">Profil Saya</h1><p className="mt-2 text-sm text-stone-600 sm:text-base">Senang melihat kembali dapur ceritamu.</p></div>
        <Link href="/add-recipe" className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-900">+ Tambah Resep</Link>
      </div>

      <section aria-label="Informasi profil" className="mb-10 overflow-hidden rounded-2xl border border-green-950/10 bg-white shadow-sm">
        <div className="h-24 bg-gradient-to-r from-[#234332] via-[#38664b] to-[#9eae76] sm:h-28" />
        <div className="grid gap-5 px-5 pb-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6 sm:px-8">
          <div className="-mt-9 sm:-mt-10">
            {profile?.avatar ? <img src={profile.avatar} alt={`Foto profil ${profile.name}`} className="size-20 rounded-2xl border-4 border-white bg-green-100 object-cover shadow-sm sm:size-24" /> : <div role="img" aria-label={`Foto profil ${profile?.name}`} className="flex size-20 items-center justify-center rounded-2xl border-4 border-white bg-[#e6efdf] font-serif text-2xl font-bold text-[#234332] shadow-sm sm:size-24">{profile?.name?.split(' ').map((word) => word[0]).slice(0, 2).join('')}</div>}
          </div>
          <div className="min-w-0 pt-0 sm:pt-2"><p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-900"><span className="size-1.5 rounded-full bg-green-600" />Anggota aktif</p><h2 data-testid="profile-name" className="font-serif text-2xl font-bold leading-tight text-[#234332] sm:text-3xl">{profile?.name}</h2><p data-testid="profile-email" className="mt-1 break-all text-sm text-stone-600">{profile?.email}</p></div>
          <div className="flex items-center justify-between gap-5 sm:pb-1"><p className="text-sm text-stone-600">Resep dibuat <strong data-testid="recipe-count" className="ml-1 text-lg text-[#234332]">{profile?.recipeCount ?? recipes.length}</strong></p><button type="button" onClick={logout} className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700">Keluar akun</button></div>
        </div>
      </section>

      <section aria-labelledby="my-recipes-title">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-green-800">Koleksi pribadi</p><h2 id="my-recipes-title" className="mt-1 font-serif text-3xl font-bold text-[#234332]">Resep Saya</h2><p className="mt-1 text-sm text-stone-600">Resep yang kamu bagikan bersama komunitas.</p></div>
          <div className="flex flex-col gap-1.5 sm:w-56"><label htmlFor="recipe-filter" className="text-xs font-semibold text-stone-600">Filter kategori</label><select id="recipe-filter" data-testid="recipe-filter" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/10">{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>
        {actionError && <div className="mb-4"><ErrorAlert message={actionError} /></div>}
        {notice && <div data-testid="profile-notice" role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{notice}<button type="button" aria-label="Tutup pemberitahuan" onClick={() => setNotice('')} className="float-right font-bold">×</button></div>}
        {visibleRecipes.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRecipes.map((recipe) => <article key={recipe.id} data-testid={`recipe-card-${recipe.id}`} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="relative h-48 overflow-hidden bg-[#e6efdf]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={recipe.image || '/food-login.jpg'} alt={recipe.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-green-900 shadow-sm">{recipe.category}</span></div>
            <div className="p-5"><p className="text-xs font-medium text-stone-500">{recipe.time} <span className="px-1">·</span> Dibagikan {recipe.date}</p><h3 className="mt-2 font-serif text-xl font-bold text-[#234332]">{recipe.title}</h3><p className="mt-2 min-h-10 text-sm leading-5 text-stone-600">{recipe.description}</p><div className="mt-5 flex gap-2 border-t border-stone-100 pt-4"><button type="button" aria-label={`Edit resep ${recipe.title}`} onClick={() => openEdit(recipe)} className="flex-1 rounded-xl border border-green-800 px-3 py-2 text-sm font-semibold text-green-900 transition hover:bg-green-50">Edit</button><button type="button" aria-label={`Hapus resep ${recipe.title}`} onClick={() => removeRecipe(recipe.id)} className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700">Hapus</button></div></div>
          </article>)}
        </div> : <div data-testid="recipe-empty-state" className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center"><h3 className="font-serif text-xl font-bold text-[#234332]">Belum ada resep di kategori ini</h3><p className="mt-2 text-sm text-stone-600">Pilih kategori lain atau tambahkan resep baru.</p><Link href="/add-recipe" className="mt-5 inline-flex rounded-xl bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900">+ Tambah Resep</Link></div>}
      </section>
    </>}

    {editing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-3 sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><form data-testid="edit-recipe-dialog" role="dialog" aria-modal="true" onSubmit={submitEdit} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8" aria-labelledby="edit-recipe-title"><p className="text-xs font-bold uppercase tracking-[0.16em] text-green-800">Koleksi pribadi</p><h2 id="edit-recipe-title" className="mb-6 mt-1 font-serif text-2xl font-bold text-[#234332]">Edit resep</h2>
      <label htmlFor="edit-recipe-name" className="mb-4 block text-sm font-semibold text-stone-700">Nama resep<input id="edit-recipe-name" data-testid="edit-recipe-name" required value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 font-normal outline-none focus:border-green-800" /></label>
      <label htmlFor="edit-recipe-description" className="mb-6 block text-sm font-semibold text-stone-700">Deskripsi<textarea id="edit-recipe-description" required rows="3" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} className="mt-2 w-full resize-y rounded-xl border border-stone-300 px-4 py-3 font-normal outline-none focus:border-green-800" /></label>
      {[['tools', 'Alat'], ['ingredients', 'Bahan'], ['steps', 'Langkah-langkah']].map(([key, label]) => <fieldset key={key} className="mb-6 rounded-2xl border border-stone-200 p-4 sm:p-5"><legend className="px-2 font-semibold text-[#234332]">{label}</legend><div className="space-y-2.5">{editing[key].map((item, index) => <div key={`${key}-${index}`} className="flex items-start gap-2"><span className="mt-3 w-6 shrink-0 text-center text-xs font-bold text-stone-400">{index + 1}.</span>{key === 'steps' ? <textarea aria-label={`${label} ${index + 1}`} rows="2" value={item} onChange={(event) => updateEditList(key, index, event.target.value)} placeholder={`Tulis ${label.toLowerCase()}...`} className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-green-800" /> : <input aria-label={`${label} ${index + 1}`} value={item} onChange={(event) => updateEditList(key, index, event.target.value)} placeholder={`Tulis ${label.toLowerCase()}...`} className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-green-800" />}<button type="button" aria-label={`Hapus ${label.toLowerCase()} ${index + 1}`} onClick={() => setEditing({ ...editing, [key]: editing[key].filter((_, itemIndex) => itemIndex !== index) })} disabled={editing[key].length === 1} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40">Hapus</button></div>)}</div><button type="button" onClick={() => setEditing({ ...editing, [key]: [...editing[key], ''] })} className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-100">+ Tambah {label === 'Langkah-langkah' ? 'Langkah' : label}</button></fieldset>)}
      <div className="mb-6"><label htmlFor="edit-recipe-image" className="block text-sm font-semibold text-stone-700">Gambar resep <span className="font-normal text-stone-500">(JPG, PNG, maks. 2 MB)</span></label><input id="edit-recipe-image" type="file" accept="image/*" onChange={handleImageChange} className="mt-2 block w-full cursor-pointer rounded-xl border border-stone-300 text-sm text-stone-600 file:mr-4 file:border-0 file:bg-green-50 file:px-4 file:py-2.5 file:font-semibold file:text-green-900 hover:file:bg-green-100" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src={editing.image || '/food-login.jpg'} alt="Pratinjau gambar resep" className="mt-3 h-44 w-full rounded-xl bg-stone-100 object-cover" /></div>
      {editError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{editError}</p>}
      <div className="flex justify-end gap-3 border-t border-stone-100 pt-4"><button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700">Batal</button><button type="submit" disabled={saving} className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? 'Menyimpan…' : 'Simpan perubahan'}</button></div></form></div>}
  </div>;
}
