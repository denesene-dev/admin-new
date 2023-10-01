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
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { MdOutlineDelete } from 'react-icons/md'
import { HiOutlineLocationMarker } from 'react-icons/hi'
import { AiOutlineUserAdd } from 'react-icons/ai'
import { FiEdit2, FiSave } from 'react-icons/fi'
import { useEffect, useState, useLayoutEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import {
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField
} from '@mui/material'

const Suppliers = ({ data }) => {
  const t = 'Tedarikçiler'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [locVisible, setLocVisible] = useState(false)
  const [editVisible, setEditVisible] = useState(false)
  const [supplierName, setSupplierName] = useState('')
  const [supplierShowName, setSupplierShowName] = useState('')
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

  const [isNewLocation, setIsNewLocation] = useState(false)
  const [isActive, setIsActive] = useState(true)
  const [LocationName, sLocationName] = useState('')
  const [Phone1, sPhone1] = useState('')
  const [Phone2, sPhone2] = useState('')
  const [AuthorizedPerson1, sAuthorizedPerson1] = useState('')
  const [JobTitle1, sJobTitle1] = useState('')
  const [GSM1, sGSM1] = useState('')
  const [InternalNumber1, sInternalNumber1] = useState('')
  const [Email1, sEmail1] = useState('')
  const [AuthorizedPerson2, sAuthorizedPerson2] = useState('')
  const [JobTitle2, sJobTitle2] = useState('')
  const [GSM2, sGSM2] = useState('')
  const [InternalNumber2, sInternalNumber2] = useState('')
  const [Email2, sEmail2] = useState('')
  const [Address, sAddress] = useState('')
  const [AddressDirections, sAddressDirections] = useState('')
  const [Memo, sMemo] = useState('')
  const [SupplierLocationId, sSupplierLocationId] = useState('')
  const [type, setType] = useState('add')

  const addNewLocation = () => {
    setType('add')
    setIsNewLocation(true)
  }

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

  const setEditData = (obj) => {
    setIsActive(true)
    sLocationName(obj?.LocationName ?? '')
    sPhone1(obj?.Phone1 ?? '')
    sPhone2(obj?.Phone2 ?? '')
    sAuthorizedPerson1(obj?.AuthorizedPerson1 ?? '')
    sJobTitle1(obj?.JobTitle1 ?? '')
    sGSM1(obj?.GSM1 ?? '')
    sInternalNumber1(obj?.InternalNumber1 ?? '')
    sEmail1(obj?.Email1 ?? '')
    sAuthorizedPerson2(obj?.AuthorizedPerson2 ?? '')
    sJobTitle2(obj?.JobTitle2 ?? '')
    sGSM2(obj?.GSM2 ?? '')
    sInternalNumber2(obj?.InternalNumber2 ?? '')
    sEmail2(obj?.Email2 ?? '')
    sAddress(obj?.Address ?? '')
    sAddressDirections(obj?.AddressDirections ?? '')
    sMemo(obj?.Memo ?? '')
    sSupplierLocationId(obj?.SupplierLocationId)
    setType('edit')
    setIsNewLocation(true)
  }

  const clearLocationState = () => {
    setIsNewLocation(false)
    setIsActive(true)
    sLocationName('')
    sPhone1('')
    sPhone2('')
    sAuthorizedPerson1('')
    sJobTitle1('')
    sGSM1('')
    sInternalNumber1('')
    sEmail1('')
    sAuthorizedPerson2('')
    sJobTitle2('')
    sGSM2('')
    sInternalNumber2('')
    sEmail2('')
    sAddress('')
    sAddressDirections('')
    sMemo('')
    sSupplierLocationId('')
    setType('add')
  }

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
    clearLocationState()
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

  const handleNewLocation = async (event, obj) => {
    event.preventDefault()

    let payload = {
      SupplierLocationId,
      SupplierId: obj?.SupplierId,
      LocationName,
      Address,
      AddressDirections,
      Phone1,
      Phone2,
      AuthorizedPerson1,
      GSM1,
      JobTitle1,
      InternalNumber1,
      Email1,
      AuthorizedPerson2,
      GSM2,
      JobTitle2,
      InternalNumber2,
      Email2,
      Memo,
      IsActive: isActive === true ? 1 : 0
    }

    if (LocationName.length === 0 || Address.length === 0) {
      toast.error('Zorunlu alanları doldurmanız gerekmektedir!')
      return
    }

    try {
      await axios[type === 'add' ? 'post' : 'put'](
        apiUrl(type === 'add' ? 'PostSupplierLocation' : 'PutSupplierLocation'),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )

      toast.success('İşlem başarılı!')
      window.location.reload()
    } catch (e) {
      toast.error('Hata: ' + e.message)
    }
  }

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
          <div className="flex justify-between items-center py-2">
            <Text h4>
              Tedarikçi:{'   '}
              <span className="text-[#7408a6]">{supplierShowName}</span>
            </Text>
            <Button
              onClick={
                isNewLocation ? () => setIsNewLocation(false) : addNewLocation
              }
              color={isNewLocation ? 'error' : 'secondary'}
              className={suppLocDetail?.length === 0 ? 'ml-auto' : ''}
            >
              {isNewLocation ? 'Vazgeç' : 'Yeni Lokasyon Ekle'}
            </Button>
          </div>

          {isNewLocation ? (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => handleNewLocation(e, suppLocDetail[0])}
            >
              <div className="grid grid-cols-2 gap-4">
                <FormControl>
                  <InputLabel id="tedarikci-adi">Tedarikçi</InputLabel>
                  <Select
                    labelId="tedarikci-adi"
                    defaultValue="1"
                    label="Tedarikçi"
                    disabled
                  >
                    <MenuItem value="1">
                      {suppLocDetail[0]?.SupplierName}
                    </MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Lokasyon İsmi (*)"
                  color="secondary"
                  value={LocationName}
                  onChange={(e) => sLocationName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Telefon 1"
                  color="secondary"
                  value={Phone1}
                  onChange={(e) => sPhone1(e.target.value)}
                />
                <TextField
                  label="Telefon 2"
                  color="secondary"
                  value={Phone2}
                  onChange={(e) => sPhone2(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Yetkili Kişi 1"
                  color="secondary"
                  value={AuthorizedPerson1}
                  onChange={(e) => sAuthorizedPerson1(e.target.value)}
                />
                <TextField
                  label="Unvanı"
                  color="secondary"
                  value={JobTitle1}
                  onChange={(e) => sJobTitle1(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="GSM"
                  color="secondary"
                  value={GSM1}
                  onChange={(e) => sGSM1(e.target.value)}
                />
                <TextField
                  label="Dahili Numara"
                  color="secondary"
                  value={InternalNumber1}
                  onChange={(e) => sInternalNumber1(e.target.value)}
                />
              </div>
              <TextField
                label="E-Mail"
                color="secondary"
                value={Email1}
                onChange={(e) => sEmail1(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Yetkili Kişi 2"
                  color="secondary"
                  value={AuthorizedPerson2}
                  onChange={(e) => sAuthorizedPerson2(e.target.value)}
                />
                <TextField
                  label="Unvanı"
                  color="secondary"
                  value={JobTitle2}
                  onChange={(e) => sJobTitle2(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="GSM"
                  color="secondary"
                  value={GSM2}
                  onChange={(e) => sGSM2(e.target.value)}
                />
                <TextField
                  label="Dahili Numara"
                  color="secondary"
                  value={InternalNumber2}
                  onChange={(e) => sInternalNumber2(e.target.value)}
                />
              </div>
              <TextField
                label="E-Mail"
                color="secondary"
                value={Email2}
                onChange={(e) => sEmail2(e.target.value)}
              />
              <TextField
                label="Adres (*)"
                color="secondary"
                value={Address}
                onChange={(e) => sAddress(e.target.value)}
              />
              <TextField
                label="Adres Tarifi"
                color="secondary"
                value={AddressDirections}
                onChange={(e) => sAddressDirections(e.target.value)}
              />
              <TextField
                label="Not"
                color="secondary"
                value={Memo}
                onChange={(e) => sMemo(e.target.value)}
              />

              <FormControlLabel
                control={
                  <Switch
                    onChange={(e) => setIsActive(e.target.checked)}
                    color="secondary"
                    defaultChecked={isActive === true}
                  />
                }
                label="Aktif"
              />

              <Button
                type="submit"
                className="w-full mt-6"
                size="lg"
                color="secondary"
              >
                Kaydet
              </Button>
            </form>
          ) : (
            <>
              {suppLocDetail.length > 0 ? (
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
                    <Table.Column align="center">
                      Yetkili Kişi Telefon
                    </Table.Column>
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
                                    onClick={() => setEditData(suppLoc)}
                                  />
                                </Tooltip>
                                <Tooltip content="Sil" color="error">
                                  <MdOutlineDelete
                                    className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                    onClick={() => {
                                      setDelVisible(true)
                                      setDelSuppID(suppLoc?.SupplierId)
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
                <div className="border-2 border-dashed border-[#7408a6] text-center rounded-3xl py-6">
                  <Text className="font-semibold text-slate-900 italic">
                    Eklenmiş Lokasyon bilgisi bulunamadı!
                  </Text>
                </div>
              )}
            </>
          )}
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
                                setSupplierShowName(supplier?.SupplierName)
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

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);
  if (!isAuthorized) return { props: {} };

  return await getServerSideData('GetSuppliers')
}

export default Suppliers
