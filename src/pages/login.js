import { Fragment, useState } from 'react'
import Link from 'next/link'
import { useCookies } from 'react-cookie'
import { toast } from 'react-toastify'
import Image from 'next/image'
import Head from 'next/head'

import {
  $fetch,
  checkCookie,
  decryptData,
  dotnetFetcher,
  encryptData
} from '@/utils'

import { Button, TextField } from '@mui/material'
import AccountIcon from '@mui/icons-material/AccountCircle'
import PasswordIcon from '@mui/icons-material/KeyRounded'
import InputAdornment from '@mui/material/InputAdornment'
import LinearProgress from '@mui/material/LinearProgress'
import styles from '@/styles/login.module.css'
import { useRouter } from 'next/router'
import axios from 'axios'

export default function LoginPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [cookies, setCookie] = useCookies(['adminUser'])

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)

    try {
      const res = await $fetch(
        `DoUserLogin/${username}/${password}`,
        'post',
        'login'
      )

      if (typeof res !== 'undefined') {
        const { data, status } = await axios.post(
          'https://dene-sene.net/api/GetUser',
          {
            username,
            password
          }
        )

        if (!data.isAccepted && status !== 200) {
          throw new Error(data.displayMessage ?? 'Bir sorun oluştu!')
        }

        let isUserDataStored = encryptData('Secure--user-data', data.data)

        if (!isUserDataStored)
          throw new Error('Kullanıcı verisi kaydedilirken bir sorun oluştu.')

        const { UserId } = decryptData('Secure--user-data')

        const { data: loginV2Reponse } = await dotnetFetcher.post(
          '/auth/login-v2',
          {
            authenticatedUserId: UserId
          }
        )

        localStorage.setItem('apiToken-v2', loginV2Reponse.accessToken)

        setCookie('adminUser', res, {
          path: '/',
          maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })
        setLoading(false)
        router.push('/')
        return
      }
    } catch (error) {
      toast.error(error.message)
    }

    setPassword('')
    setLoading(false)
  }

  return (
    <Fragment>
      <Head>
        <title key="page-title">DNSN ADMIN</title>
      </Head>
      <div
        className={`h-screen w-full flex items-center justify-center ${styles['animated-bg']} overflow-hidden`}
      >
        <div className="fixed top-0 left-0 w-full h-full z-10"></div>
        <div
          className="fixed bottom-[120px] -right-14 text-xs text-white/60 font-semibold tracking-widest"
          style={{
            transform: 'rotate(90deg)'
          }}
        >
          DNSN ADMIN | GİRİŞ YAP
        </div>
        <div
          className={`${
            loading ? styles.loading : ''
          } bg-white/95 p-10 sm:rounded-3xl w-full sm:w-[384px] h-full sm:h-auto shadow-2xl z-[99] relative overflow-hidden transition-all`}
          id="animated-bg"
        >
          {loading && (
            <>
              <div className="absolute top-0 left-0 w-full">
                <LinearProgress />
              </div>
              <div className="w-full h-full absolute z-[98] cursor-not-allowed top-0 left-0" />
            </>
          )}
          <div className="py-4 mb-4 flex items-center justify-center flex-col gap-4">
            <Link href="https://dene-sene.com">
              <Image
                src="/logo.png"
                alt="app_logo"
                width={100}
                height={100}
                priority={true}
              />
            </Link>
            <h1 className="text-slate-900 font-bold text-2xl tracking-tighter">
              Admin Girişi
            </h1>
            <p className="text-slate-700 text-center text-sm font-medium">
              Kullanıcı adınız ve şifrenizi kullanarak admin paneline
              erişebilirsiniz.
            </p>
          </div>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label
              htmlFor="username"
              className="relative rounded-lg overflow-hidden"
            >
              <div
                className={`${styles['animated-bg']} w-full h-full absolute top-0 left-0 z-99 opacity-20 pointer-events-none`}
              />
              <TextField
                id="username"
                label="Admin ID"
                value={username}
                color="secondary"
                onChange={(e) => setUsername(e.target.value)}
                variant="filled"
                autoComplete="off"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <AccountIcon />
                    </InputAdornment>
                  )
                }}
                fullWidth
              />
            </label>
            <label
              htmlFor="password"
              className="relative rounded-lg overflow-hidden"
            >
              <div
                className={`${styles['animated-bg']} w-full h-full absolute top-0 left-0 z-99 opacity-20 pointer-events-none`}
              />
              <TextField
                id="password"
                label="Şifreniz"
                value={password}
                color="secondary"
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                variant="filled"
                autoComplete="off"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <PasswordIcon />
                    </InputAdornment>
                  )
                }}
                fullWidth
              />
            </label>
            <Button
              type="submit"
              className="hover:bg-white bg-[#7408a6] hover:text-[#7408a6] font-semibold text-white py-2 px-4 border-2 border-solid rounded-xl border-[#7408a6] disabled:border-transparent disabled:text-[#7408a620] disabled:bg-[#7408a610]"
              disabled={!username || !password}
            >
              GİRİŞ YAP
            </Button>
          </form>
          <p className="mt-4 text-slate-500 text-xs font-medium">
            &copy; {new Date().getFullYear()} - Tüm Hakları Saklıdır.
          </p>
        </div>
      </div>
    </Fragment>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx, false)
  return { props: {} }
}
