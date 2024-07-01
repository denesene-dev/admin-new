import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table, Tooltip, Badge, Modal, Text } from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import BoxDefModal from '@/components/modals/boxdef'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import axios from 'axios'
import { toast } from 'react-toastify'

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)
  return { props: {} }
}

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1 // Months are zero-based, so we add 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const BoxDefinitions = () => {
  const t = 'Tanımlanmış Kutular'
  const pageTitle = title(t)
  const modalState = useState(false)
  const [visible, setVisible] = useState(false)
  const [boxDefType, setBoxDefType] = useState({ t: '', data: null })
  const [deletableBoxID, setDeletableBoxID] = useState('')
  const [data, setData] = useState([])

  const getData = async (signal = undefined) => {
    try {
      const { data } = await axios.get(apiUrl('GetBoxes'), {
        signal
      })
      setData(data)
    } catch (error) {
      console.error(error)
      if (!axios.isCancel(error)) toast.error('Kutular Getirilemedi.')
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    getData(controller.signal)
    return () => {
      controller.abort()
    }
  }, [])

  const [token] = findAuthToken()

  const closeHandler = () => {
    setVisible(false)
  }

  const onEdit = async (info) => {
    const { data: getBoxInfo } = await axios.get(
      apiUrl('GetBox/' + info.BoxId),
      {
        headers: { Authorization: 'Bearer ' + token }
      }
    )

    setBoxDefType({ t: 'edit', data: getBoxInfo })
    modalState[1](true)
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <BoxDefModal state={modalState} type={boxDefType} setData={setData} />
      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={visible}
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
              try {
                await axios.delete(
                  `${process.env.NEXT_PUBLIC_API_URL}/DeleteBox/${deletableBoxID}`
                )
                toast.success('DNSN Kutu başarıyla silindi!')
                setVisible(false)
                getData()
              } catch (error) {
                console.error(error)
                toast.error('Kutu Silinemedi.')
              }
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
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => {
              setBoxDefType({ t: 'add', data: null })
              modalState[1](true)
            }}
          >
            Kutu Tanımla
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
              <Table.Column>Kutu Adı</Table.Column>
              <Table.Column align="center">Kutu Ağırlığı</Table.Column>
              <Table.Column align="center">Kutu Yüksekliği</Table.Column>
              <Table.Column align="center">Kutu Genişliği</Table.Column>
              <Table.Column align="center">Kutu Uzunluğu</Table.Column>
              <Table.Column align="center">Seçim Başlangıç</Table.Column>
              <Table.Column align="center">Seçim Bitiş</Table.Column>
              <Table.Column align="center">Anket Bitiş</Table.Column>
              <Table.Column align="center">Adet</Table.Column>
              <Table.Column align="center">Aktiflik</Table.Column>
              <Table.Column align="center">Kutu Resim</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((box) => (
                <Table.Row key={box.BoxId}>
                  <Table.Cell>
                    <div>{box.BoxName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{box.Weight}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{box.Height}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{box.Width}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{box.Length}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(box.SelectionStartDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(box.SelectionEndDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {formatDate(box.LastSurveyDate)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{box.Quantity}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {box.IsActive === 1 ? (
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
                    <div className="text-center">
                      {box.BoxPhoto === null ? (
                        <div
                          className={`mx-auto cursor-default flex gap-2 w-max px-4  transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <Tooltip
                            content={
                              <Image
                                className="rounded-xl"
                                src={'/images/dnsnbox.svg'}
                                alt="BoxImage"
                                width={200}
                                height={175}
                              />
                            }
                            color="secondary"
                          >
                            <Image
                              className="rounded-xl"
                              src={'/images/dnsnbox.svg'}
                              alt="BoxImage"
                              width={50}
                              height={50}
                            />
                          </Tooltip>
                        </div>
                      ) : (
                        <div
                          className={`mx-auto cursor-default flex gap-2 w-max px-4  transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <Tooltip
                            content={
                              <Image
                                className="rounded-xl object-contain"
                                src={`https://api.dnsn.com.tr/FileManager/DNSN/BoxPhotos/${box.BoxPhoto}`}
                                alt="BoxImage"
                                width={200}
                                height={175}
                              />
                            }
                            color="secondary"
                          >
                            <div className="w-[50px] h-[50px] relative">
                              <Image
                                className="object-contain"
                                src={`https://api.dnsn.com.tr/FileManager/DNSN/BoxPhotos/${box.BoxPhoto}`}
                                alt="BoxImage"
                                fill
                              />
                            </div>
                          </Tooltip>
                        </div>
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
                          onClick={() => onEdit(box)}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDeletableBoxID(box.BoxId)
                            setVisible(true)
                          }}
                        />
                      </Tooltip>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
            <Table.Pagination
              shadow
              noMargin
              color="secondary"
              align="center"
              rowsPerPage={9}
              onPageChange={(page) => console.log({ page })}
            />
          </Table>
        ) : (
          <div className="border-2 border-dashed border-[#7408a6] text-center font-semibold rounded-3xl py-12">
            Herhangi bir tanımlı kutu bulunamadı.
          </div>
        )}
      </Container>
    </>
  )
}

export default BoxDefinitions
