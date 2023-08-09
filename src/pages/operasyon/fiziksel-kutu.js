import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table, Tooltip, Modal, Text } from '@nextui-org/react'
import Image from 'next/image'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { MdOutlineDelete } from 'react-icons/md'
import { useState, useEffect, useLayoutEffect } from 'react'
import { FiEdit2 } from 'react-icons/fi'
import { hideSidebar } from '@/components/modals/helpers'
import axios from 'axios'
import { toast } from 'react-toastify'

const PhysicalBoxes = ({ data }) => {
  const t = 'Fiziksel Kutular'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [deletableFBoxID, setDeletableFBoxID] = useState(null)
  const [token] = findAuthToken()
  const closeDelHandler = () => {
    setDelVisible(false)
  }
  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  const fetchData = async () => {
    try {
      const { desi } = await axios.get(apiUrl('GetDesiRanges'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setCustomers(
        desi?.reduce((acc, { CustomerName, CustomerId }) => {
          acc.push({
            label: CustomerName,
            value: CustomerId
          })

          return acc
        }, [])
      )
    } catch (e) {
      // handle error
      toast.error('Fetch atılamadı')
      console.error(e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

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
            icon={
              <Image
                src="/images/logobutton.svg"
                alt="logo"
                width={30}
                height={30}
              />
            }
            color="secondary"
            flat
          >
            Kutu Ekle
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
              <Table.Column align="center">Ağırlık</Table.Column>
              <Table.Column align="center">Yükseklik</Table.Column>
              <Table.Column align="center">Genişlik</Table.Column>
              <Table.Column align="center">Uzunluk</Table.Column>
              <Table.Column align="center">Desi Aralığı</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((physical) => (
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
                              setDeletableFBoxID(physical?.FBoxId)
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
            Henüz eklenen fiziksel kutu yok!
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetPhysicalBoxes')
}

export default PhysicalBoxes
