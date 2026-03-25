'use client'

import { useState } from 'react'
import { Send, X, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUIStore } from '@/lib/store/uiStore'
import { sendChatMessage } from '@/lib/api/chat'
import type { ChatMessage } from '@/types'
import { cn } from '@/lib/utils/cn'

export function ChatPanel() {
  const { chatOpen, setChatOpen } = useUIStore()
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! I\'m your Python learning assistant. Ask me anything about the course content!' },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const SYSTEM_PROMPT = `You are an expert Python tutor for the "Modern Python with Typing" course. You have deep knowledge of all 6 chapters:

Chapter 1 - Introduction to Modern Python: Python 3.8–3.12 features, walrus operator (:=), structural pattern matching, f-strings, positional-only parameters, and the Python ecosystem.
Chapter 2 - Type Hints & Annotations: PEP 484, type annotation syntax, Union types (X | Y), Optional, Any, type narrowing, and mypy/pyright usage.
Chapter 3 - Pydantic for Data Validation: Pydantic v2, BaseModel, Field validators, model serialization, and data validation patterns.
Chapter 4 - Advanced Type Patterns: Literal types, TypeGuard, TypedDict, Protocol classes, overload decorator, and complex type narrowing.
Chapter 5 - Generics & Protocols: TypeVar, Generic[T], Protocol mechanism, runtime checkable protocols, and covariance/contravariance.
Chapter 6 - Python Typing Best Practices: Gradual typing adoption, type: ignore comments, stub files, CI integration, and real-world typing strategies.

When a user says "ch1", "chapter 1", or similar — explain that specific chapter's content from this course. Always give concrete Python code examples. Be concise and practical.`

  async function handleSend() {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg: ChatMessage = { role: 'user', content: text }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    try {
      const messagesWithSystem = [
        { role: 'system' as const, content: SYSTEM_PROMPT },
        ...newMessages,
      ]
      const res = await sendChatMessage({ messages: messagesWithSystem })
      const reply = res.choices[0]?.message?.content ?? 'Sorry, I could not respond.'
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  if (!chatOpen) return null

  return (
    <div className="fixed right-0 top-14 bottom-0 w-80 bg-white border-l shadow-lg flex flex-col z-30">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2 font-medium">
          <MessageSquare className="h-4 w-4 text-primary" />
          AI Assistant
        </div>
        <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              'rounded-lg px-3 py-2 text-sm max-w-[90%]',
              msg.role === 'user'
                ? 'ml-auto bg-primary text-primary-foreground'
                : 'bg-slate-100 text-slate-800'
            )}
          >
            {msg.content}
          </div>
        ))}
        {isLoading && (
          <div className="bg-slate-100 rounded-lg px-3 py-2 text-sm text-slate-500 animate-pulse">
            Thinking…
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t p-3 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything…"
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={isLoading}
          className="flex-1"
        />
        <Button size="icon" onClick={handleSend} disabled={isLoading || !input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
      <div className="text-center text-xs text-slate-400 pb-2">Powered by GPT-4o-mini</div>
    </div>
  )
}
