import * as React from 'react'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'
import { dotnetFetcher } from '@/utils'
import axios from 'axios'
import Image from 'next/image'
import { Text } from '@nextui-org/react'

function Tickets() {
  const router = useRouter()
  const [flow, setFlow] = React.useState([])

  const getSingle = React.useCallback(async (signal) => {
    try {
      const ticketId = router.query.ticketId

      if (typeof ticketId !== 'undefined') {
        const { data } = await dotnetFetcher.get(`/ticket/flow/${ticketId}`, {
          signal
        })
        setFlow(data)
      }
    } catch (error) {
      if (!axios.isCancel(error)) {
        console.error(error)
      }
    }
  }, [])

  React.useEffect(() => {
    const controller = new AbortController()
    getSingle(controller.signal)
    return () => {
      controller.abort()
    }
  }, [])

  return (
    <Container title="Üye Destek Talebi">
      <Head>
        <title>Üye Destek Talebi</title>
      </Head>

      <div className="grid grid-cols-2 gap-8">
        {flow.length === 0 ? (
          <>Henüz yanıt vermediniz.</>
        ) : (
          <div className="w-full">
            <Text h3>Konuşma Geçmişi</Text>
            <Text p>
              Destek talebine ait konuşma geçmişi aşağıda gösterilmektedir,
              biletin durumunu değiştirebilir veya bilete yanıt
              oluşturabilirsiniz.
            </Text>

            {flow.map((message) => (
              <div
                className={`
              chat-box ${message.senderId === 1 ? 'right' : 'left'}
            `}
                key={message.response_id}
              >
                <div className="header">
                  {message.senderId === 1 && (
                    <>
                      <Image
                        src="/images/whitelogobutton.svg"
                        alt="logo"
                        width={30}
                        height={30}
                      />
                    </>
                  )}

                  <span
                    className="tracking-tighter text-sm font-semibold text-[var(--color)]/80"
                    style={{
                      '--color': message.senderId === 1 ? '#fff' : '#000'
                    }}
                  >
                    DNSN - {message.senderId === 1 ? 'ADMIN' : 'ÜYE'}
                  </span>
                </div>

                {message.answer}
              </div>
            ))}
          </div>
        )}

        <div>side panel</div>
      </div>
    </Container>
  )
}

export default Tickets
