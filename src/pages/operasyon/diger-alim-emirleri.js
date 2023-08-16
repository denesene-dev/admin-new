import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Text,
  Badge,
  Input,
  Textarea
} from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { formatDate } from './stok-islemleri'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect, useLayoutEffect } from 'react'
import { FiEdit2, FiSearch } from 'react-icons/fi'
import { SiWebpack } from 'react-icons/si'
import { TbCubeSend } from 'react-icons/tb'
import { Autocomplete, TextField } from '@mui/material'
import { hideSidebar } from '@/components/modals/helpers'
import axios from 'axios'
import { toast } from 'react-toastify'
const OtherReceive = ({ data }) => {
  const t = 'Diğer Alım Emirleri'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [delVisible, setDelVisible] = useState(false)
  const [addVisible, setAddVisible] = useState(false)
  const [deletableOrderID, setDeletableOrderID] = useState(null)

  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(addVisible)
  }, [addVisible])

  const closeHandler = () => {
    setDelVisible(false)
    setAddVisible(false)
    setDeletableOrderID(null)
  }

  const badgeColors = {
    Açıldı: 'success',
    'Alım Yapıldı': 'primary',
    'Alım Yapılmadı': 'warning',
    'Alım İptal Edildi': 'error'
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Modal closeButton blur open={delVisible} onClose={closeHandler}>
        <Modal.Body className="flex items-center justify-center">
          <Text id="modal-title" size={18}>
            Silmek istediğinize emin misiniz?
          </Text>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeHandler}>
            Vazgeç
          </Button>
          <Button
            auto
            flat
            color="warning"
            onPress={async () => {
              await axios.delete(
                apiUrl(
                  `DeleteOtherReceiveOrder?receiveOrderId=${deletableOrderID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Alım Emri başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>

      <Container
        title={t}
        endContent={
          <Button
            icon={<SiWebpack size={24} fill="currentColor" />}
            color="secondary"
            flat
          >
            Emir Ekle
          </Button>
        }
      >
        {data.length > 0 ? (
          <Table
            aria-label="Example table with static content"
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column align="center">Tedarikçi Lokasyonu</Table.Column>
              <Table.Column align="center">Statü</Table.Column>
              <Table.Column align="center">Emir Tarihi</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((order) => (
                <Table.Row key={order?.ReceiveOrderId}>
                  <Table.Cell>
                    <div className="text-center">{order?.LocationName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      <Badge
                        color={badgeColors[order?.Description]}
                        variant="flat"
                      >
                        {order?.Description}
                      </Badge>
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(order?.OrderDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableOrderID(order?.ReceiveOrderId)
                          }}
                        />
                      </Tooltip>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <div className="border-2 border-dashed border-[#7408a6] p-12 text-center rounded-3xl">
            <Text className="font-semibold">
              Herhangi bir Alım Emri bulunamadı!
            </Text>
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetOtherReceiveOrders')
}

export default OtherReceive
