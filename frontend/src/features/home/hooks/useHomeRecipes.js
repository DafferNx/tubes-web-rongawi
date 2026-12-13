'use client';

import { useState, useEffect, useCallback } from 'react';
import { getLatestRecipes, getPopularRecipes } from '../api/homeApi';
import { getErrorMessage } from '@/shared/lib/axiosClient';

export function useHomeRecipes() {
  const [newRecipes, setNewRecipes] = useState([]);
  const [topRecipes, setTopRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  const loadRecipes = useCallback(async (signal) => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const [latestData, popularData] = await Promise.all([
        getLatestRecipes(10, signal),
        getPopularRecipes(10, signal),
      ]);
      setNewRecipes(latestData);
      setTopRecipes(popularData);
    } catch (err) {
      if (signal?.aborted) return;
      setErrorMessage(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRecipes(controller.signal);
    return () => controller.abort();
  }, [loadRecipes]);

  return {
    recipes: newRecipes,
    newRecipes,
    topRecipes,
    isLoading,
    errorMessage,
    refetch: () => loadRecipes(),
  };
}
