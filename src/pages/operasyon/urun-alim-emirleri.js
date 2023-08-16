import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Text,
  Input,
  Badge,
  Textarea
} from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect, useLayoutEffect } from 'react'
import { FiEdit2 } from 'react-icons/fi'
import { TbPaperBag } from 'react-icons/tb'
import { AiOutlineAppstoreAdd } from 'react-icons/ai'
import { SiWebpack } from 'react-icons/si'
import { Autocomplete, TextField } from '@mui/material'
import { hideSidebar } from '@/components/modals/helpers'
import axios from 'axios'
import { toast } from 'react-toastify'
import { formatDate } from './stok-islemleri'

const ProductReceive = ({ data }) => {
  const t = 'Ürün Alım Emirleri'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [delVisible, setDelVisible] = useState(false)
  const [addVisible, setAddVisible] = useState(false)
  const [showVisible, setShowVisible] = useState(false)
  const [receiver, setReceiver] = useState([])
  const [receiverLocs, setReceiverLocs] = useState([])
  const [statuses, setStatuses] = useState([])
  const [status, setStatus] = useState(null)
  const [receiverID, setReceiverID] = useState(null)
  const [orderId, setOrderId] = useState('')
  const [receiverLocID, setReceiverLocID] = useState(null)
  const [deletableOrderID, setDeletableOrderID] = useState(null)
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState('add')

  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(showVisible)
  }, [showVisible])

  useLayoutEffect(() => {
    hideSidebar(addVisible)
  }, [addVisible])

  const closeHandler = () => {
    setDelVisible(false)
    setAddVisible(false)
    setShowVisible(false)
    setDeletableOrderID(null)
    setOrderId(null)
    setReceiverLocID(null)
    setDescription('')
    setStatus(null)
    setReceiverID(null)
    setType('add')
  }

  const badgeColors = {
    Açıldı: 'success',
    'Alım Yapıldı': 'primary',
    'Alım Yapılmadı': 'warning',
    'Alım İptal Edildi': 'error'
  }

  const handleSubmit = async () => {
    const payload = {
      ReceiveOrderId: orderId,
      OrderDate: date,
      CustomerId: receiverID,
      LocationId: receiverLocID,
      Memo: description,
      ReceiveOrderStatusId: status
    }

    try {
      await axios[type === 'add' ? 'post' : 'put'](
        apiUrl(`${type === 'add' ? 'Post' : 'Put'}ProductReceiveOrder`),
        payload,
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )

      toast.success('Başarılı!')

      window.location.reload()
    } catch (e) {
      toast.error('Bir hadise var !')
    }
  }

  const handleDatePicker = (e) => {
    const inputDateString = e.target.value
    let svalue = null

    if (inputDateString.length > 0) {
      const dateObject = new Date(inputDateString)

      dateObject.setUTCHours(21)
      dateObject.setUTCMinutes(0)
      dateObject.setUTCSeconds(0)
      dateObject.setUTCMilliseconds(0)

      svalue = dateObject.toISOString()
    }

    setDate(svalue)
  }

  useEffect(() => {
    const fetchReceiver = async () => {
      const { data } = await axios.get(apiUrl('GetActorCustomers'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setReceiver(data)
    }

    const fetchStatuses = async () => {
      const { data } = await axios.get(apiUrl('GetReceiveOrderStatues'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setStatuses(data)
    }

    if (addVisible === true) {
      fetchReceiver()
      fetchStatuses()
    }
  }, [addVisible])

  useEffect(() => {
    const fetchReceiverLoc = async () => {
      const { data } = await axios.get(
        apiUrl(`GetLocations?id=${receiverID}`),
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )

      setReceiverLocs(data)
    }
    if (receiverID !== null) {
      fetchReceiverLoc()
    }
  }, [receiverID])

  const handleChange = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ActorId } = receiver?.find(
        (i) => i.ActorName === e.target.textContent
      )
      setReceiverID(ActorId)

      return
    }
    setReceiverID(null)
  }

  const handleChange2 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { LocationId } = receiverLocs?.find(
        (i) => i.Name === e.target.textContent
      )
      setReceiverLocID(LocationId)

      return
    }
    setReceiverLocID(null)
  }

  const handleChange3 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ReceiveOrderStatusId } = statuses?.find(
        (i) => i.Description === e.target.textContent
      )
      setStatus(ReceiveOrderStatusId)

      return
    }
    setStatus(null)
  }

  const options = receiver?.reduce((acc, val) => {
    acc.push({
      label: val?.ActorName,
      value: val?.ActorId
    })
    return acc
  }, [])

  const options2 = receiverLocs?.reduce((acc, val) => {
    acc.push({
      label: val?.Name,
      value: val?.LocationId
    })
    return acc
  }, [])

  const options3 = statuses?.reduce((acc, val) => {
    acc.push({
      label: val?.Description,
      value: val?.ReceiveOrderStatusId
    })
    return acc
  }, [])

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
                  `DeleteProductReceiveOrder?receiveOrderId=${deletableOrderID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Ürün Alım Emri başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal closeButton blur open={showVisible} onClose={closeHandler}>
        <Modal.Body className="flex items-center justify-center"></Modal.Body>
        <Modal.Footer className="flex items-center justify-center"></Modal.Footer>
      </Modal>

      <Modal
        width="600px"
        closeButton
        blur
        open={addVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text className="text-[#7408a6] font-semibold">
            {type === 'add'
              ? 'Ürün Alım Emri Ekle'
              : 'Ürün Alım Emrini Düzenle'}
          </Text>
        </Modal.Header>
        <Modal.Body className="flex items-center justify-center">
          <div className="grid grid-cols-2 gap-4 w-full">
            <Autocomplete
              fullWidth
              disablePortal
              options={options}
              onChange={handleChange}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Müşteri'} color="secondary" />
              )}
              defaultValue={
                options?.find((i) => i.value === receiverID)?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              options={options2}
              onChange={handleChange2}
              disabled={receiverID === null}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Lokasyon'} color="secondary" />
              )}
              defaultValue={
                options2?.find((i) => i.value === receiverLocID)?.label ?? ''
              }
            />
          </div>
          <Input
            color="secondary"
            clearable
            fullWidth
            bordered
            label="Emir Tarihi"
            type="date"
            initialValue={date}
            onChange={handleDatePicker}
          />
          <Autocomplete
            fullWidth
            disablePortal
            options={options3}
            onChange={handleChange3}
            color="purple"
            renderInput={(params) => (
              <TextField {...params} label={'Statü'} color="secondary" />
            )}
            defaultValue={
              options3?.find((i) => i.value === status)?.label ?? ''
            }
          />
          <Textarea
            bordered
            color="secondary"
            status="secondary"
            helperColor="secondary"
            fullWidth
            label="Alım Emri Notu"
            placeholder="Alım Emri Notu"
            onChange={(e) => setDescription(e.target.value)}
            value={description}
          />
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button
            auto
            flat
            color="secondary"
            className="w-full"
            onPress={handleSubmit}
          >
            {type === 'add' ? 'Ekle' : 'Düzenle'}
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
            onClick={() => setAddVisible(true)}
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
              <Table.Column>Müşteri</Table.Column>
              <Table.Column align="center">Lokasyon</Table.Column>
              <Table.Column align="center">Emir Tarihi</Table.Column>
              <Table.Column align="center">Statü</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((order) => (
                <Table.Row key={order?.ReceiveOrderId}>
                  <Table.Cell>
                    <div>{order?.CustomerName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{order?.Name}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(order?.OrderDate)}
                    </div>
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
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Ürünler" color="secondary">
                        <TbPaperBag
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-purple-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setShowVisible(true)
                          }}
                        />
                      </Tooltip>
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={async () => {
                            const { data: rowData } = await axios.get(
                              apiUrl(
                                `GetProductReceiveOrder?receiveOrderId=${order?.ReceiveOrderId}`
                              )
                            )

                            setDate(rowData?.OrderDate)
                            setOrderId(rowData?.ReceiveOrderId)
                            setReceiverLocID(rowData?.LocationId)
                            setDescription(rowData?.Memo)
                            setStatus(rowData?.ReceiveOrderStatusId)
                            setReceiverID(rowData?.CustomerId)
                            setType('edit')
                            setAddVisible(true)
                          }}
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
              Herhangi bir Ürün Alım Emri bulunamadı!
            </Text>
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetProductReceiveOrders')
}

export default ProductReceive
