import { useEffect, useState } from 'react';
import { getErrorMessage } from '@/shared/lib/axiosClient';
import { searchRecipes } from '../api/searchRecipes';

const PAGE_SIZE = 6;

export function useRecipeSearch() {
  const [filters, setFilters] = useState({ keyword: '', category: '' });
  const [result, setResult] = useState(null);
  const [page, setCurrentPage] = useState(1);
  const start = (page - 1) * PAGE_SIZE;
  const totalPages = Math.ceil((result?.total ?? 0) / PAGE_SIZE);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await searchRecipes(
          { keyword: filters.keyword.trim(), category: filters.category, skip: start, take: PAGE_SIZE },
          controller.signal
        );
        if (controller.signal.aborted) return;
        if (page > 1 && start >= data.total) {
          setCurrentPage(Math.max(1, Math.ceil(data.total / PAGE_SIZE)));
          return;
        }
        setResult(data);
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error.response?.status === 400
          ? 'Kata kunci atau kategori tidak valid.'
          : error.response?.data?.message || getErrorMessage(error);
        setResult({ message });
      }
    }, page === 1 ? 250 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters, page, start]);

  function setPage(nextPage) {
    if (nextPage === page) return;
    setResult(null);
    setCurrentPage(nextPage);
  }

  function updateFilters(nextFilters) {
    setCurrentPage(1);
    setResult(null);
    setFilters(nextFilters);
  }

  return { filters, result, updateFilters, page, setPage, start, totalPages };
}
