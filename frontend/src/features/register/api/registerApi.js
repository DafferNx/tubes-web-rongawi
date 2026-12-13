import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function registerUser({ name, email, password }) {
  const response = await axiosClient.post(`${BACKEND_URL}/auth/register`, { name, email, password });
  return response.data;
}
