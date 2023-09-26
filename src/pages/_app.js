import '@/styles/globals.css'

import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import { NextUIProvider, createTheme } from '@nextui-org/react'
import { ThemeProvider } from 'next-themes'
import Layout from '@/components/layout'

import ProgressBar from 'nextjs-progressbar'
import { useRouter } from 'next/router'
import useDarkMode from '@/hooks/useDarkMode'
import BonusProvider from '@/context/BonusContext'

import {
  ThemeProvider as MdThemeProvider,
  createTheme as mdCreateTheme
} from '@mui/material/styles'
import { Cookies } from 'react-cookie'
import { useLayoutEffect } from 'react'

const cookies = new Cookies();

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

  useLayoutEffect(() => {
    
    if (
      router && router.pathname !== "login"
      && typeof cookies.get('adminUser') === "undefined") {
      router.push("/login");
    }

  }, [router.pathname]);

  if (router?.pathname === '/login') {
    return (
      <BaseAppLayout>
        <Component {...pageProps} />
      </BaseAppLayout>
    )
  }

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
              <BonusProvider>
                <Component {...pageProps} />
              </BonusProvider>
            </Layout>
          </NextUIProvider>
        </MdThemeProvider>
      </ThemeProvider>
    </BaseAppLayout>
  )
}
