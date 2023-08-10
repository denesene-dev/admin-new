import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table, Tooltip, Modal, Text, Input } from '@nextui-org/react'
import Image from 'next/image'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect, useLayoutEffect } from 'react'
import { FiEdit2 } from 'react-icons/fi'
import { RxCube } from 'react-icons/rx'
import { TbCubeSend } from 'react-icons/tb'
import { Autocomplete, TextField } from '@mui/material'
import { hideSidebar } from '@/components/modals/helpers'
import axios from 'axios'
import { toast } from 'react-toastify'

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1 // Months are zero-based, so we add 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const Stock = ({ data }) => {
  const t = 'Stok İşlemleri'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [addVisible, setAddVisible] = useState(false)
  const [stockDate, setStockDate] = useState('')
  const [fromTos, setFromTos] = useState([])
  const [deletableStockHeadID, setDeletableStockHeadID] = useState(null)
  const [selectedStockID, setSelectedStockID] = useState(null)
  const [token] = findAuthToken()
  const closeDelHandler = () => {
    setDelVisible(false)
  }
  const closeAddHandler = () => {
    setAddVisible(false)
  }
  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])
  useLayoutEffect(() => {
    hideSidebar(addVisible)
  }, [addVisible])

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
      let { FromToTypeId } = data.find(
        (i) => i.FromToTypeName === event.target.textContent
      )
      setSelectedStockID(FromToTypeId)

      return
    }
    setSelectedStockID(null)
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
                  `/Stock/DeleteStockTransactionHeader?transactionHeaderId=${deletableStockHeadID}`
                ),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Stok İşlemi başarıyla silindi!')
              //window.location.reload()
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
        open={addVisible}
        onClose={closeAddHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">Stok İşlemi Ekle</h4>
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
          <div className="grid grid-cols-2">
            <Autocomplete
              fullWidth
              disablePortal
              options={options}
              onChange={handleChange}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Nereden'} color="secondary" />
              )}
              defaultValue={
                options?.find((i) => i.value === selectedStockID)?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              options={options}
              onChange={handleChange}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Nereden'} color="secondary" />
              )}
              defaultValue={
                options?.find((i) => i.value === selectedStockID)?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              options={options}
              onChange={handleChange}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Nereden'} color="secondary" />
              )}
              defaultValue={
                options?.find((i) => i.value === selectedStockID)?.label ?? ''
              }
            />
            <Autocomplete
              fullWidth
              disablePortal
              options={options}
              onChange={handleChange}
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Nereden'} color="secondary" />
              )}
              defaultValue={
                options?.find((i) => i.value === selectedStockID)?.label ?? ''
              }
            />
          </div>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeAddHandler}>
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
              //window.location.reload()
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
                      {formatDate(stock?.TransactionDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      <div
                        className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip content="Stok" color="success">
                          <RxCube
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                          />
                        </Tooltip>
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
