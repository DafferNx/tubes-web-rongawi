'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getErrorMessage } from '@/shared/lib/axiosClient';
import {
  changeMyPassword,
  deleteMyAccount,
  getMyAccount,
  requestMealPreference,
  updateMyAccount,
} from '../api/accountApi';

export function useAccount() {
  const router = useRouter();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const loadAccount = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyAccount(signal);
      setAccount(data);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED') return;
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAccount(controller.signal);
    return () => controller.abort();
  }, [loadAccount]);

  const handleUpdateAccount = async (payload) => {
    setActionError('');
    setNotice('');
    try {
      const res = await updateMyAccount(payload);
      if (res?.token && typeof window !== 'undefined') {
        window.localStorage.setItem('auth-token', res.token);
      }
      if (res?.user && typeof window !== 'undefined') {
        window.localStorage.setItem('auth-user', JSON.stringify(res.user));
        window.dispatchEvent(new Event('storage'));
      }
      setAccount((prev) => (prev ? { ...prev, ...res.user } : res.user));
      setNotice(res?.message || 'Informasi akun berhasil diperbarui.');
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err));
      return false;
    }
  };

  const handleChangePassword = async (payload) => {
    setActionError('');
    setNotice('');
    try {
      const res = await changeMyPassword(payload);
      setNotice(res?.message || 'Password berhasil diperbarui.');
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err));
      return false;
    }
  };

  const handleDeleteAccount = async (password) => {
    setActionError('');
    setNotice('');
    try {
      await deleteMyAccount(password);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('auth-token');
        window.localStorage.removeItem('auth-user');
        window.dispatchEvent(new Event('storage'));
      }
      router.push('/login');
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err));
      return false;
    }
  };

  const handleGenerateRecommendation = async (payload) => {
    setAiError('');
    setAiLoading(true);
    try {
      const data = await requestMealPreference(payload);
      setAiResult(data);
      return true;
    } catch (err) {
      setAiError(getErrorMessage(err));
      return false;
    } finally {
      setAiLoading(false);
    }
  };

  return {
    account,
    loading,
    error,
    notice,
    setNotice,
    actionError,
    setActionError,
    loadAccount,
    handleUpdateAccount,
    handleChangePassword,
    handleDeleteAccount,
    aiResult,
    aiLoading,
    aiError,
    handleGenerateRecommendation,
  };
}
