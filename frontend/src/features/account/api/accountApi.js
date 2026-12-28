import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function authConfig(signal) {
  const token =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('auth-token')
      : null;
  return {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
}

export async function getMyAccount(signal) {
  const { data } = await axiosClient.get(
    `${BACKEND_URL}/auth/me`,
    authConfig(signal),
  );
  return data;
}

export async function updateMyAccount(payload) {
  const { data } = await axiosClient.patch(
    `${BACKEND_URL}/auth/me`,
    payload,
    authConfig(),
  );
  return data;
}

export async function changeMyPassword(payload) {
  const { data } = await axiosClient.patch(
    `${BACKEND_URL}/auth/change-password`,
    payload,
    authConfig(),
  );
  return data;
}

export async function deleteMyAccount(password) {
  const { data } = await axiosClient.delete(`${BACKEND_URL}/auth/me`, {
    ...authConfig(),
    data: { password },
  });
  return data;
}

export async function requestMealPreference(payload) {
  const { data } = await axiosClient.post(
    `${BACKEND_URL}/ai/meal-preference`,
    payload,
    {
      ...authConfig(),
      timeout: 35000,
    },
  );
  return data;
}
