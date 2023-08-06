import Head from 'next/head'
import { nanoid } from 'nanoid'
import { hideSidebar } from '@/components/modals/helpers'
import Container from '@/components/layout/content'
import {
  Button,
  Input,
  Table,
  Tooltip,
  Modal,
  Text,
  Checkbox,
  Textarea,
  Badge
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import { MdOutlineDelete, MdQueryStats, MdChecklist } from 'react-icons/md'
import { FiEdit2, FiSave } from 'react-icons/fi'
import { BiStats } from 'react-icons/bi'
import { useEffect, useState, useLayoutEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { MdOutlineAddLink } from 'react-icons/md'
import { Autocomplete, TextField } from '@mui/material'

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1 // Months are zero-based, so we add 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const WorkOrders = ({ data }) => {
  const [delVisible, setDelVisible] = useState(false)
  const [deletableOrderID, setDeletableOrderID] = useState(false)
  const [workOrderVisible, setWorkOrderVisible] = useState(false)
  const [selectedProjectID, setSelectedProjectID] = useState(null)
  const [workOrderDate, setWorkOrderDate] = useState('')
  const [quantity, setQuantity] = useState('')
  const [forwarded, setForwarded] = useState(0)
  const [labeled, setLabeled] = useState(0)
  const [produced, setProduced] = useState(0)
  const [description, setDescription] = useState('')

  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(workOrderVisible)
  }, [workOrderVisible])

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

    setWorkOrderDate(svalue)
  }

  const handleWorkOrderSubmit = async () => {
    try {
      await axios.post(apiUrl(`/PostProcessOrder`), workOrderPayload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('İş Emri başarıyla kaydedildi')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }

  const closeDelHandler = () => {
    setDelVisible(false)
  }
  const closeWorkOrderHandler = () => {
    setWorkOrderVisible(false)
  }

  const handleChange = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { ProjectId } = data.find(
        (i) => i.ProjectName === event.target.textContent
      )
      setSelectedProjectID(ProjectId)

      return
    }
    setSelectedProjectID(null)
  }

  const workOrderPayload = {
    ProcessOrderId: null,
    OrderDate: workOrderDate,
    ProjectId: selectedProjectID,
    Quantity: quantity,
    Forwarded: forwarded,
    Labeled: labeled,
    Produced: produced,
    Description: description
  }

  const t = 'İş Emirleri'
  const pageTitle = title(t)
  const [token] = findAuthToken()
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
        onClose={closeDelHandler}
      >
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
                  `/DeleteProcessOrder?processOrderId=${deletableOrderID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('İş Emri başarıyla silindi!')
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
        open={workOrderVisible}
        onClose={closeWorkOrderHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">Yeni İş Emri Ekle</h4>
        </Modal.Header>
        <Modal.Body className="flex items-center justify-center">
          <Autocomplete
            fullWidth
            disablePortal
            options={data?.reduce((acc, val) => {
              acc.push({
                label: val?.ProjectName,
                value: val?.ProjectId
              })
              return acc
            }, [])}
            onChange={handleChange}
            color="purple"
            renderInput={(params) => (
              <TextField
                {...params}
                label={'Proje seçiniz.'}
                color="secondary"
              />
            )}
          />
          <div className="w-full">
            <Input
              color="secondary"
              clearable
              fullWidth
              bordered
              label="İş Emri Tarihi"
              type="date"
              onChange={handleDatePicker}
            />
          </div>
          <Checkbox.Group
            label="Ürün İşlemleri"
            orientation="horizontal"
            color="secondary"
            className="mt-2"
          >
            <Checkbox
              onChange={(isChecked) => setProduced(isChecked ? 1 : 0)}
              value={produced}
            >
              Üret
            </Checkbox>
            <Checkbox
              onChange={(isChecked) => setLabeled(isChecked ? 1 : 0)}
              value={labeled}
            >
              Etiketle
            </Checkbox>
            <Checkbox
              onChange={(isChecked) => setForwarded(isChecked ? 1 : 0)}
              value={forwarded}
            >
              Sevket
            </Checkbox>
          </Checkbox.Group>
          <Input
            type="number"
            min={0}
            color="secondary"
            clearable
            fullWidth
            bordered
            label="Adet"
            onChange={(e) => {
              setQuantity(e.target.value)
              console.log(quantity)
            }}
          />
          <div className="mt-5 w-full">
            <Textarea
              fullWidth
              labelPlaceholder="İş Emri Açıklaması"
              status="secondary"
              onChange={(e) => {
                setDescription(e.target.value)
              }}
            />
          </div>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeWorkOrderHandler}>
            Vazgeç
          </Button>
          <Button auto flat color="success" onPress={handleWorkOrderSubmit}>
            Kaydet
          </Button>
        </Modal.Footer>
      </Modal>

      <Container
        title={t}
        endContent={
          <Button
            icon={<MdOutlineAddLink size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => {
              setWorkOrderVisible(true)
            }}
          >
            İş Emri Ekle
          </Button>
        }
      >
        <Table
          aria-label="Example table with static content"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column>Proje</Table.Column>
            <Table.Column align="center">Emir Tarihi</Table.Column>
            <Table.Column align="center">Miktar</Table.Column>
            <Table.Column align="center">Üretim</Table.Column>
            <Table.Column align="center">Etiket</Table.Column>
            <Table.Column align="center">Sevkiyat</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {data.map((order) => (
              <Table.Row key={order?.ProcessOrderId}>
                <Table.Cell>
                  <div className="font-semibold text-slate-900">
                    {order?.ProjectName}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {formatDate(order?.OrderDate)}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{order?.Quantity}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {order?.Produced === 1 ? (
                      <>
                        <Badge color="success" variant="flat">
                          Aktif
                        </Badge>
                      </>
                    ) : (
                      <>
                        <Badge color="error" variant="flat">
                          Pasif
                        </Badge>
                      </>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {order?.Labeled === 1 ? (
                      <>
                        <Badge color="success" variant="flat">
                          Aktif
                        </Badge>
                      </>
                    ) : (
                      <>
                        <Badge color="error" variant="flat">
                          Pasif
                        </Badge>
                      </>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {order?.Forwarded === 1 ? (
                      <>
                        <Badge color="success" variant="flat">
                          Aktif
                        </Badge>
                      </>
                    ) : (
                      <>
                        <Badge color="error" variant="flat">
                          Pasif
                        </Badge>
                      </>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="success">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableOrderID(order?.ProcessOrderId)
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
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetProcessOrders')
}

export default WorkOrders
