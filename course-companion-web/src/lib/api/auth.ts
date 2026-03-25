import { apiPost } from './client'
import type { AuthResponse, LoginData, RegisterData } from '@/types'

export async function register(data: RegisterData): Promise<AuthResponse> {
  return apiPost<AuthResponse>('/auth/register', data)
}

export async function login(data: LoginData): Promise<AuthResponse> {
  return apiPost<AuthResponse>('/auth/login', data)
}
