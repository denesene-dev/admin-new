import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table, Tooltip, Modal, Text, Input } from '@nextui-org/react'
import Image from 'next/image'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect } from 'react'
import { FiEdit2 } from 'react-icons/fi'
import axios from 'axios'
import { toast } from 'react-toastify'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'

const PhysicalBoxes = ({ data }) => {
  const t = 'Fiziksel Kutular'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [deletableFBoxID, setDeletableFBoxID] = useState(null)
  const [token] = findAuthToken()
  const [visible, setVisible] = useState(false)

  const [name, setName] = useState('')
  const [weight, setWeight] = useState('')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [length, setLength] = useState('')
  const [desi, setDesi] = useState([])
  const [desiId, setDesiId] = useState(null)
  const [boxes, setBoxes] = useState(data)
  const [type, setType] = useState('')
  const [itemData, setItemData] = useState(null)

  const handler = () => {
    setVisible(true)
  }

  const closeHandler = () => {
    setVisible(false)
    setName('')
    setWeight('')
    setHeight('')
    setWidth('')
    setLength('')
    setDesiId(null)
    setType(null)
  }

  const closeDelHandler = () => {
    setDelVisible(false)
  }

  const fetchData = async () => {
    try {
      const { data } = await axios.get(apiUrl('GetDesiRanges'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      setDesi(data)
    } catch (e) {
      // handle error
      toast.error('Bir Sorun Oluştu.')
      console.error(e)
    }
  }

  const refreshData = async () => {
    try {
      const { data } = await axios.get(apiUrl('GetPhysicalBoxes'), {
        headers: { Authorization: 'Bearer ' + token }
      })
      setBoxes(data)
    } catch (error) {
      console.error(error)
      toast.error('Kutular Getirilemedi.')
    }
  }

  useEffect(() => {
    if (type === 'edit' && itemData !== null) {
      const {
        Height: HG,
        Width: WI,
        Weight: WE,
        Length: LN,
        BoxName: BN,
        DesiRangeId: RI
      } = itemData

      setWidth(WI)
      setHeight(HG)
      setName(BN)
      setLength(LN)
      setWeight(WE)
      setDesiId(RI)
    }
  }, [type, itemData])

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      BoxName: name,
      DesiRangeId: desiId,
      FBoxId: type === 'add' ? '' : itemData?.FBoxId,
      Height: height,
      Length: length,
      Weight: weight,
      Width: width
    }

    const postDetail = {
      add: {
        method: 'post',
        url: 'PostPhysicalBox'
      },
      edit: {
        method: 'put',
        url: 'PutPhysicalBox'
      }
    }

    let detail = postDetail[type]

    try {
      const { status } = await axios[detail.method](
        apiUrl(detail.url),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )
      if (status !== 200) throw new Error()
    } catch (error) {
      console.error(error)
      toast.error(`Kutu ${type === 'add' ? 'Eklenemedi' : 'Düzenlenemedi'}.`)
    } finally {
      refreshData()
      closeHandler()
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
                apiUrl(`DeletePhysicalBox?physicalBoxId=${deletableFBoxID}`),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Fiziksel Kutu başarıyla silindi!')
              closeDelHandler()
              refreshData()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal closeButton blur open={visible} onClose={closeHandler}>
        <Modal.Body>
          <div>
            <Text
              h4
              className="tracking-wide text-center py-1 text-[#7408a6] font-semibold"
            >
              {type === 'edit' && 'Fiziksel Kutuyu Düzenle'}
              {type === 'add' && 'Fiziksel Kutu Ekle'}
            </Text>
            <form className="flex flex-col gap-4 mt-4" onSubmit={handleSubmit}>
              <Input
                color="secondary"
                value={name}
                onChange={(e) => setName(e.target.value)}
                label="Kutu Adı"
                bordered
                fullWidth
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  color="secondary"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  label="Ağırlık"
                  bordered
                  fullWidth
                />
                <Input
                  color="secondary"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  label="Genişlik"
                  bordered
                  fullWidth
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  color="secondary"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  label="Yükseklik"
                  bordered
                  fullWidth
                />
                <Input
                  color="secondary"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  label="Uzunluk"
                  bordered
                  fullWidth
                />
              </div>

              {desi.length > 0 && (
                <FormControl fullWidth>
                  <InputLabel id="desi-range" color="secondary">
                    Desi Aralığı
                  </InputLabel>
                  <Select
                    color="secondary"
                    labelId="desi-range"
                    value={desiId}
                    label="Desi Aralığı"
                    onChange={(event) => {
                      setDesiId(+event.target.value)
                    }}
                  >
                    {desi.map((de, i) => (
                      <MenuItem value={de.DesiRangeId} key={i}>
                        {de.DesiRangeName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              <Button color="secondary" className="my-4" type="submit">
                {type === 'add' && 'Ekle'}
                {type === 'edit' && 'Düzenle'}
              </Button>
            </form>
          </div>
        </Modal.Body>
      </Modal>

      <Container
        title={t}
        endContent={
          <Button
            icon={
              <Image
                src="/images/logobutton.svg"
                alt="logo"
                width={30}
                height={30}
              />
            }
            onPress={() => {
              setType('add')
              handler()
            }}
            color="secondary"
            flat
          >
            Kutu Ekle
          </Button>
        }
      >
        {boxes.length > 0 ? (
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column>Kutu Adı</Table.Column>
              <Table.Column align="center">Ağırlık</Table.Column>
              <Table.Column align="center">Yükseklik</Table.Column>
              <Table.Column align="center">Genişlik</Table.Column>
              <Table.Column align="center">Uzunluk</Table.Column>
              <Table.Column align="center">Desi Aralığı</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {boxes.map((physical) => (
                <Table.Row key={physical?.FBoxId}>
                  <Table.Cell>
                    <div>{physical?.BoxName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{physical?.Weight}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{physical?.Height}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{physical?.Width}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{physical?.Length}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{physical?.DesiRangeId}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      <div
                        className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip
                          content="Düzenle"
                          onClick={() => {
                            setType('edit')
                            handler()
                            setItemData(physical)
                          }}
                          color="primary"
                        >
                          <FiEdit2
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          />
                        </Tooltip>
                        <Tooltip
                          content="Sil"
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableFBoxID(physical?.FBoxId)
                          }}
                          color="error"
                        >
                          <MdOutlineDelete
                            className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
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
            Henüz eklenen fiziksel kutu yok!
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  return await getServerSideData('GetPhysicalBoxes')
}

export default PhysicalBoxes
