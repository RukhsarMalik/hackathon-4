import { apiPost } from './client'
import type { ChatRequest, ChatResponse } from '@/types'

export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  return apiPost<ChatResponse>('/chat', request)
}
