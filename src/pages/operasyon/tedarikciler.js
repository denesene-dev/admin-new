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
import { MdOutlineDelete } from 'react-icons/md'
import { HiOutlineLocationMarker } from 'react-icons/hi'
import { AiOutlineUserAdd } from 'react-icons/ai'
import { FiEdit2, FiSave } from 'react-icons/fi'
import { useEffect, useState, useLayoutEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Suppliers = ({ data }) => {
  const t = 'Tedarikçiler'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [locVisible, setLocVisible] = useState(false)
  const [editVisible, setEditVisible] = useState(false)
  const [supplierName, setSupplierName] = useState('')
  const [supplierEditName, setSupplierEditName] = useState('')
  const [supplierEditInitialName, setSupplierEditInitialName] = useState('')
  const [supplierEditInitialAddress, setSupplierEditInitialAddress] =
    useState('')
  const [supplierAddress, setSupplierAddress] = useState('')
  const [supplierEditAddress, setSupplierEditAddress] = useState('')
  const [addVisible, setAddVisible] = useState(false)
  const [delSuppID, setDelSuppID] = useState(null)
  const [supplierEditID, setSupplierEditID] = useState(null)
  const [suppLocDetail, setSuppLocDetail] = useState([])
  const [token] = findAuthToken()

  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(addVisible)
  }, [addVisible])

  useLayoutEffect(() => {
    hideSidebar(editVisible)
  }, [editVisible])

  useLayoutEffect(() => {
    hideSidebar(locVisible)
  }, [locVisible])

  const closeDelHandler = () => {
    setDelVisible(false)
  }

  const closeAddHandler = () => {
    setAddVisible(false)
  }

  const closeEditHandler = () => {
    setEditVisible(false)
  }

  const closeLocHandler = () => {
    setLocVisible(false)
  }

  const addPayload = {
    __KEY__: nanoid(),
    SupplierName: supplierName,
    Address: supplierAddress
  }

  const editPayload = {
    SupplierId: supplierEditID,
    SupplierName: supplierEditName,
    Address: supplierEditAddress
  }

  const handleSupplierSubmit = async () => {
    try {
      await axios.post(apiUrl(`/PostSupplier`), addPayload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('Tedarikçi başarıyla eklendi!')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }

  const handleSupplierEdit = async () => {
    try {
      await axios.put(apiUrl(`/PutSupplier`), editPayload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('Tedarikçi başarıyla düzenlendi!')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }

  const fetchData = async (locSuppID) => {
    try {
      const { data } = await axios.get(
        apiUrl(`GetSupplierLocationBySupplier?supplierId=${locSuppID}`),
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )
      setSuppLocDetail(data)
    } catch (e) {
      // handle error
      toast.error('Fetch atılamadı')
      console.error(e)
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
                apiUrl(`/DeleteSupplier?supplierId=${delSuppID}`),
                {
                  headers: { Authorization: 'Bearer ' + token }
                }
              )

              toast.success('Tedarikçi başarıyla silindi!')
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
        open={addVisible}
        onClose={closeAddHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">Yeni Tedarikçi Ekle</h4>
        </Modal.Header>
        <Modal.Body>
          <Input
            bordered
            placeholder="Tedarikçi Adı"
            color="secondary"
            onChange={(e) => {
              setSupplierName(e.target.value)
            }}
          />
          <Input
            bordered
            placeholder="Tedarikçi Adresi"
            color="secondary"
            onChange={(e) => {
              setSupplierAddress(e.target.value)
            }}
          />
          <Button flat color="secondary" onClick={handleSupplierSubmit}>
            <FiSave className="mr-2" />
            KAYDET
          </Button>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={editVisible}
        onClose={closeEditHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">Tedarikçi Düzenle</h4>
        </Modal.Header>
        <Modal.Body>
          <Input
            bordered
            placeholder="Tedarikçi Adı"
            color="secondary"
            initialValue={supplierEditInitialName}
            onChange={(e) => {
              setSupplierEditName(e.target.value)
            }}
          />
          <Input
            bordered
            placeholder="Tedarikçi Adresi"
            color="secondary"
            initialValue={supplierEditInitialAddress}
            onChange={(e) => {
              setSupplierEditAddress(e.target.value)
            }}
          />
          <Button flat color="secondary" onClick={handleSupplierEdit}>
            <FiEdit2 className="mr-2" />
            DÜZENLE
          </Button>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={editVisible}
        onClose={closeEditHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">Tedarikçi Düzenle</h4>
        </Modal.Header>
        <Modal.Body>
          <Input
            bordered
            placeholder="Tedarikçi Adı"
            color="secondary"
            initialValue={supplierEditInitialName}
            onChange={(e) => {
              setSupplierEditName(e.target.value)
            }}
          />
          <Input
            bordered
            placeholder="Tedarikçi Adresi"
            color="secondary"
            initialValue={supplierEditInitialAddress}
            onChange={(e) => {
              setSupplierEditAddress(e.target.value)
            }}
          />
          <Button flat color="secondary" onClick={handleSupplierEdit}>
            <FiEdit2 className="mr-2" />
            DÜZENLE
          </Button>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        closeButton
        blur
        scroll
        width="1600px"
        aria-labelledby="modal-title"
        open={locVisible}
        onClose={closeLocHandler}
      >
        <Modal.Header>
          <h4 className="text-[#7408a6]">Tedarikçi Lokasyon</h4>
        </Modal.Header>
        <Modal.Body className="mb-4">
          {suppLocDetail.map((suppLoca) => (
            <Text key={suppLoca?.SupplierId}>{suppLoca?.SupplierName}</Text>
          ))}
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column>Lokasyon Adı</Table.Column>
              <Table.Column align="center">Telefon</Table.Column>
              <Table.Column align="center">Yetkili Kişi</Table.Column>
              <Table.Column align="center">Yetkili Kişi Telefon</Table.Column>
              <Table.Column align="center">Aktif</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {suppLocDetail.map((suppLoc) => (
                <Table.Row key={suppLoc?.SupplierId}>
                  <Table.Cell>
                    <div>{suppLoc?.LocationName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div>{suppLoc?.Phone1}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div>{suppLoc?.AuthorizedPerson1}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div>{suppLoc?.GSM1}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {suppLoc?.IsActive === 1 ? (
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
                      <div className="text-center">
                        <div
                          className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <Tooltip content="Düzenle" color="success">
                            <FiEdit2
                              className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => {
                                setEditVisible(true)
                                setSupplierEditID(supplier?.SupplierId)
                                setSupplierEditInitialAddress(supplier?.Address)
                                setSupplierEditInitialName(
                                  supplier?.SupplierName
                                )
                                setSupplierEditAddress(supplier?.Address)
                                setSupplierEditName(supplier?.SupplierName)
                              }}
                            />
                          </Tooltip>
                          <Tooltip content="Sil" color="error">
                            <MdOutlineDelete
                              className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => {
                                setDelVisible(true)
                                setDelSuppID(supplier?.SupplierId)
                              }}
                            />
                          </Tooltip>
                        </div>
                      </div>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Container
        title={t}
        endContent={
          <Button
            icon={<AiOutlineUserAdd size={18} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => setAddVisible(true)}
          >
            Tedarikçi Ekle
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
              <Table.Column>Tedarikçi Adı</Table.Column>
              <Table.Column>Tedarikçi Adresi</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((supplier) => (
                <Table.Row key={supplier?.SupplierId}>
                  <Table.Cell>
                    <div>{supplier?.SupplierName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div>{supplier?.Address}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      <div className="text-center">
                        <div
                          className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <Tooltip content="Lokasyon" color="secondary">
                            <HiOutlineLocationMarker
                              className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-purple-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => {
                                setLocVisible(true)
                                fetchData(supplier?.SupplierId)
                              }}
                            />
                          </Tooltip>
                          <Tooltip content="Düzenle" color="success">
                            <FiEdit2
                              className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => {
                                setEditVisible(true)
                                setSupplierEditID(supplier?.SupplierId)
                                setSupplierEditInitialAddress(supplier?.Address)
                                setSupplierEditInitialName(
                                  supplier?.SupplierName
                                )
                                setSupplierEditAddress(supplier?.Address)
                                setSupplierEditName(supplier?.SupplierName)
                              }}
                            />
                          </Tooltip>
                          <Tooltip content="Sil" color="error">
                            <MdOutlineDelete
                              className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => {
                                setDelVisible(true)
                                setDelSuppID(supplier?.SupplierId)
                              }}
                            />
                          </Tooltip>
                        </div>
                      </div>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <div className="text-center w-full text-slate-900 font-semibold my-10 border-2 border-dashed border-[#7408a6] p-12 rounded-2xl">
            Henüz eklenen tedarikçi bulunamadı!
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetSuppliers')
}

export default Suppliers
