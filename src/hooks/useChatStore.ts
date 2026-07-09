'use client'

// PsycheAI - Global Chat State (Zustand)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Message, Conversation, AIProvider } from '@/types'

interface ChatStore {
  messages: Message[]
  conversations: Conversation[]
  currentConversationId: string | null
  isStreaming: boolean
  isLoading: boolean
  provider: AIProvider
  error: string | null

  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  updateLastMessage: (content: string) => void
  setConversations: (conversations: Conversation[]) => void
  setCurrentConversationId: (id: string | null) => void
  setIsStreaming: (v: boolean) => void
  setIsLoading: (v: boolean) => void
  setProvider: (provider: AIProvider) => void
  setError: (error: string | null) => void
  clearMessages: () => void
  loadConversation: (id: string) => Promise<void>
  sendMessage: (content: string, router?: any) => Promise<void>
  startNewChat: () => void
  deleteConversation: (id: string) => Promise<void>
  renameConversation: (id: string, title: string) => Promise<void>
  togglePin: (id: string, isPinned: boolean) => Promise<void>
  fetchConversations: (search?: string) => Promise<void>
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      messages: [],
      conversations: [],
      currentConversationId: null,
      isStreaming: false,
      isLoading: false,
      provider: 'gemini',
      error: null,

      setMessages: (messages) => set({ messages }),
      
      addMessage: (message) => set((s) => {
        const newMessages = [...s.messages, message];
        const newConversations = s.conversations.map(c => 
          c.id === s.currentConversationId ? { ...c, messages: newMessages, updatedAt: new Date() } : c
        );
        return { messages: newMessages, conversations: newConversations };
      }),
      
      updateLastMessage: (content) => set((s) => {
        const messages = [...s.messages]
        const last = messages[messages.length - 1]
        if (last?.role === 'assistant') {
          messages[messages.length - 1] = { ...last, content }
        }
        const newConversations = s.conversations.map(c => 
          c.id === s.currentConversationId ? { ...c, messages, updatedAt: new Date() } : c
        );
        return { messages, conversations: newConversations }
      }),
      
      setConversations: (conversations) => set({ conversations }),
      setCurrentConversationId: (id) => set({ currentConversationId: id }),
      setIsStreaming: (isStreaming) => set({ isStreaming }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setProvider: (provider) => set({ provider }),
      setError: (error) => set({ error }),
      clearMessages: () => set({ messages: [] }),

      startNewChat: () => {
        set({ messages: [], currentConversationId: null, error: null })
      },

      loadConversation: async (id: string) => {
        set({ isLoading: true, error: null })
        const conversation = get().conversations.find(c => c.id === id);
        if (conversation) {
          set({
            messages: conversation.messages || [],
            currentConversationId: id,
            isLoading: false,
          })
        } else {
          set({ error: 'Failed to load conversation', isLoading: false })
        }
      },

      sendMessage: async (content: string, router?: any) => {
        const { currentConversationId, provider, messages, conversations } = get()
        if (!content.trim()) return

        let convId = currentConversationId;
        
        // Create conversation if it doesn't exist
        if (!convId) {
          convId = crypto.randomUUID();
          const newConv: Conversation = {
            id: convId,
            userId: 'local-user',
            title: content.slice(0, 30) + (content.length > 30 ? '...' : ''),
            isPinned: false,
            isDeleted: false,
            messages: [],
            createdAt: new Date(),
            updatedAt: new Date()
          };
          set(s => ({ 
            conversations: [newConv, ...s.conversations],
            currentConversationId: convId
          }));
          if (router) {
             // Let the router know asynchronously
             setTimeout(() => router.push(`/chat/${convId}`), 0);
          }
        }

        const userMessage: Message = {
          id: crypto.randomUUID(),
          conversationId: convId || '',
          role: 'user',
          content,
          createdAt: new Date(),
        }

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          conversationId: convId || '',
          role: 'assistant',
          content: '',
          createdAt: new Date(),
        }

        set((s) => {
          const newMessages = [...s.messages, userMessage, assistantMessage];
          const newConversations = s.conversations.map(c => 
            c.id === convId ? { ...c, messages: newMessages, updatedAt: new Date() } : c
          );
          return {
            messages: newMessages,
            conversations: newConversations,
            isStreaming: true,
            error: null,
          }
        })

        try {
          // Send all context messages to the API
          const requestMessages = [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          }));

          const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              messages: requestMessages, 
              provider 
            }),
          })

          if (!res.ok) throw new Error('Failed to send message')

          const reader = res.body?.getReader()
          const decoder = new TextDecoder()
          let accumulatedContent = ''

          if (!reader) throw new Error('No stream reader')

          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value)
            const lines = chunk.split('\n')

            for (const line of lines) {
              if (!line.startsWith('data: ')) continue
              try {
                const data = JSON.parse(line.slice(6))

                if (data.type === 'text') {
                  accumulatedContent += data.content
                  get().updateLastMessage(accumulatedContent)
                } else if (data.type === 'error') {
                  set((s) => {
                    const msgs = [...s.messages]
                    const last = msgs[msgs.length - 1]
                    if (last.role === 'assistant') {
                      msgs[msgs.length - 1] = { ...last, content: data.error, isError: true }
                    }
                    return { messages: msgs }
                  })
                }
              } catch {}
            }
          }
        } catch (err) {
          set((s) => {
            const msgs = [...s.messages]
            const last = msgs[msgs.length - 1]
            if (last.role === 'assistant') {
              msgs[msgs.length - 1] = {
                ...last,
                content: 'Something went wrong. Please try again.',
                isError: true,
              }
            }
            return { messages: msgs }
          })
        } finally {
          set({ isStreaming: false })
        }
      },

      fetchConversations: async (search?: string) => {
        // Local search filter could be implemented here
        // For local-first, the UI usually just renders the persisted `conversations`.
      },

      deleteConversation: async (id: string) => {
        set((s) => ({ 
          conversations: s.conversations.filter(c => c.id !== id) 
        }))
        if (get().currentConversationId === id) get().startNewChat()
      },

      renameConversation: async (id: string, title: string) => {
        set((s) => ({
          conversations: s.conversations.map(c => c.id === id ? { ...c, title } : c)
        }))
      },

      togglePin: async (id: string, isPinned: boolean) => {
        set((s) => ({
          conversations: s.conversations.map(c => c.id === id ? { ...c, isPinned } : c)
        }))
      },
    }),
    {
      name: 'psyche-ai-chat-store',
      partialize: (state) => ({ 
        conversations: state.conversations,
        provider: state.provider 
      }),
    }
  )
)
