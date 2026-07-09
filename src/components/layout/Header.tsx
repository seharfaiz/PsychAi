'use client'

import { useState, useEffect } from 'react'

import { Menu, Sun, Moon, Settings, Brain } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useChatStore } from '@/hooks/useChatStore'

interface HeaderProps {
  onToggleSidebar: () => void
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const { theme, setTheme } = useTheme()
  const { provider, setProvider } = useChatStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <Menu className="w-4 h-4 text-muted-foreground" />
        </button>
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <span className="font-semibold text-sm hidden sm:block">PsycheAI</span>
          <span className="text-sm text-primary hidden sm:block font-bold tracking-tight ml-1">By Sehar Faiz</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Provider Selector */}
        <select
          value={provider}
          onChange={e => setProvider(e.target.value as any)}
          className="text-xs bg-muted border border-border rounded-lg px-2 py-1.5 outline-none cursor-pointer hover:bg-muted/80 transition-colors"
        >
          <option value="anthropic">Claude</option>
          <option value="openai">GPT-4o</option>
          <option value="gemini">Gemini</option>
        </select>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          {mounted ? (
            theme === 'dark'
              ? <Sun className="w-4 h-4 text-muted-foreground" />
              : <Moon className="w-4 h-4 text-muted-foreground" />
          ) : (
            <div className="w-4 h-4" />
          )}
        </button>

        {/* Settings */}
        <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
          <Settings className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </header>
  )
}
