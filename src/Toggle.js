import { useState } from 'react'
import { useTheme } from 'next-themes'

const Toggle = () => {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  // Next.js `useTheme` hook'u, client-side'da çalışır, bu nedenle `mounted` durumu ile kontrol ediyoruz.
  useState(() => setMounted(true))

  if (!mounted) return null

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <button onClick={toggleTheme}>
      {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
    </button>
  )
}

export default Toggle
