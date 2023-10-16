import * as React from 'react'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { toast } from 'react-toastify'
import axios from 'axios'
import { dotnetFetcher, getDays } from '@/utils'
import { Table, Badge, Button } from '@nextui-org/react'
import { BsArrowRight } from 'react-icons/bs'
import { useRouter } from 'next/router'

const tableCols = [
  { name: 'ID', uid: 'id' },
  { name: 'Talep Numarası', uid: 'ticket-id' },
  { name: 'Konu Başlığı', uid: 'subject-header' },
  { name: 'Talep Durumu', uid: 'status-id' },
  { name: 'Son Değiştirilme Tarihi', uid: 'last-update-time' },
  { name: 'Aksiyonlar', uid: 'actions' }
]

const statuses = {
  1: ['primary', 'AÇIK'],
  2: ['secondary', 'İNCELENİYOR'],
  3: ['warning', 'YANIT BEKLENİYOR'],
  4: ['success', 'ÇÖZÜLDÜ'],
  5: ['error', 'KAPANDI']
}

function Tickets() {
  const [tickets, setTickets] = React.useState([])
  const router = useRouter()

  const loader = async (abortSignal) => {
    try {
      const { data } = await dotnetFetcher.get('/ticket/all', {
        signal: abortSignal
      })

      setTickets(data)
      return data
    } catch (error) {
      if (!axios.isCancel(error)) {
        toast.error('Talepler getirilirken bir sorunla karşılaştık!')
      }
    }
  }

  React.useEffect(() => {
    const requestController = new AbortController()

    loader(requestController.signal)

    return () => {
      requestController.abort()
    }
  }, [])

  return (
    <Container title="Destek Talepleri">
      <Head>
        <title>Destek Talepleri</title>
      </Head>

      <p className="text-xl tracking-tight text-zinc-800 py-2">
        Kullanıclardan gelen destek talepleri aşağıda listeleniyor.
      </p>

      <Table
        css={{
          height: 'auto',
          minWidth: '100%'
        }}
        selectionMode="none"
      >
        <Table.Header columns={tableCols}>
          {(column) => (
            <Table.Column
              key={column.uid}
              hideHeader={column.uid === 'actions'}
              align={
                column.uid === 'actions' || column.uid === 'status-id'
                  ? 'center'
                  : 'start'
              }
            >
              {column.name}
            </Table.Column>
          )}
        </Table.Header>
        <Table.Body>
          {tickets.map((ticket) => (
            <Table.Row key={ticket.id}>
              <Table.Cell>{ticket.id}</Table.Cell>
              <Table.Cell>{ticket.ticket_id}</Table.Cell>
              <Table.Cell>{ticket.subject_header}</Table.Cell>
              <Table.Cell>
                <div className="flex justify-center">
                  <Badge color={statuses[ticket.status_id][0]} variant="flat">
                    {statuses[ticket.status_id][1]}
                  </Badge>
                </div>
              </Table.Cell>
              <Table.Cell>{getDays(Number(ticket.updated_at))}</Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
                  bordered
                  iconRight={<BsArrowRight />}
                  onPress={() =>
                    router.push(
                      `/uye-yonetimi/destek-talepleri/${ticket.ticket_id.substring(
                        1
                      )}`
                    )
                  }
                >
                  Git
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>

        <Table.Pagination
          shadow
          noMargin
          align="center"
          color="secondary"
          rowsPerPage={5}
        />
      </Table>
    </Container>
  )
}

export default Tickets
