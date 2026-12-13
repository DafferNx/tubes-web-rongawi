'use client';
import { useState } from 'react';
import { getErrorMessage } from '@/shared/lib/axiosClient';
import { getCookingTips } from '../api/cookingTipsApi';

export const QUESTION_MAX = 300;

export function useCookingTips(recipeId) {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  async function askTips(event) {
    event?.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length > QUESTION_MAX) {
      setError(`Pertanyaan maksimal ${QUESTION_MAX} karakter.`);
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError('');
    try {
      const data = await getCookingTips(recipeId, trimmed);
      setResult(data);
      setStatus('success');
    } catch (err) {
      const status = err.response?.status;
      setError(status === 502
        ? 'AI sedang sibuk atau gagal menjawab. Coba lagi sebentar.'
        : getErrorMessage(err));
      setStatus('error');
    }
  }

  return { question, setQuestion, result, status, error, askTips };
}
