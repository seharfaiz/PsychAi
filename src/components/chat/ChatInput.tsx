'use client'

import { useState, useRef, useEffect, KeyboardEvent } from 'react'
import { Send, Square, Paperclip, Mic } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useChatStore } from '@/hooks/useChatStore'
import { cn } from '@/lib/utils'

export function ChatInput() {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const router = useRouter()
  const { sendMessage, isStreaming } = useChatStore()

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
    }
  }, [input])

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return
    const message = input.trim()
    setInput('')
    await sendMessage(message, router)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-border bg-background/95 backdrop-blur-sm px-4 py-4">
      <div className="max-w-3xl mx-auto">
        <div className={cn(
          "flex items-end gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-all",
          "focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20"
        )}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about psychology..."
            rows={1}
            className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed placeholder:text-muted-foreground max-h-[200px] min-h-[24px]"
            disabled={isStreaming}
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleSend}
              disabled={(!input.trim() && !isStreaming)}
              className={cn(
                "p-2 rounded-xl transition-all",
                isStreaming
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : input.trim()
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              {isStreaming
                ? <Square className="w-4 h-4 fill-current" />
                : <Send className="w-4 h-4" />
              }
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-2">
          PsycheAI provides educational information only — not a substitute for professional mental health care.
          <span className="text-destructive font-medium"> Crisis? Call 988.</span>
        </p>
      </div>
    </div>
  )
}
