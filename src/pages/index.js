import * as React from 'react'
import Head from 'next/head'
import { Button, Text } from '@nextui-org/react'
import Image from 'next/image'
import { checkCookie } from '@/utils'
import { useSidebarStore } from '@/store'
import { IoIosCloseCircleOutline } from 'react-icons/io'
import ProductCategory from '@/components/custom/ProductCategory'

const helpers = [
  {
    icon: 'adminsettings.svg',
    name: 'Kullanıcı Ayarları',
    sidebarButtonId: 1
  },
  {
    icon: 'customersettings.svg',
    name: 'Müşteri Yönetimi',
    sidebarButtonId: 5
  },
  {
    icon: 'websitesettings.svg',
    name: 'Site Yönetimi',
    sidebarButtonId: 21
  },
  {
    icon: 'boxsettings.svg',
    name: 'DNSN Kutu',
    sidebarButtonId: 30
  },
  {
    icon: 'membersettings.svg',
    name: 'Üye Yönetimi',
    sidebarButtonId: 38
  },
  {
    icon: 'stocksettings.svg',
    name: 'Operasyon Yönetimi',
    sidebarButtonId: 42
  }
]

export default function Home() {
  const { filter, toggle, reset } = useSidebarStore()

  return (
    <React.Fragment>
      <Head>
        <title>DNSN ADMIN</title>
      </Head>

      <ProductCategory productId={1078} />

      <div className="relative flex items-center justify-center w-full h-full">
        <div className="gradient-wrapper">
          <div className="bg-gradient" />
        </div>

        <div className="max-w-4xl flex items-center justify-center flex-col h-full gap-6 -mt-20">
          <div className="pb-6 text-center">
            <svg
              width="65"
              height="65"
              viewBox="0 0 92 92"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="2.12132"
                y="45.9619"
                width="62"
                height="62"
                transform="rotate(-45 2.12132 45.9619)"
                stroke="#7408A6"
                stroke-width="3"
              />
              <path
                d="M63.3553 28L28 63.3553"
                stroke="#7408A6"
                stroke-width="3"
                strokeLinecap="round"
              />
              <path
                d="M63.3553 63.3553L28 28"
                stroke="#7408A6"
                stroke-width="3"
                strokeLinecap="round"
              />
              <path
                d="M39.494 30V17.4H45.218C46.586 17.4 47.792 17.664 48.836 18.192C49.88 18.708 50.696 19.434 51.284 20.37C51.872 21.306 52.166 22.416 52.166 23.7C52.166 24.972 51.872 26.082 51.284 27.03C50.696 27.966 49.88 28.698 48.836 29.226C47.792 29.742 46.586 30 45.218 30H39.494ZM42.41 27.606H45.074C45.914 27.606 46.64 27.45 47.252 27.138C47.876 26.814 48.356 26.358 48.692 25.77C49.04 25.182 49.214 24.492 49.214 23.7C49.214 22.896 49.04 22.206 48.692 21.63C48.356 21.042 47.876 20.592 47.252 20.28C46.64 19.956 45.914 19.794 45.074 19.794H42.41V27.606Z"
                fill="#7408A6"
              />
              <path
                d="M60.494 52V39.4H62.906L70.34 48.472H69.17V39.4H72.05V52H69.656L62.204 42.928H63.374V52H60.494Z"
                fill="#7408A6"
              />
              <path
                d="M19.494 52V39.4H21.906L29.34 48.472H28.17V39.4H31.05V52H28.656L21.204 42.928H22.374V52H19.494Z"
                fill="#7408A6"
              />
              <path
                d="M45.634 72.216C44.626 72.216 43.66 72.084 42.736 71.82C41.812 71.544 41.068 71.19 40.504 70.758L41.494 68.562C42.034 68.946 42.67 69.264 43.402 69.516C44.146 69.756 44.896 69.876 45.652 69.876C46.228 69.876 46.69 69.822 47.038 69.714C47.398 69.594 47.662 69.432 47.83 69.228C47.998 69.024 48.082 68.79 48.082 68.526C48.082 68.19 47.95 67.926 47.686 67.734C47.422 67.53 47.074 67.368 46.642 67.248C46.21 67.116 45.73 66.996 45.202 66.888C44.686 66.768 44.164 66.624 43.636 66.456C43.12 66.288 42.646 66.072 42.214 65.808C41.782 65.544 41.428 65.196 41.152 64.764C40.888 64.332 40.756 63.78 40.756 63.108C40.756 62.388 40.948 61.734 41.332 61.146C41.728 60.546 42.316 60.072 43.096 59.724C43.888 59.364 44.878 59.184 46.066 59.184C46.858 59.184 47.638 59.28 48.406 59.472C49.174 59.652 49.852 59.928 50.44 60.3L49.54 62.514C48.952 62.178 48.364 61.932 47.776 61.776C47.188 61.608 46.612 61.524 46.048 61.524C45.484 61.524 45.022 61.59 44.662 61.722C44.302 61.854 44.044 62.028 43.888 62.244C43.732 62.448 43.654 62.688 43.654 62.964C43.654 63.288 43.786 63.552 44.05 63.756C44.314 63.948 44.662 64.104 45.094 64.224C45.526 64.344 46 64.464 46.516 64.584C47.044 64.704 47.566 64.842 48.082 64.998C48.61 65.154 49.09 65.364 49.522 65.628C49.954 65.892 50.302 66.24 50.566 66.672C50.842 67.104 50.98 67.65 50.98 68.31C50.98 69.018 50.782 69.666 50.386 70.254C49.99 70.842 49.396 71.316 48.604 71.676C47.824 72.036 46.834 72.216 45.634 72.216Z"
                fill="#7408A6"
              />
            </svg>

            <Text
              h2
              className="leading-8 text-center text-slate-800 dark:text-white mb-4 mt-2"
            >
              Admin Paneline Hoş Geldiniz!
            </Text>

            <Text
              p
              css={{ mw: '700px', p: '$1' }}
              className="text-slate-700 font-medium dark:text-slate-500"
            >
              Panel üzerinden aşağıda listelenen işlemleri hızlı ve güvenli bir
              şekilde gerçekleştirebilirsiniz.
            </Text>
          </div>

          <div className="_grid-home flex-[1] max-h-[400px]">
            {helpers.map((state, i) => (
              <div
                className="flex items-center justify-center"
                onClick={() => toggle(state.sidebarButtonId)}
                key={i}
              >
                <div
                  className={`
                cursor-pointer select-none grid-card dark:bg-black/50 transition-all duration-300 m-6 p-5 rounded-3xl w-full
                ${filter.includes(state.sidebarButtonId) ? 'active' : ''}
                `}
                >
                  <div className="inline-flex flex-col gap-2 w-full items-center justify-center">
                    <Image
                      width={76}
                      height={76}
                      alt="image"
                      src={'/images/' + state.icon}
                    />
                    <Text
                      b
                      size={17}
                      css={{ ta: 'center' }}
                      className="tracking-tighter"
                    >
                      {state.name}
                    </Text>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center py-2 w-full">
            <Button
              auto
              color="secondary"
              style={{
                scale: filter.length > 0 ? '1' : '0',
                transition: '.15s scale ease-in-out'
              }}
              onPress={reset}
              icon={<IoIosCloseCircleOutline size={18} />}
              rounded
              bordered
              size="sm"
            >
              Filtreyi Sıfırla
            </Button>
          </div>
        </div>
      </div>
    </React.Fragment>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  return { props: {} }
}
