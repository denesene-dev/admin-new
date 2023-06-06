import * as React from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { checkCookie } from '@/utils'
import { Text } from '@nextui-org/react'
import Image from 'next/image'

export default function Home() {
  const helpers = [
    {
      icon: 'adminsettings.svg',
      name: 'Kullanıcı Ayarları',
      url: '/'
    },
    {
      icon: 'websitesettings.svg',
      name: 'Site Yönetimi',
      url: '/'
    },
    {
      icon: 'customersettings.svg',
      name: 'Müşteri Yönetimi',
      url: '/'
    },
    {
      icon: 'membersettings.svg',
      name: 'Üye Yönetimi',
      url: '/'
    },
    {
      icon: 'boxsettings.svg',
      name: 'DNSN Kutu',
      url: '/'
    },
    {
      icon: 'stocksettings.svg',
      name: 'Operasyon Yönetimi',
      url: '/'
    }
  ]

  return (
    <React.Fragment>
      <Head>
        <title>DNSN ADMIN</title>
      </Head>
      <div className="relative flex items-center justify-center w-full h-full">
        <div className="max-w-4xl mt-24 flex flex-col h-full gap-6">
          <Text h2 css={{ ta: 'center' }}>
            Admin Paneline Hoş Geldiniz!
          </Text>
          <div className="rounded-3xl _grid-home flex-[1] max-h-[400px]">
            {helpers.map((state, i) => (
              <div className="flex items-center justify-center" key={i}>
                <Link
                  href={state.url}
                  style={{ color: 'inherit' }}
                  className="zoom-in transition-all duration-300 m-6 p-4 rounded-3xl w-full"
                >
                  <div className="inline-flex flex-col gap-2 w-full items-center justify-center">
                    <Image
                      width={85}
                      height={85}
                      alt="image"
                      src={'/images/' + state.icon}
                    />
                    <Text b size={16} css={{ ta: 'center' }}>
                      {state.name}
                    </Text>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </React.Fragment>
  )
}

export async function getServerSideProps(ctx) {
  return checkCookie(ctx)
}
