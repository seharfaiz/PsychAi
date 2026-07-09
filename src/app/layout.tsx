// PsycheAI - Root Layout

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { Toaster } from '@/components/ui/Toaster'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'PsycheAI — Expert Psychology Assistant',
  description: 'Evidence-based AI psychology assistant for students, professionals and researchers.',
  keywords: ['psychology', 'AI', 'mental health', 'CBT', 'therapy', 'education'],
  authors: [{ name: 'PsycheAI' }],
  openGraph: {
    title: 'PsycheAI — Expert Psychology Assistant',
    description: 'Evidence-based AI psychology assistant',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
