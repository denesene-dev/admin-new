import * as React from 'react'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'
import { dotnetFetcher } from '@/utils'
import axios from 'axios'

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

      {flow.length === 0 ? (
        <>Henüz yanıt vermediniz.</>
      ) : (
        <div>
          <ul className="flex flex-col gap-3 max-w-xl">
            {flow.map((bubble) => (
              <li
                key={bubble.response_id}
                className="bordered bg-slate-100 px-4 py-3 rounded-2xl max-w-[55%] overflow-hidden"
                style={
                  bubble.senderId === 1
                    ? {
                        color: '#015301',
                        background: '#d7ffd7',
                        borderColor: '#015301',
                        marginLeft: 'auto'
                      }
                    : undefined
                }
              >
                {bubble.senderId === 1
                  ? 'Siz: ' + bubble.answer
                  : bubble.answer}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  )
}

export default Tickets
