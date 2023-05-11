import { Fragment, useState } from 'react'
import Link from 'next/link'
import { useCookies } from 'react-cookie'
import { toast } from 'react-toastify'
import Image from 'next/image'
import Head from 'next/head'
import { $fetch, checkCookie } from '@/utils'

import { Button, TextField } from '@mui/material'
import AccountIcon from '@mui/icons-material/AccountCircle'
import PasswordIcon from '@mui/icons-material/KeyRounded'
import BackIcon from '@mui/icons-material/ArrowBackIos'
import InputAdornment from '@mui/material/InputAdornment'
import LinearProgress from '@mui/material/LinearProgress'
import styles from '@/styles/login.module.css'
import { useRouter } from 'next/router'

export default function LoginPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [cookies, setCookie] = useCookies(['adminUser'])

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)

    const res = await $fetch(
      `DoUserLogin/${username}/${password}`,
      'post',
      'login'
    )

    if (typeof res !== 'undefined') {
      setCookie('adminUser', res, {
        path: '/'
      })
      setLoading(false)
      router.push('/')
      return
    }

    setPassword('')
    setLoading(false)
  }

  const goHomeAction = (e) => {
    const { adminUser } = cookies

    if (!adminUser) {
      e.preventDefault()
      toast('Lütfen önce giriş yapın!')
    }
  }

  return (
    <Fragment>
      <Head>
        <title key="page-title">DNSN ADMIN</title>
      </Head>
      <div
        className={`h-screen w-full flex items-center justify-center ${styles['animated-bg']} overflow-hidden`}
      >
        <div className="fixed top-0 left-0 bg-black/10 w-full h-full z-10"></div>
        <div className="fixed top-0 left-0 z-20 w-full flex items-start justify-start p-4">
          <Link
            href="/"
            className="text-white/70 transition-colors hover:text-white/90 leading-6 text-[15px] inline-flex items-center justify-center"
            onClick={goHomeAction}
          >
            <BackIcon className="text-[15px] mr-2" />
            <span className="underline tracking-tigher">Ana Sayfaya Dön</span>
          </Link>
        </div>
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
          } bg-white/90 p-10 rounded w-[384px] shadow-2xl z-[99] relative overflow-hidden transition-all`}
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
            <Image
              src="/logo.png"
              alt="app_logo"
              width={120}
              height={120}
              priority={true}
            />
            <h1 className="text-slate-900 font-bold text-2xl tracking-tighter">
              Admin Girişi
            </h1>
            <p className="text-slate-700 text-center text-xs">
              Kullanıcı adınız ve şifrenizi kullanarak admin paneline
              erişebilirsiniz.
            </p>
          </div>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label
              htmlFor="username"
              className="relative rounded-t overflow-hidden"
            >
              <div
                className={`${styles['animated-bg']} w-full h-full absolute top-0 left-0 z-99 opacity-10 pointer-events-none`}
              ></div>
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
              className="relative rounded-t overflow-hidden"
            >
              <div
                className={`${styles['animated-bg']} w-full h-full absolute top-0 left-0 z-99 opacity-10 pointer-events-none`}
              ></div>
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
              color="secondary"
              variant="contained"
              disabled={!username || !password}
            >
              Giriş Yap
            </Button>
          </form>
          <p className="mt-4 text-slate-600 text-xs">
            &copy; {new Date().getFullYear()} - Tüm Hakları Saklıdır.
          </p>
        </div>
      </div>
    </Fragment>
  )
}

export async function getServerSideProps(ctx) {
  return checkCookie(ctx, false)
}
