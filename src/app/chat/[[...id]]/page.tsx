'use client'

import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { ChatLayout } from '@/components/layout/ChatLayout'
import { ChatMessages } from '@/components/chat/ChatMessages'
import { ChatInput } from '@/components/chat/ChatInput'
import { useChatStore } from '@/hooks/useChatStore'

export default function ChatPage() {
  const params = useParams()
  const conversationId = Array.isArray(params?.id) ? params.id[0] : params?.id as string | undefined
  const { loadConversation, currentConversationId } = useChatStore()

  useEffect(() => {
    if (conversationId && conversationId !== currentConversationId) {
      loadConversation(conversationId)
    }
  }, [conversationId])

  return (
    <ChatLayout>
      <div className="flex flex-col h-full">
        <ChatMessages />
        <ChatInput />
      </div>
    </ChatLayout>
  )
}
