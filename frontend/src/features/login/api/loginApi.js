import { axiosClient } from '@/shared/lib/axiosClient';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function loginUser({ email, password }) {
  const response = await axiosClient.post(`${BACKEND_URL}/auth/login`, { email, password });
  return response.data;
}
