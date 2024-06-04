import * as React from 'react'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'
import { dotnetFetcher, getDays } from '@/utils'
import axios from 'axios'
import Image from 'next/image'
import { Badge, Button, Text } from '@nextui-org/react'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import { Textarea } from '@nextui-org/react'
import { toast } from 'react-toastify'
import { statuses } from '@/pages/uye-yonetimi/destek-talepleri/index'
import { Alert } from '@mui/material'

function Tickets() {
  const router = useRouter()
  const [flow, setFlow] = React.useState([])
  const [statusId, setStatusId] = React.useState('')
  const [adminReply, setAdminReply] = React.useState('')
  const [details, setDetails] = React.useState(null)

  const handleChange = (event) => {
    setStatusId(event.target.value)
  }

  const getSingle = React.useCallback(
    async (signal) => {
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
    },
    [router]
  )

  React.useEffect(() => {
    const controller = new AbortController()

    getSingle(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  React.useEffect(() => {
    const ticketId = router.query.ticketId
    if (ticketId) {
      dotnetFetcher.get(`/ticket/getOne/${ticketId}`).then((res) => {
        if (typeof res !== 'undefined') {
          let ticketDetails = res.data

          dotnetFetcher
            .get(`/GetMemberBasicData/${ticketDetails.member_id}`)
            .then((res) => {
              ticketDetails.user = res.data

              setDetails(ticketDetails)
            })
        }
      })
    }
  }, [router])

  const handlePress = React.useCallback(async () => {
    // Change ticket's status id.
    try {
      const ticketId = router.query.ticketId

      if (statusId) {
        await dotnetFetcher.put('/ticket/updateStatusId', {
          statusId: Number(statusId),
          ticketId: '#' + ticketId
        })

        setDetails((prevState) => ({ ...prevState, status_id: statusId }))
      }

      if (adminReply) {
        await dotnetFetcher.post('/ticket/reply', {
          ticketId: '#' + ticketId,
          message: adminReply,
          isAdminAnswer: true
        })

        setFlow((prevState) => [
          ...prevState,
          {
            response_id: Math.random(),
            answer: adminReply,
            ticket_id: ticketId,
            creation_time: Date.now(),
            senderId: 1
          }
        ])
      }

      toast.success('Değişiklikler başarıyla kaydedildi!')
    } catch (e) {
      toast.error('Bir sorun oluştu!')
    }
  }, [statusId, router, adminReply])

  return (
    <Container title="Üye Destek Talebi">
      <Head>
        <title>Üye Destek Talebi</title>
      </Head>

      {details !== null && (
        <div className="flex flex-col gap-4 mb-10">
          <div className="flex items-center">
            <Badge
              color={statuses[details.status_id][0]}
              variant="flat"
              size="lg"
            >
              {statuses[details.status_id][1]}
            </Badge>

            <div className="flex gap-2 items-center">
              <Text
                span
                css={{ ml: '8px', color: '$gray900' }}
                className="font-semibold text-lg"
              >
                {details.ticket_id} {' - '}
              </Text>
              <div className="flex flex-col gap-1">
                <span className="text-slate-400 font-semibold italic text-xs">
                  {details.user.Sex === 'E' ? '♂️' : '♀️'}{' '}
                  {details.user.FullName} / {details.user.CityName}
                </span>
                <span className="text-slate-400 font-semibold italic text-xs">
                  {details.user.MobilePhone} / {details.user.EMailAddress}
                </span>
              </div>
            </div>
          </div>

          <div>
            <Text h4>{details.subject_header}</Text>
            <Text p>{details.description}</Text>
          </div>

          <Alert severity="info">
            Son Güncellenme Tarihi: {getDays(Number(details.updated_at))}
          </Alert>
        </div>
      )}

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

        <div>
          <Text h3 css={{ mb: '24px' }}>
            İşlemler
          </Text>

          {details !== null &&
          (details.status_id === 1 || details.status_id === 2) ? (
            <>
              <FormControl variant="standard" color="secondary" fullWidth>
                <InputLabel id="status-selecter">Talep Durumu</InputLabel>
                <Select
                  labelId="status-selecter"
                  value={statusId}
                  label="Talep Durumu"
                  onChange={handleChange}
                >
                  <MenuItem value={3}>Yanıtınız Bekleniyor</MenuItem>
                  <MenuItem value={4}>Çözüldü</MenuItem>
                  <MenuItem value={5}>Kapandı</MenuItem>
                </Select>
              </FormControl>

              <Textarea
                placeholder="Buraya yazın.."
                label="Yanıtınız"
                css={{ mt: '18px' }}
                color="secondary"
                maxLength={500}
                value={adminReply}
                onChange={(event) => setAdminReply(event.target.value)}
                underlined
                fullWidth
              />

              <Button
                color="secondary"
                className="mt-4 w-full"
                onPress={handlePress}
              >
                KAYDET
              </Button>
            </>
          ) : (
            <Text b>
              <i>Bu destek talebi yanıt göndermeye müsait değildir.</i>
            </Text>
          )}
        </div>
      </div>
      {details !== null && (
        <>
          <hr className="mt-4 mb-2" />
          <Text p className="py-2">
            Oluşturulma tarihi: {getDays(+details.created_at)}
          </Text>
        </>
      )}
    </Container>
  )
}

export default Tickets
