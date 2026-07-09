'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Pin, Trash2, Edit2, ChevronLeft, Brain, MessageSquare } from 'lucide-react'
import { useChatStore } from '@/hooks/useChatStore'
import { cn } from '@/lib/utils'

interface SidebarProps {
  open: boolean
  onToggle: () => void
}

export function Sidebar({ open, onToggle }: SidebarProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')

  const {
    conversations, currentConversationId,
    startNewChat, loadConversation,
    deleteConversation, renameConversation, togglePin,
    fetchConversations,
  } = useChatStore()

  const filtered = conversations.filter(c =>
    !search || c.title.toLowerCase().includes(search.toLowerCase())
  )

  const pinned = filtered.filter(c => c.isPinned)
  const recent = filtered.filter(c => !c.isPinned)

  const handleSearch = (v: string) => {
    setSearch(v)
    if (v) fetchConversations(v)
    else fetchConversations()
  }

  const handleRename = async (id: string) => {
    if (editTitle.trim()) await renameConversation(id, editTitle.trim())
    setEditingId(null)
  }

  return (
    <aside className={cn(
      "flex flex-col h-full bg-card border-r border-border transition-all duration-300 shrink-0",
      open ? "w-[260px]" : "w-0 overflow-hidden"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <span className="font-semibold text-sm">PsycheAI</span>
        </div>
        <button onClick={onToggle} className="p-1 rounded hover:bg-muted transition-colors">
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* New Chat */}
      <div className="p-3">
        <button
          onClick={() => {
            startNewChat()
            router.push('/chat')
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search conversations..."
            className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {pinned.length > 0 && (
          <>
            <p className="text-xs text-muted-foreground px-2 py-1 font-medium">Pinned</p>
            {pinned.map(c => (
              <ConversationItem
                key={c.id}
                conversation={c}
                isActive={c.id === currentConversationId}
                isEditing={editingId === c.id}
                editTitle={editTitle}
                onSelect={() => router.push(`/chat/${c.id}`)}
                onEdit={() => { setEditingId(c.id); setEditTitle(c.title) }}
                onRename={() => handleRename(c.id)}
                onEditChange={setEditTitle}
                onDelete={() => deleteConversation(c.id)}
                onTogglePin={() => togglePin(c.id, !c.isPinned)}
              />
            ))}
            <div className="h-px bg-border mx-2 my-1" />
          </>
        )}

        {recent.length > 0 && (
          <>
            {pinned.length > 0 && <p className="text-xs text-muted-foreground px-2 py-1 font-medium">Recent</p>}
            {recent.map(c => (
              <ConversationItem
                key={c.id}
                conversation={c}
                isActive={c.id === currentConversationId}
                isEditing={editingId === c.id}
                editTitle={editTitle}
                onSelect={() => router.push(`/chat/${c.id}`)}
                onEdit={() => { setEditingId(c.id); setEditTitle(c.title) }}
                onRename={() => handleRename(c.id)}
                onEditChange={setEditTitle}
                onDelete={() => deleteConversation(c.id)}
                onTogglePin={() => togglePin(c.id, !c.isPinned)}
              />
            ))}
          </>
        )}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
            <MessageSquare className="w-8 h-8 mb-2 opacity-30" />
            <p className="text-xs">{search ? 'No results found' : 'No conversations yet'}</p>
          </div>
        )}
      </div>
    </aside>
  )
}

function ConversationItem({
  conversation, isActive, isEditing, editTitle,
  onSelect, onEdit, onRename, onEditChange, onDelete, onTogglePin
}: any) {
  return (
    <div
      className={cn(
        "group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors",
        isActive ? "bg-accent" : "hover:bg-muted"
      )}
      onClick={onSelect}
    >
      {isEditing ? (
        <input
          autoFocus
          value={editTitle}
          onChange={e => onEditChange(e.target.value)}
          onBlur={onRename}
          onKeyDown={e => { if (e.key === 'Enter') onRename(); if (e.key === 'Escape') onEditChange('') }}
          className="flex-1 bg-transparent text-sm outline-none border-b border-primary"
          onClick={e => e.stopPropagation()}
        />
      ) : (
        <span className="flex-1 text-sm truncate">{conversation.title}</span>
      )}

      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button
          onClick={e => { e.stopPropagation(); onTogglePin() }}
          className="p-1 rounded hover:bg-background transition-colors"
          title={conversation.isPinned ? 'Unpin' : 'Pin'}
        >
          <Pin className={cn("w-3 h-3", conversation.isPinned ? "text-primary fill-primary" : "text-muted-foreground")} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); onEdit() }}
          className="p-1 rounded hover:bg-background transition-colors"
        >
          <Edit2 className="w-3 h-3 text-muted-foreground" />
        </button>
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="p-1 rounded hover:bg-background transition-colors"
        >
          <Trash2 className="w-3 h-3 text-destructive" />
        </button>
      </div>
    </div>
  )
}
