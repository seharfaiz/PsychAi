'use client'

import { useEffect, useRef, useState } from 'react'
import { Brain, User, Copy, RefreshCw, AlertCircle, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useChatStore } from '@/hooks/useChatStore'
import { cn } from '@/lib/utils'

export function ChatMessages() {
  const { messages, isStreaming, isLoading } = useChatStore()
  const bottomRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current
      // If within 100px of bottom, consider it "at bottom"
      setIsAtBottom(scrollHeight - scrollTop - clientHeight < 100)
    }
  }

  // Scroll to bottom only if the user hasn't manually scrolled up
  useEffect(() => {
    if (isAtBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isStreaming, isAtBottom])

  if (messages.length === 0 && !isLoading) {
    return <EmptyState />
  }

  return (
    <div 
      className="flex-1 overflow-y-auto" 
      ref={scrollContainerRef}
      onScroll={handleScroll}
    >
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {messages.map((message, i) => (
          <MessageBubble
            key={message.id}
            message={message}
            isStreaming={isStreaming && i === messages.length - 1 && message.role === 'assistant'}
          />
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Brain className="w-4 h-4 animate-pulse text-primary" />
            <span>Loading conversation...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

function MessageBubble({ message, isStreaming }: { message: any; isStreaming: boolean }) {
  const isUser = message.role === 'user'
  
  const [displayedContent, setDisplayedContent] = useState(message.content)
  const contentRef = useRef(message.content)
  const displayedLengthRef = useRef(message.content.length)

  // Sync contentRef with incoming message content
  useEffect(() => {
    contentRef.current = message.content
    if (!isStreaming) {
      setDisplayedContent(message.content)
      displayedLengthRef.current = message.content.length
    }
  }, [message.content, isStreaming])

  // Smooth streaming effect
  useEffect(() => {
    if (!isStreaming) return

    let animationFrameId: number

    const tick = () => {
      const targetContent = contentRef.current
      const currentLength = displayedLengthRef.current
      const targetLength = targetContent.length
      
      if (currentLength < targetLength) {
        const diff = targetLength - currentLength
        // Calculate dynamic step to catch up smoothly but quickly
        const step = Math.max(1, Math.floor(diff / 4))
        displayedLengthRef.current = currentLength + step
        setDisplayedContent(targetContent.slice(0, displayedLengthRef.current))
      }
      animationFrameId = requestAnimationFrame(tick)
    }

    animationFrameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animationFrameId)
  }, [isStreaming])

  const copyToClipboard = () => navigator.clipboard.writeText(message.content)

  return (
    <div className={cn("flex gap-3 message-enter", isUser && "flex-row-reverse")}>
      {/* Avatar */}
      <div className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
        isUser ? "bg-primary text-primary-foreground" : "bg-card border border-border"
      )}>
        {isUser
          ? <User className="w-4 h-4" />
          : <Brain className="w-4 h-4 text-primary" />
        }
      </div>

      {/* Content */}
      <div className={cn("flex flex-col gap-1 max-w-[85%]", isUser && "items-end")}>
        <div className={cn(
          "rounded-2xl px-4 py-3",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-card border border-border rounded-tl-sm",
          message.isError && "border-destructive/50 bg-destructive/5"
        )}>
          {message.isError ? (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{message.content}</span>
            </div>
          ) : isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className={cn("prose-psyche text-sm", isStreaming && !displayedContent && "typing-cursor")}>
              {displayedContent ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {displayedContent}
                </ReactMarkdown>
              ) : isStreaming ? (
                <span className="typing-cursor" />
              ) : null}
            </div>
          )}
        </div>

        {/* Actions */}
        {!isUser && !isStreaming && message.content && (
          <div className="flex items-center gap-1 px-1">
            <button
              onClick={copyToClipboard}
              className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="Copy"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            {message.model && (
              <span className="text-xs text-muted-foreground ml-1">{message.model}</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  const { sendMessage } = useChatStore()
  const [suggestions, setSuggestions] = useState<string[]>([])

  const allSuggestions = [
    "Explain cognitive behavioral therapy and how it works",
    "What is the difference between anxiety and an anxiety disorder?",
    "How does attachment theory affect adult relationships?",
    "Explain the main psychological theories of motivation",
    "What are the early signs of clinical depression?",
    "How does trauma impact brain development in children?",
    "What is Dialectical Behavior Therapy (DBT) primarily used for?",
    "Can you explain the concept of neuroplasticity?",
    "What are the common traits of Narcissistic Personality Disorder?",
    "How does mindfulness meditation affect mental health?",
    "What is the role of dopamine in addiction?",
    "Can you explain the stages of grief according to psychological models?",
    "What is the difference between a psychopath and a sociopath?",
    "How does the placebo effect work in psychology?",
    "What are some evidence-based strategies for managing panic attacks?",
    "Can you explain the biopsychosocial model of health?",
    "What is Imposter Syndrome and how can someone overcome it?",
    "How do defense mechanisms work according to psychoanalytic theory?"
  ]

  useEffect(() => {
    const shuffled = [...allSuggestions].sort(() => 0.5 - Math.random())
    setSuggestions(shuffled.slice(0, 4))
  }, [])

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
      <div className="text-center max-w-2xl">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Brain className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Welcome to PsycheAI</h1>
        <p className="text-muted-foreground text-sm mb-10 leading-relaxed">
          Your expert AI psychology assistant built by Clinical Psychologist Sehar Faiz. Evidence-based, accurate, and ready to help students, professionals, and researchers explore the world of psychology.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => sendMessage(s)}
              className="p-3.5 rounded-xl border border-border bg-card hover:bg-muted text-sm text-left transition-colors group"
            >
              <div className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="text-muted-foreground group-hover:text-foreground transition-colors leading-relaxed">{s}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
