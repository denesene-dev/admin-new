import '@/styles/globals.css'

import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import { NextUIProvider, createTheme } from '@nextui-org/react'
import { ThemeProvider } from 'next-themes'
import Layout from '@/components/layout'

import ProgressBar from 'nextjs-progressbar'
import { useRouter } from 'next/router'
//import { useEffect } from 'react'
import useDarkMode from '@/hooks/useDarkMode'

import {
  ThemeProvider as MdThemeProvider,
  createTheme as mdCreateTheme
} from '@mui/material/styles'

export default function App({ Component, pageProps }) {
  const router = useRouter()
  const isDark = useDarkMode()

  const lightTheme = createTheme({
    type: 'light',
    theme: {
      colors: {}
    }
  })

  const darkTheme = createTheme({
    type: 'dark',
    theme: {
      colors: {}
    }
  })

  const mdTheme = mdCreateTheme({
    palette: {
      mode: isDark ? 'dark' : 'light'
    }
  })

  const BaseAppLayout = ({ children }) => (
    <>
      <ProgressBar color={isDark ? '#fff' : '#000'} />
      <ToastContainer position="top-right" />
      {children}
    </>
  )

  if (router?.pathname === '/login') {
    return (
      <BaseAppLayout>
        <Component {...pageProps} />
      </BaseAppLayout>
    )
  }

  /* useEffect(() => {
    let interval = setInterval(() => {
      let sidebar = document.getElementById('sidebar')
      sidebar.classList[
        document.documentElement.classList.contains('dark-theme')
          ? 'add'
          : 'remove'
      ]('dark-sidebar')
    }, 1000)

    return () => clearInterval(interval)
  }) */

  return (
    <BaseAppLayout>
      <ThemeProvider
        defaultTheme="system"
        attribute="class"
        value={{
          light: lightTheme.className,
          dark: darkTheme.className
        }}
      >
        <MdThemeProvider theme={mdTheme}>
          <NextUIProvider>
            <Layout>
              <Component {...pageProps} />
            </Layout>
          </NextUIProvider>
        </MdThemeProvider>
      </ThemeProvider>
    </BaseAppLayout>
  )
}
