'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getErrorMessage } from '@/shared/lib/axiosClient';
import { deleteMyRecipe, getMyRecipes, getProfile, updateMyRecipe } from '../api/profileApi';

export function useProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const loadProfile = useCallback(async (signal) => {
    const token = window.localStorage.getItem('auth-token');
    if (!token) {
      setLoading(false);
      router.replace('/login');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [profileData, recipeData] = await Promise.all([getProfile(signal), getMyRecipes(signal)]);
      setProfile(profileData);
      setRecipes(recipeData);
    } catch (err) {
      if (signal?.aborted) return;
      if (err.response?.status === 401) {
        window.localStorage.removeItem('auth-token');
        window.localStorage.removeItem('auth-user');
        router.replace('/login');
        return;
      }
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    loadProfile(controller.signal);
    return () => controller.abort();
  }, [loadProfile]);

  const removeRecipe = async (id) => {
    setActionError('');
    setNotice('');
    try {
      await deleteMyRecipe(id);
      setRecipes((current) => current.filter((recipe) => recipe.id !== id));
      setProfile((current) => current ? { ...current, recipeCount: Math.max(0, (current.recipeCount ?? recipes.length) - 1) } : current);
      setNotice('Resep berhasil dihapus.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const saveRecipe = async (id, changes) => {
    setActionError('');
    setNotice('');
    try {
      const updated = await updateMyRecipe(id, changes);
      setRecipes((current) => current.map((recipe) => recipe.id === id ? updated : recipe));
      setNotice('Perubahan resep berhasil disimpan.');
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err));
      return false;
    }
  };

  return { profile, recipes, loading, error, actionError, notice, setNotice, loadProfile, removeRecipe, saveRecipe };
}
