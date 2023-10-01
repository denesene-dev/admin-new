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
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect, useLayoutEffect } from 'react'
import { FiEdit2 } from 'react-icons/fi'
import { AiOutlineAppstoreAdd } from 'react-icons/ai'
import { TbPaperBag } from 'react-icons/tb'
import { SiWebpack } from 'react-icons/si'
import { Autocomplete, TextField } from '@mui/material'
import { hideSidebar } from '@/components/modals/helpers'
import axios from 'axios'
import { toast } from 'react-toastify'
import { formatDate } from './stok-islemleri'
import { nanoid } from 'nanoid'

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
  const [tableData, setTableData] = useState([])
  const [newDetail, setNewDetail] = useState(false)
  const [products, setProducts] = useState([])
  const [quantity, setQuantity] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)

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
    setNewDetail(false)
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

  const handleChange4 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { value } = products?.find((p) => p.label === e.target.textContent)
      setSelectedProduct(value)

      return
    }
    setSelectedProduct < null
  }

  useEffect(() => {
    axios.get(apiUrl('Product')).then((res) => {
      const pro = res.data?.reduce((acc, val) => {
        acc.push({
          label: val?.ProductName,
          value: val?.ProductId
        })
        return acc
      }, [])
      setProducts(pro)
    })
  }, [])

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

      <Modal
        width="40%"
        closeButton
        blur
        open={showVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text h3>Ürün Bilgileri</Text>
        </Modal.Header>
        <Modal.Body className="pb-8">
          {!newDetail && (
            <Button
              color={'secondary'}
              size="sm"
              flat
              className="inline-flex ml-auto"
              onClick={() => {
                setNewDetail(true)
              }}
            >
              Ürün Ekle
            </Button>
          )}
          {newDetail ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                const pl = {
                  ProductId: selectedProduct,
                  Quantity: quantity,
                  ReceiveOrderId: orderId,
                  __KEY__: nanoid()
                }

                await axios.post(apiUrl('PostProductReceiveOrderDetail'), pl, {
                  headers: { Authorization: 'Bearer ' + token }
                })

                toast.success('Başarıyla eklendi!')
                window.location.reload()
              }}
            >
              <div className="flex justify-between items-center w-full mb-4">
                <Text h3 className="text-[#7408a6] font-bold">
                  Yeni Detay Ekle
                </Text>
                <Button
                  color={'error'}
                  size="sm"
                  flat
                  className="inline-flex ml-auto"
                  onClick={() => {
                    setQuantity(null)
                    setSelectedProduct(null)
                    setNewDetail(false)
                  }}
                >
                  Formu Kapat
                </Button>
              </div>
              <div className="flex flex-col gap-4 mb-4">
                <Autocomplete
                  fullWidth
                  disablePortal
                  options={products}
                  onChange={handleChange4}
                  color="purple"
                  renderInput={(params) => (
                    <TextField {...params} label="Ürün" color="secondary" />
                  )}
                />
                <TextField
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  color="secondary"
                  label="Miktar"
                />
              </div>
              <Button
                type="submit"
                className="w-full text-lg mt-2"
                color="secondary"
                flat
                disabled={selectedProduct === null || quantity === null}
              >
                EKLE
              </Button>
            </form>
          ) : (
            <>
              {tableData?.length > 0 ? (
                <Table
                  css={{
                    height: 'auto',
                    width: '100%'
                  }}
                >
                  <Table.Header>
                    <Table.Column>Ürün</Table.Column>
                    <Table.Column align="center">Miktar</Table.Column>
                    <Table.Column align="center">Sil</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {tableData?.length > 0 &&
                      tableData.map((item, idx) => (
                        <Table.Row key={idx}>
                          <Table.Cell>{item?.ProductName}</Table.Cell>
                          <Table.Cell>
                            <div className="text-center">{item?.Quantity}</div>
                          </Table.Cell>
                          <Table.Cell>
                            <div className="flex items-center justify-center">
                              <Tooltip content="Sil" color="error">
                                <MdOutlineDelete
                                  className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                  onClick={async () => {
                                    await axios.delete(
                                      apiUrl(
                                        `DeleteProductReceiveOrderDetail?receiveOrderDetailId=${item?.DetailId}`
                                      ),
                                      {
                                        headers: {
                                          Authorization: 'Bearer ' + token
                                        }
                                      }
                                    )

                                    toast.success('Başarıyla silindi!')
                                    window.location.reload()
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
                <div className="border-2 border-dashed border-[#7408a6] rounded-3xl text-center p-8">
                  <Text className="font-semibold italic">
                    Herhangi bir ürün bulunamadı!
                  </Text>
                </div>
              )}
            </>
          )}
        </Modal.Body>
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
            {type === 'add' ? 'ÜRÜN ALIM EMRİ EKLE' : 'ÜRÜN ALIM EMRİ DÜZENLE'}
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
            icon={
              type === 'add' ? (
                <AiOutlineAppstoreAdd size={18} />
              ) : (
                <FiEdit2 size={18} />
              )
            }
          >
            {type === 'add' ? 'EKLE' : 'DÜZENLE'}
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
            cs
            width="100px"
            s={{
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
                          onClick={async () => {
                            const promises = [
                              'Product',
                              `GetProductReceiveOrderDetails?receiveOrderId=${order?.ReceiveOrderId}`
                            ].map((p) => axios.get(apiUrl(p)))

                            const [products, productDetails] = (
                              await Promise.all(promises)
                            ).map((d) => d?.data)

                            const tableInfo = productDetails.map((d) => {
                              const id = d?.ProductId
                              const findProduct = products.find(
                                (p) => p?.ProductId === id
                              )

                              return Object.assign(findProduct, d)
                            })

                            setTableData(tableInfo)
                            setOrderId(order?.ReceiveOrderId)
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

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);
  if (!isAuthorized) return { props: {} };

  return await getServerSideData('GetProductReceiveOrders')
}

export default ProductReceive
