import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Badge,
  Modal,
  Text,
  Input,
  Checkbox
} from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import { checkCookie, title } from '@/utils'
import { toast } from 'react-toastify'
import { MdOutlineDelete } from 'react-icons/md'
import { apiUrl, findAuthToken } from '@/utils'
import { FiEdit2 } from 'react-icons/fi'
import { useState, useEffect, useLayoutEffect } from 'react'
import s from '@/styles/table.module.css'
import { Autocomplete, TextField } from '@mui/material'
import Image from 'next/image'
import axios from 'axios'
import { hideSidebar } from '@/components/modals/helpers'
import { nanoid } from 'nanoid'
import { formatDate as REFORMAT_DATE_FOR_PAYLOAD } from '@/components/layout/new-box'

const UI = {
  add: {
    title: 'Yeni Kutu Üret',
    button: 'Kutu Ekle'
  },
  edit: {
    title: 'Kutuyu Düzenleme',
    button: 'Değişiklikleri Kaydet'
  },
  empty: { title: '', button: '' }
}

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);
  if (!isAuthorized) return { props: {} };
  return await getServerSideData('GetBoxes')
}

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1 // Months are zero-based, so we add 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const ProducedBoxes = ({ data }) => {
  const t = 'Kutu Üretimi'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [type, setType] = useState(null)
  const [boxProdData, setBoxProdData] = useState([])
  const [delVisible, setDelVisible] = useState(false)
  const [produceVisible, setProduceVisible] = useState(false)
  const [deletableProducedBoxID, setDeletableProducedBoxID] = useState(null)
  const [selectedBoxID, setSelectedBoxID] = useState(null)
  const [quantity, setQuantity] = useState(null)
  const [active, setActive] = useState(0)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sevkDate, setSevkDate] = useState('')
  const [productionDate, setProductionDate] = useState(null)
  const [boxName, setBoxName] = useState(null)
  const [boxProdId, setBoxProdId] = useState(null)

  const modalUI = UI[type === null ? 'empty' : type]

  const boxPayload = {
    __KEY__: nanoid(),
    BoxId: selectedBoxID,
    Quantity: parseInt(quantity),
    SelectionStartDate: startDate,
    SelectionEndDate: endDate,
    ShipmentDate: sevkDate,
    IsActive: active ? 1 : 0,
    ProductionDate: productionDate,
    BoxName: boxName,
    BoxProductionId: boxProdId
  }

  const handleBoxSubmit = async () => {
    const postWay = {
      add: 'InsertBoxProduction',
      edit: 'UpdateBoxProduction'
    }

    if (type === 'add') {
      delete boxPayload.ProductionDate
      delete boxPayload.BoxName
      delete boxPayload.BoxProductionId
    }

    if (type === 'edit') {
      delete boxPayload.__KEY__
    }

    try {
      await axios.post(apiUrl(postWay[type]), boxPayload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('İşlem başarılı!')
      window.location.reload()
    } catch (e) {
      toast.error('Bir sorunla karşılaştık.')
      console.error('Error details: ', e)
    }
  }

  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(produceVisible)
  }, [produceVisible])

  const handleDatePicker = (e, set) => {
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

    set(svalue)
  }

  const closeDelHandler = () => {
    setDelVisible(false)
  }
  const closeProduceHandler = () => {
    setProduceVisible(false)
    setType(null)
    setQuantity(null)
    setActive(0)
    setSevkDate(null)
    setStartDate(null)
    setEndDate(null)
    setSelectedBoxID(null)
  }

  useEffect(() => {
    const getBoxProductionsData = async () => {
      const fetchEndpoints = ['GetBoxProductions'].map((ep) =>
        axios.get(apiUrl(ep), {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      )
      const [boxProductions] = await Promise.all(fetchEndpoints)
      setBoxProdData(boxProductions.data)
    }

    getBoxProductionsData()
  }, [])

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Modal closeButton blur open={delVisible} onClose={closeDelHandler}>
        <Modal.Body className="flex items-center justify-center">
          <Text id="modal-title" size={18}>
            Silmek istediğinize emin misiniz?
          </Text>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeDelHandler}>
            Vazgeç
          </Button>
          <Button
            auto
            flat
            color="warning"
            onPress={async () => {
              await axios.delete(
                apiUrl(
                  `/DeleteBoxProduction?boxProductionId=${deletableProducedBoxID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('DNSN Kutu başarıyla silindi!')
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
        open={produceVisible}
        onClose={closeProduceHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">{modalUI.title}</h4>
        </Modal.Header>
        <Modal.Body className="flex items-center justify-center overflow-hidden">
          <Autocomplete
            fullWidth
            disablePortal
            options={data?.reduce((acc, val) => {
              acc.push({
                label: val?.BoxName,
                value: val?.BoxtId
              })
              return acc
            }, [])}
            defaultValue={
              boxProdData?.find((box) => box?.BoxId === boxPayload?.BoxId)
                ?.BoxName ?? ''
            }
            onChange={(e) => {
              const { textContent } = e.target

              if (textContent.length > 0) {
                let { BoxId, BoxName } = data.find(
                  (b) => b.BoxName === textContent
                )

                setSelectedBoxID(BoxId)
                setBoxName(BoxName)
              } else {
                setSelectedBoxID(null)
              }
            }}
            color="purple"
            renderInput={(params) => (
              <TextField
                {...params}
                label={'Kutu seçiniz.'}
                color="secondary"
              />
            )}
          />
          <Input
            color="secondary"
            clearable
            bordered
            fullWidth
            label="Başlangıç Tarihi"
            type="date"
            initialValue={REFORMAT_DATE_FOR_PAYLOAD(startDate)}
            onChange={(e) => handleDatePicker(e, setStartDate)}
          />
          <Input
            color="secondary"
            clearable
            bordered
            fullWidth
            label="Bitiş Tarihi"
            type="date"
            initialValue={REFORMAT_DATE_FOR_PAYLOAD(endDate)}
            onChange={(e) => handleDatePicker(e, setEndDate)}
          />
          <Input
            color="secondary"
            clearable
            bordered
            fullWidth
            label="Sevk Tarihi"
            type="date"
            initialValue={REFORMAT_DATE_FOR_PAYLOAD(sevkDate)}
            onChange={(e) => handleDatePicker(e, setSevkDate)}
          />
          <div className="grid grid-cols-2 gap-4 items-center justify-center">
            <Input
              type="number"
              min={0}
              color="secondary"
              clearable
              fullWidth
              bordered
              label="Adet"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <div className="flex flex-col items-center justify-center">
              <Text className="text-sm text-[#7408a6]">Kutu Durumu</Text>
              <Checkbox
                color="secondary"
                onChange={(isChecked) => setActive(isChecked ? 1 : 0)}
                defaultSelected={active === 1}
              >
                Aktif
              </Checkbox>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button
            auto
            flat
            className="w-full"
            color="secondary"
            onClick={handleBoxSubmit}
          >
            {modalUI.button}
          </Button>
        </Modal.Footer>
      </Modal>

      <Container
        title={t}
        endContent={
          <Button
            icon={
              <Image
                src="/images/logobutton.svg"
                alt="logo"
                width={20}
                height={20}
              />
            }
            color="secondary"
            flat
            onClick={() => {
              setType('add')
              setProduceVisible(true)
            }}
          >
            DNSN Kutu Üret
          </Button>
        }
      >
        {boxProdData.length > 0 ? (
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column>Kutu</Table.Column>
              <Table.Column align="center">Adet</Table.Column>
              <Table.Column align="center">Başlama Zamanı</Table.Column>
              <Table.Column align="center">Bitme Zamanı</Table.Column>
              <Table.Column align="center">Sevk Tarihi</Table.Column>
              <Table.Column align="center">Durum</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {boxProdData.map((returned) => (
                <Table.Row key={returned?.BoxProductionId}>
                  <Table.Cell>
                    <div>{returned?.BoxName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{returned?.Quantity}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(returned?.SelectionStartDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(returned?.SelectionEndDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(returned?.ShipmentDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {returned?.IsActive === 1 ? (
                        <Badge color="success" variant="flat">
                          Aktif
                        </Badge>
                      ) : (
                        <Badge color="error" variant="flat">
                          Pasif
                        </Badge>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            console.log(returned)
                            setType('edit')

                            setSelectedBoxID(returned?.BoxId)
                            setStartDate(returned?.SelectionStartDate)
                            setEndDate(returned?.SelectionEndDate)
                            setSevkDate(returned?.ShipmentDate)
                            setQuantity(returned?.Quantity)
                            setActive(returned?.IsActive ? 1 : 0)
                            setProductionDate(returned?.ProductionDate)
                            setBoxProdId(returned?.BoxProductionId)

                            const findBoxName =
                              boxProdData?.find(
                                (box) => box?.BoxId === returned?.BoxId
                              )?.BoxName ?? ''

                            setBoxName(findBoxName)
                            setProduceVisible(true)
                          }}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableProducedBoxID(returned?.BoxProductionId)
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
          <div className="text-center w-full text-slate-900 font-semibold my-10 border-2 border-dashed border-[#7408a6] p-12 rounded-2xl">
            Henüz üretilen kutu yok!
          </div>
        )}
      </Container>
    </>
  )
}

export default ProducedBoxes
