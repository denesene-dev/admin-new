import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Text,
  Input,
  Textarea
} from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect, useLayoutEffect } from 'react'
import { FiEdit2, FiSearch } from 'react-icons/fi'
import { RxCube } from 'react-icons/rx'
import { TbCubeSend } from 'react-icons/tb'
import { Autocomplete, TextField } from '@mui/material'
import { hideSidebar } from '@/components/modals/helpers'
import axios from 'axios'
import { toast } from 'react-toastify'

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const Stock = ({ data }) => {
  const t = 'Stok İşlemleri'

  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [delProductVisible, setDelProductVisible] = useState(false)
  const [addVisible, setAddVisible] = useState(false)
  const [addProduct, setAddProduct] = useState(false)
  const [stockVisible, setStockVisible] = useState(false)
  const [stockDate, setStockDate] = useState('')
  const [stockNote, setStockNote] = useState('')
  const [fromTos, setFromTos] = useState([])
  const [actorTos, setActorTos] = useState([])
  const [actorTosAct, setActorTosAct] = useState([])
  const [fromTosActs, setFromTosActs] = useState([])
  const [stockDetails, setStockDetails] = useState([])
  const [types, setTypes] = useState([])
  const [stockFormDetails, setStockFormDetails] = useState([])
  const [stockFormDetails2, setStockFormDetails2] = useState([])
  const [deletableStockHeadID, setDeletableStockHeadID] = useState(null)
  const [selectedStockID, setSelectedStockID] = useState(null)
  const [selectedActorID, setSelectedActorID] = useState(null)
  const [transactionHeaderId, setTransactionHeaderId] = useState(null)
  const [selectedActorActID, setSelectedActorActID] = useState(null)
  const [selectedStockActorID, setSelectedStockActorID] = useState(null)
  const [selectedFromTypeID, setSelectedFromTypeID] = useState(null)
  const [selectedToTypeID, setSelectedToTypeID] = useState(null)
  const [selectedProductTypeID, setSelectedProductTypeID] = useState(null)
  const [selectedProductID, setSelectedProductID] = useState(null)
  const [deletableProductID, setDeletableProductID] = useState(null)
  const [productQuantity, setProductQuantity] = useState(null)
  const [token] = findAuthToken()
  const [type, setType] = useState('add')

  const handleAddProduct = async () => {
    const { data } = await axios.get(
      apiUrl(
        `GetStockItemTypesByFromToTypeId?fromTypeId=${selectedFromTypeID}&toTypeId=${selectedToTypeID}`,
        { headers: { Authorization: 'Bearer ' + token } }
      )
    )
    setStockFormDetails(data)
  }

  const closeHandler = () => {
    setDelVisible(false)
    setAddVisible(false)
    setStockVisible(false)
    setType('add')
  }
  const closeAddProduct = () => {
    setAddProduct(false)
    setDelProductVisible(false)
  }
  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(addVisible)
  }, [addVisible])

  useLayoutEffect(() => {
    hideSidebar(addProduct)
  }, [addProduct])

  useLayoutEffect(() => {
    hideSidebar(stockVisible)
  }, [stockVisible])

  useLayoutEffect(() => {
    hideSidebar(delProductVisible)
  }, [delProductVisible])

  useEffect(() => {
    const fetchTypes = async () => {
      const { data } = await axios.get(apiUrl('GetStockItemTypes'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setTypes(data)
    }

    fetchTypes()
  }, [])

  useEffect(() => {
    const fetchStockDetails = async () => {
      const { data } = await axios.get(
        apiUrl(
          `Stock/GetStockTransactions?transactionHeaderId=${transactionHeaderId}`
        ),
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )

      setStockDetails(data)
    }

    if (transactionHeaderId !== null) {
      fetchStockDetails()
    } else {
      setStockDetails(null)
    }
  }, [transactionHeaderId])

  useEffect(() => {
    if (selectedStockID !== null) {
      const getActors = async () => {
        try {
          const { data: actorTos } = await axios.get(
            apiUrl(`GetToActorTypes?fromTypeId=${selectedStockID}`),
            {
              headers: {
                Authorization: 'Bearer ' + token
              }
            }
          )
          setActorTos(actorTos)
        } catch (e) {
          // handle error
          toast.error('Fetch atılamadı')
          console.error(e)
        }
      }

      const getFromTosActs = async () => {
        try {
          const { data: fromTosActs } = await axios.get(
            apiUrl(`GetFromToActors?fromToTypeId=${selectedStockID}`),
            {
              headers: {
                Authorization: 'Bearer ' + token
              }
            }
          )
          setFromTosActs(fromTosActs)
        } catch (e) {
          // handle error
          toast.error('Fetch atılamadı')
          console.error(e)
        }
      }

      getActors()
      getFromTosActs()
    } else {
      setFromTosActs([])
      setActorTos([])
    }
  }, [selectedStockID])

  useEffect(() => {
    if (selectedProductTypeID !== null) {
      const getFormDetails = async () => {
        try {
          const { data } = await axios.get(
            apiUrl(`GetStockItems?itemTypeId=${selectedProductTypeID}`),
            {
              headers: {
                Authorization: 'Bearer ' + token
              }
            }
          )
          setStockFormDetails2(data)
        } catch (e) {
          // handle error
          toast.error('Fetch atılamadı')
          console.error(e)
        }
      }

      getFormDetails()
    }
  }, [selectedProductTypeID])

  useEffect(() => {
    if (selectedActorID !== null) {
      const getActorAct = async () => {
        try {
          const { data: actorTosAct } = await axios.get(
            apiUrl(`GetFromToActors?fromToTypeId=${selectedActorID}`),
            {
              headers: {
                Authorization: 'Bearer ' + token
              }
            }
          )
          setActorTosAct(actorTosAct)
        } catch (e) {
          // handle error
          toast.error('Fetch atılamadı')
          console.error(e)
        }
      }
      getActorAct()
    } else {
      setActorTosAct([])
    }
  }, [selectedActorID])

  const fetchData = async () => {
    try {
      const { data: fromTos } = await axios.get(apiUrl('GetFromToTypes'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setFromTos(fromTos)
    } catch (e) {
      // handle error
      toast.error('Fetch atılamadı')
      console.error(e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const options = fromTos?.reduce((acc, val) => {
    acc.push({
      label: val?.FromToTypeName,
      value: val?.FromToTypeId
    })
    return acc
  }, [])

  const options2 = actorTos?.reduce((acc, val) => {
    acc.push({
      label: val?.FromToTypeName,
      value: val?.ToTypeId
    })
    return acc
  }, [])

  const options3 = fromTosActs?.reduce((acc, val) => {
    acc.push({
      label: val?.ActorName,
      value: val?.ActorId
    })
    return acc
  }, [])

  const options4 = actorTosAct?.reduce((acc, val) => {
    acc.push({
      label: val?.ActorName,
      value: val?.ActorId
    })
    return acc
  }, [])

  const options5 = stockFormDetails?.reduce((acc, val) => {
    acc.push({
      label: val?.ItemTypeName,
      value: val?.ItemTypeId
    })
    return acc
  }, [])

  const options6 = stockFormDetails2?.reduce((acc, val) => {
    acc.push({
      label: val?.ItemName,
      value: val?.ItemId
    })
    return acc
  }, [])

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

    setStockDate(svalue)
  }

  const handleChange = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { FromToTypeId } = fromTos?.find(
        (i) => i.FromToTypeName === e.target.textContent
      )
      setSelectedStockID(FromToTypeId)

      return
    }
    setSelectedStockID(null)
  }

  const handleChange2 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ToTypeId } = actorTos?.find(
        (i) => i.FromToTypeName === e.target.textContent
      )
      setSelectedActorID(ToTypeId)

      return
    }
    setSelectedActorID(null)
  }

  const handleChange3 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ActorId } = fromTosActs?.find(
        (i) => i.ActorName === e.target.textContent
      )
      setSelectedStockActorID(ActorId)

      return
    }
    setSelectedStockActorID(null)
  }

  const handleChange4 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ActorId } = actorTosAct?.find(
        (i) => i.ActorName === e.target.textContent
      )
      setSelectedActorActID(ActorId)

      return
    }
    setSelectedActorActID(null)
  }

  const handleChange5 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ItemTypeId } = stockFormDetails?.find(
        (i) => i.ItemTypeName === e.target.textContent
      )
      setSelectedProductTypeID(ItemTypeId)

      return
    }
    setSelectedProductTypeID(null)
  }
  const handleChange6 = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ItemId } = stockFormDetails2?.find(
        (i) => i.ItemName === e.target.textContent
      )
      setSelectedProductID(ItemId)

      return
    }
    setSelectedProductID(null)
  }
  const payload = {
    TransactionHeaderId: transactionHeaderId,
    TransactionDate: stockDate,
    FromTypeId: selectedStockID,
    FromType: null,
    FromId: selectedStockActorID,
    ToTypeId: selectedActorID,
    ToId: selectedActorActID,
    Memo: stockNote
  }

  const addPayload = {
    TransactionId: '',
    TransactinHeaderId: transactionHeaderId,
    ItemTypeId: selectedProductTypeID,
    ItemId: selectedProductID,
    Quantity: productQuantity
  }

  const handleStockSubmit = async () => {
    try {
      await axios[type === 'add' ? 'post' : 'put'](
        apiUrl(
          `/Stock/${type === 'add' ? 'Post' : 'Put'}StockTransactionHeader`
        ),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )

      toast.success('Stok işlemi başarıyla eklendi!')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={delVisible}
        onClose={closeHandler}
      >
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
                  `/Stock/DeleteStockTransactionHeader?transactionHeaderId=${deletableStockHeadID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Stok İşlemi başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={delProductVisible}
        onClose={closeAddProduct}
      >
        <Modal.Body className="flex items-center justify-center">
          <Text id="modal-title" size={18}>
            Ürünü silmek istediğinize emin misiniz?
          </Text>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeAddProduct}>
            Vazgeç
          </Button>
          <Button
            auto
            flat
            color="warning"
            onPress={async () => {
              await axios.delete(
                apiUrl(
                  `/Stock/DeleteStockTransaction?transactionId=${deletableProductID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Ürün başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        width="500px"
        aria-labelledby="modal-title"
        open={addProduct}
        onClose={closeAddProduct}
      >
        <Modal.Header>
          <Text className="text-[#7408a6] font-semibold">Ürün Ekle</Text>
        </Modal.Header>
        <Modal.Body className="flex mt-4 items-center justify-center">
          <Autocomplete
            fullWidth
            disablePortal
            options={options5}
            onChange={handleChange5}
            color="purple"
            renderInput={(params) => (
              <TextField {...params} label={'Ürün Tipi'} color="secondary" />
            )}
            defaultValue={
              options?.find((i) => i.value === selectedProductTypeID)?.label ??
              ''
            }
          />
          <Autocomplete
            fullWidth
            disablePortal
            options={options6}
            onChange={handleChange6}
            color="purple"
            renderInput={(params) => (
              <TextField {...params} label={'Ürün'} color="secondary" />
            )}
            defaultValue={
              options?.find((i) => i.value === selectedProductID)?.label ?? ''
            }
          />
          <Input
            clearable
            bordered
            fullWidth
            color="secondary"
            label="Adet"
            type="number"
            value={productQuantity}
            onChange={(e) => setProductQuantity(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer className="flex mb-4 items-center justify-center">
          <Button
            auto
            className="w-full"
            flat
            color="secondary"
            onPress={async () => {
              await axios.post(
                apiUrl(`/Stock/PostStockTransaction`),
                addPayload,
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Ürün başarıyla stoğa eklendi!')
              window.location.reload()
            }}
          >
            EKLE
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        open={stockVisible}
        width="900px"
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text className="text-[#7408a6] font-semibold">
            Ürün Stok İşlemleri
          </Text>
        </Modal.Header>
        <Modal.Body className="flex items-center justify-center">
          <div className="flex w-full justify-between items-center py-2">
            <Input
              clearable
              bordered
              color="secondary"
              label="Ürün Ara"
              placeholder="Örn: Ülker Gofret"
              contentRight={<FiSearch className="text-[#7408a6]" size={18} />}
            />
            <Button
              color="secondary"
              className="ml-auto"
              flat
              onClick={() => {
                setAddProduct(true)
                handleAddProduct()
              }}
            >
              Yeni Ürün Ekle
            </Button>
          </div>
          {stockDetails?.length > 0 ? (
            <div className="w-full">
              <Table
                css={{
                  height: 'auto',
                  minWidth: '100%'
                }}
              >
                <Table.Header>
                  <Table.Column align="center">Ürün</Table.Column>
                  <Table.Column align="center">Ürün Tipi</Table.Column>
                  <Table.Column align="center">Miktar</Table.Column>
                  <Table.Column align="center">Aksiyonlar</Table.Column>
                </Table.Header>
                <Table.Body>
                  {stockDetails.map((stock) => (
                    <Table.Row key={stock?.ItemId}>
                      <Table.Cell>
                        <div className="text-center">{stock?.ItemName}</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {types?.find(
                            (i) => i?.ItemTypeId === stock?.ItemTypeId
                          )?.ItemTypeName ?? 'Bulunamadı!'}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">{stock?.Quantity}</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          <div
                            className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip content="Sil" color="error">
                              <MdOutlineDelete
                                className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                onClick={() => {
                                  setDelProductVisible(true)
                                  setDeletableProductID(stock?.TransactionId)
                                }}
                              />
                            </Tooltip>
                          </div>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </div>
          ) : (
            <div className="text-center w-full text-slate-900 font-semibold my-10 border-2 border-dashed border-[#7408a6] p-12 rounded-2xl">
              Hiç Ürün Stoğu bulunamadı!
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center"></Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={addVisible}
        width="900px"
        onClose={closeHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">
            {`Stok İşlemi${type === 'add' ? ' Ekle' : 'ni Düzenle'}`}
          </h4>
        </Modal.Header>
        <Modal.Body className="flex items-center justify-center">
          <Input
            color="secondary"
            clearable
            fullWidth
            bordered
            label="Stok İşlemi Tarihi"
            type="date"
            initialValue={stockDate}
            onChange={handleDatePicker}
          />
          <div className="grid grid-cols-2 w-full gap-4">
            <div className="text-[#7408a6] text-center font-semibold">
              Nereden
            </div>
            <div className="text-[#7408a6] text-center font-semibold">
              Nereye
            </div>
            <Autocomplete
              fullWidth
              disablePortal
              options={options}
              onChange={handleChange}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Aktör Tipi'} color="secondary" />
              )}
              defaultValue={
                options?.find((i) => i.value === selectedStockID)?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              options={options2}
              onChange={handleChange2}
              disabled={options2.length === 0}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Aktör Tipi'} color="secondary" />
              )}
              defaultValue={
                options2?.find((i) => i.value === selectedActorID)?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              options={options3}
              disabled={options3.length === 0}
              onChange={handleChange3}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Aktör'} color="secondary" />
              )}
              defaultValue={
                options3?.find((i) => i.value === selectedStockActorID)
                  ?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              disabled={selectedActorID === null}
              options={options4}
              onChange={handleChange4}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Aktör'} color="secondary" />
              )}
              defaultValue={
                options4?.find((i) => i.value === selectedActorActID)?.label ??
                ''
              }
            />
          </div>
          <Textarea
            bordered
            fullWidth
            color="secondary"
            status="secondary"
            helperColor="secondary"
            label="Not"
            value={stockNote}
            placeholder="Stok işlemi notu girin..."
            onChange={(e) => setStockNote(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button
            auto
            flat
            color="secondary"
            className="w-full mb-4"
            onPress={handleStockSubmit}
          >
            KAYDET
          </Button>
        </Modal.Footer>
      </Modal>

      <Container
        title={t}
        endContent={
          <Button
            icon={<TbCubeSend size={30} />}
            color="secondary"
            flat
            onClick={() => setAddVisible(true)}
          >
            İşlem Ekle
          </Button>
        }
      >
        {data.length > 0 ? (
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column align="center">Tarih</Table.Column>
              <Table.Column align="center">Nereden</Table.Column>
              <Table.Column align="center">Nereye</Table.Column>
              <Table.Column align="center">Miktar</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((stock) => (
                <Table.Row key={stock?.TransactionHeaderId}>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(stock?.TransactionDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{stock?.FromActorName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{stock?.ToActorName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{stock?.Quantity}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      <div
                        className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip content="Stok" color="success">
                          <RxCube
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setStockVisible(true)
                              setTransactionHeaderId(stock?.TransactionHeaderId)
                              setSelectedFromTypeID(stock?.FromTypeId)
                              setSelectedToTypeID(stock?.ToTypeId)
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Düzenle" color="primary">
                          <FiEdit2
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={async () => {
                              const { data } = await axios.get(
                                apiUrl(
                                  `Stock/GetStockTransactionHeader?transactionHeaderId=${stock?.TransactionHeaderId}`
                                )
                              )
                              setStockDate(stock?.TransactionDate)
                              setTransactionHeaderId(stock?.TransactionHeaderId)
                              setStockNote(data[0]?.Memo)
                              setSelectedStockID(stock?.FromTypeId)
                              setSelectedStockActorID(stock?.FromId)
                              setSelectedActorID(stock?.ToTypeId)
                              setSelectedActorActID(stock?.ToId)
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
                              setDeletableStockHeadID(
                                stock?.TransactionHeaderId
                              )
                            }}
                          />
                        </Tooltip>
                      </div>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <div className="text-center w-full text-slate-900 font-semibold my-10 border-2 border-dashed border-[#7408a6] p-12 rounded-2xl">
            Hiç Stok İşlemi bulunamadı!
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('/Stock/GetStockTransactionHeaders')
}

export default Stock
