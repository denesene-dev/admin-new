import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Input as Field,
  Table,
  Tooltip,
  Modal,
  Badge
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { TbMapPin, TbUserPlus } from 'react-icons/tb'
import { FiEdit2, FiSave } from 'react-icons/fi'
import { useEffect, useState, useLayoutEffect } from 'react'
import axios from 'axios'
import { MdOutlineDelete } from 'react-icons/md'
import { BsShop } from 'react-icons/bs'
import Image from 'next/image'
import { Formik, Form } from 'formik'
import ImagePicker from '@/components/custom/ImagePicker'
import { Tabs, Tab } from '@mui/material'
import { TabPanel } from '@/components/modals/boxdef'

const CustomerManagement = ({ data }) => {
  const t = 'Müşteri Yönetimi'
  const pageTitle = title(t)
  const [token] = findAuthToken()

  const [visible, setVisible] = useState(false)
  const [customers, setCustomers] = useState([])
  const [admins, setAdmins] = useState([])
  const [cities, setCities] = useState([])
  const [towns, setTowns] = useState([])
  const [districts, setDistricts] = useState([])
  const [streets, setStreets] = useState([])
  const [cityId, setCityId] = useState(null)
  const [townId, setTownId] = useState(null)
  const [districtId, setDistrictId] = useState(null)
  const [streetId, setStreetId] = useState(null)
  const [addressNumber, setAddressNumber] = useState(null)
  const [addressPart, setAddressPart] = useState(null)
  const [editVisible, setEditVisible] = useState(false)
  const [delVisible, setDelVisible] = useState(false)
  const [workOrderVisible, setWorkOrderVisible] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [value, setValue] = useState(0)
  const [editCustomerId, setEditCustomerId] = useState(0)
  const [modalType, setModalType] = useState('add')

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const closeHandler = () => {
    setVisible(false)
  }

  const getCities = async () => {
    const { data } = await axios.get(apiUrl('City'), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setCities(data)
  }

  const getTowns = async (cityId) => {
    const { data } = await axios.get(apiUrl(`getTownsByCity/${cityId}`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setTowns(data)
  }

  const getDistricts = async (townId) => {
    const { data } = await axios.get(apiUrl(`GetDistrictsByTown/${townId}`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setDistricts(data)
  }

  const getStreets = async (districtId) => {
    const { data } = await axios.get(
      apiUrl(`GetStreetsByDistrict/${districtId}`),
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setStreets(data)
  }

  const getAdmins = async (districtId) => {
    const { data } = await axios.get(`https://dene-sene.net/api/GetAdmins`, {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setAdmins(data)
  }

  const getCustomers = async (districtId) => {
    const { data } = await axios.get(`https://m.dnsn.com.tr/customer`, {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setCustomers(data)
  }

  useEffect(() => {
    getCities()
    getAdmins()
    getCustomers()
  }, [])

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <>
            <Button
              icon={<TbUserPlus size={20} fill="currentColor" />}
              color="secondary"
              flat
              onClick={() => {
                setVisible(true)
                setModalType('add')
              }}
            >
              Müşteri Ekle
            </Button>
          </>
        }
      >
        <Modal
          closeButton
          aria-labelledby="modal-title"
          open={visible}
          onClose={closeHandler}
          width="1400px"
        >
          <Modal.Header>
            {modalType !== 'add' && (
              <Tabs
                textColor="secondary"
                indicatorColor="secondary"
                value={value}
                onChange={(_, v) => setValue(v)}
                centered
              >
                <Tab label="Genel Bilgiler" />
                <Tab
                  label="Lokasyon Bilgileri"
                  disabled={editCustomerId === null}
                />
                <Tab
                  label="Çalışan Bilgileri"
                  disabled={editCustomerId === null}
                />
                <Tab
                  label="Marka/Ürün Bilgileri"
                  disabled={editCustomerId === null}
                />
                <Tab label="Stok Kartları" disabled={editCustomerId === null} />
              </Tabs>
            )}
          </Modal.Header>
          <Modal.Body>
            <TabPanel value={value} index={0}>
              <p className="text-xl text-center w-full mb-4 text-[#7408a6] font-semibold">
                Yeni Müşteri Ekle
              </p>
              <Formik
                initialValues={{
                  CustomerCode: '',
                  CustomerName: '',
                  Phone1: '',
                  Phone2: '',
                  Fax: '',
                  InvoiceTitle: '',
                  Note: '',
                  InfoMail: '',
                  UpdatedAt: '',
                  CreatedAt: '',
                  AddressData: {
                    City: {
                      Id: '',
                      Name: ''
                    },
                    Town: {
                      Id: null,
                      Name: ''
                    },
                    District: {
                      Id: null,
                      Name: ''
                    },
                    Street: {
                      Id: null,
                      Name: ''
                    },
                    AddressPart: null,
                    AddressNote: null,
                    AddressNumber: null
                  },
                  StatusData: {
                    StatusId: null,
                    StatusText: '',
                    CandidateCustomerDate: null,
                    PotentialCustomerRecordDate: '',
                    ActivationId: null
                  }
                }}
                onSubmit={(values) => console.log(values)}
              >
                <Form className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      name="CustomerName"
                      required={true}
                      bordered
                      label="Müşteri Adı"
                      placeholder="Müşteri Adı"
                      color="secondary"
                    />
                    <Field
                      name="CustomerCode"
                      required={true}
                      bordered
                      label="Müşteri Kodu"
                      placeholder="Müşteri Kodu"
                      color="secondary"
                    />
                    <Field
                      name="StatusData.StatusId"
                      as="select"
                      required={true}
                      bordered
                      label="Müşteri Durumu"
                      placeholder="Müşteri Durumu"
                      color="secondary"
                    >
                      <option value={0} selected hidden>
                        Seçiniz
                      </option>
                      <option value={1}>Potansiyel Müşteri</option>
                      <option value={2}>Aday Müşteri</option>
                      <option value={3}>Müşteri</option>
                    </Field>

                    <Field
                      name="StatusData.ActivationId"
                      as="select"
                      required={true}
                      bordered
                      label="Çalışma Durumu"
                      placeholder="Çalışma Durumu"
                      color="secondary"
                    >
                      <option value={0} selected hidden>
                        Seçiniz
                      </option>
                      <option value={1}>Çalışıyor</option>
                      <option value={2}>Çalışmıyor</option>
                      <option value={3}>Pasif</option>
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 mt-2 gap-6">
                    <div className="relative !border-[1px] grid grid-cols-3 gap-4 !border-[#7828c8] !border-solid !rounded-2xl !mt-2 p-6">
                      <p className="absolute -top-3 text-sm left-3 text-[#7828c8] px-4 bg-white dark:bg-[#16181A]">
                        Müşteri Adresi
                      </p>

                      <Field
                        name="AddressData.City.Id"
                        as="select"
                        required={true}
                        bordered
                        label="İl"
                        placeholder="İl"
                        color="secondary"
                        selected={cityId}
                        onChange={(e) => {
                          setCityId(e.target.value)
                          getTowns(e.target.value)
                          setTownId(null)
                          setDistrictId(null)
                          setStreetId(null)
                        }}
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {cities.map((city) => (
                          <option key={city.CityId} value={city.CityCode}>
                            {city.CityName}
                          </option>
                        ))}
                      </Field>

                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="İlçe"
                        placeholder="İlçe"
                        color="secondary"
                        disabled={cityId < 1}
                        onChange={(e) => {
                          setTownId(e.target.value)
                          getDistricts(e.target.value)
                          setDistrictId(null)
                          setStreetId(null)
                        }}
                      >
                        <option value={0} selected disabled hidden>
                          Seçiniz
                        </option>
                        {towns.map((town) => (
                          <option key={town.TownId} value={town.TownId}>
                            {town.TownName}
                          </option>
                        ))}
                      </Field>

                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Semt/Mahalle"
                        placeholder="Semt/Mahalle"
                        color="secondary"
                        disabled={townId < 1}
                        onChange={(e) => {
                          setDistrictId(e.target.value)
                          getStreets(e.target.value)
                          setStreetId(null)
                        }}
                      >
                        <option value={0} selected disabled hidden>
                          Seçiniz
                        </option>
                        {districts.map((district) => (
                          <option
                            key={district.DistrictId}
                            value={district.DistrictId}
                          >
                            {district.DistrictName}
                          </option>
                        ))}
                      </Field>

                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Cadde/Sokak"
                        placeholder="Cadde/Sokak"
                        color="secondary"
                        disabled={districtId < 1}
                        onChange={(e) => {
                          setStreetId(e.target.value)
                        }}
                      >
                        <option value={0} selected disabled hidden>
                          Seçiniz
                        </option>
                        {streets.map((street) => (
                          <option key={street.StreetId} value={street.StreetId}>
                            {street.StreetName}
                          </option>
                        ))}
                      </Field>

                      <Field
                        required={true}
                        bordered
                        label="Adres Numarası"
                        placeholder="Adres Numarası"
                        color="secondary"
                        value={addressNumber}
                        onChange={(e) => {
                          const { value: val } = e.target

                          if (val.length > 5) return

                          if (/^\d*[0-9a-fA-F]$/.test(val)) {
                            setAddressNumber(
                              val
                                .replace(/^(\d*)([a-fA-F])$/, '$1/$2')
                                .replace(/\/$/, '')
                            )
                          } else if (val.length === 0) {
                            setAddressNumber('')
                          } else {
                            setAddressNumber(val)
                          }
                        }}
                      />

                      <Field
                        required={true}
                        bordered
                        label="Adres Açıklaması"
                        placeholder="Adres Açıklaması"
                        color="secondary"
                        value={addressPart}
                        onChange={(e) => {
                          const { value } = e.target

                          const isErr =
                            new RegExp(/^.*\bmah/i).test(
                              e.target.value.toLocaleLowerCase('tr-TR')
                            ) ||
                            new RegExp(/^.*\bsok/i).test(
                              e.target.value.toLocaleLowerCase('tr-TR')
                            ) ||
                            new RegExp(/\bmh\b/g).test(
                              e.target.value.toLocaleLowerCase('tr-TR')
                            ) ||
                            new RegExp(/\bcd\b/g).test(
                              e.target.value.toLocaleLowerCase('tr-TR')
                            ) ||
                            new RegExp(/\bsk\b/g).test(
                              e.target.value.toLocaleLowerCase('tr-TR')
                            ) ||
                            new RegExp(/^.*\bcad/i).test(
                              e.target.value.toLocaleLowerCase('tr-TR')
                            )

                          if (isErr) {
                            setHasError(true)
                          } else {
                            setHasError(false)
                          }

                          setAddressPart(value)
                        }}
                      />

                      {hasError && (
                        <small className="text-red-800 font-semibold block p-2 tracking-tighter">
                          Lütfen adres kısmına mahalle, sokak ya da cadde
                          yazmayınız.
                        </small>
                      )}

                      <Field
                        required={true}
                        bordered
                        label="Telefon Numarası"
                        placeholder="Telefon Numarası"
                        color="secondary"
                      />

                      <Field
                        required={true}
                        bordered
                        label="2. Telefon Numarası"
                        placeholder="2. Telefon Numarası"
                        color="secondary"
                      />

                      <Field
                        required={true}
                        bordered
                        label="Web Adresi"
                        placeholder="Web Adresi"
                        color="secondary"
                      />

                      <Field
                        required={true}
                        bordered
                        label="FAX"
                        placeholder="FAX"
                        color="secondary"
                      />

                      <Field
                        required={true}
                        bordered
                        label="Mail Adresi"
                        placeholder="Mail Adresi"
                        color="secondary"
                      />

                      <Field
                        required={true}
                        bordered
                        label="Not"
                        placeholder="Not"
                        color="secondary"
                      />
                    </div>

                    <div className="!border-[1px] !border-solid !border-[#7408a6] relative p-3 rounded-3xl flex flex-col gap-2">
                      <p className="absolute -top-3 left-3 text-sm text-[#7828c8] px-4 bg-white dark:bg-[#16181A]">
                        DNSN İletişim Bilgileri
                      </p>

                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Satış Temsilcisi"
                        placeholder="Satış Temsilcisi"
                        color="secondary"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {admins.map((admin) => (
                          <option key={admin.UserId} value={admin.UserId}>
                            {admin.FullName} / {admin.PhoneNumber} /{' '}
                            {admin.EmailAddress}
                          </option>
                        ))}
                      </Field>
                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Müşteri Temsilcisi"
                        placeholder="Müşteri Temsilcisi"
                        color="secondary"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {admins.map((admin) => (
                          <option key={admin.UserId} value={admin.UserId}>
                            {admin.FullName} / {admin.PhoneNumber} /{' '}
                            {admin.EmailAddress}
                          </option>
                        ))}
                      </Field>
                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Yazılım Temsilcisi"
                        placeholder="Yazılım Temsilcisi"
                        color="secondary"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {admins.map((admin) => (
                          <option key={admin.UserId} value={admin.UserId}>
                            {admin.FullName} / {admin.PhoneNumber} /{' '}
                            {admin.EmailAddress}
                          </option>
                        ))}
                      </Field>
                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Operasyon Temsilcisi"
                        placeholder="Operasyon Temsilcisi"
                        color="secondary"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {admins.map((admin) => (
                          <option key={admin.UserId} value={admin.UserId}>
                            {admin.FullName} / {admin.PhoneNumber} /{' '}
                            {admin.EmailAddress}
                          </option>
                        ))}
                      </Field>
                      <Field
                        as="select"
                        required={true}
                        bordered
                        label="Muhasebe/Finans Temsilcisi"
                        placeholder="Muhasebe/Finans Temsilcisi"
                        color="secondary"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {admins.map((admin) => (
                          <option key={admin.UserId} value={admin.UserId}>
                            {admin.FullName} / {admin.PhoneNumber} /{' '}
                            {admin.EmailAddress}
                          </option>
                        ))}
                      </Field>
                    </div>
                  </div>
                  <p className="text-[#7828c8] text-sm !-mb-2">
                    Müşteri Logosu
                  </p>
                  <ImagePicker />

                  <Button color="secondary" flat className="mt-3" type="submit">
                    MÜŞTERİ EKLE
                  </Button>
                </Form>
              </Formik>
            </TabPanel>
          </Modal.Body>
        </Modal>
        <Table
          aria-label="Example table with static content"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column align="center">Logo</Table.Column>
            <Table.Column align="center">Müşteri Adı</Table.Column>
            <Table.Column align="center">Müşteri Kodu</Table.Column>
            <Table.Column align="center">Telefon</Table.Column>
            <Table.Column align="center">Durum</Table.Column>
            <Table.Column align="center">Çalışma Durumu</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {customers.map((customer) => (
              <Table.Row key={customer.CustomerId}>
                <Table.Cell>
                  <div className="flex items-center justify-center w-full">
                    <Image
                      src="/logo.png"
                      width={50}
                      height={50}
                      alt="brand_logo"
                    />
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{customer.CustomerName}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{customer.CustomerCode}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{customer.Phone1}</div>
                </Table.Cell>
                <Table.Cell>
                  {customer.StatusData?.StatusId === 1 && (
                    <div className="text-center">
                      <Badge color="primary" variant="flat">
                        Potansiyel
                      </Badge>
                    </div>
                  )}
                  {customer.StatusData?.StatusId === 2 && (
                    <div className="text-center">
                      <Badge color="success" variant="flat">
                        Aday
                      </Badge>
                    </div>
                  )}
                  {customer.StatusData?.StatusId === 3 && (
                    <div className="text-center">
                      <Badge color="secondary" variant="flat">
                        Müşteri
                      </Badge>
                    </div>
                  )}
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <Badge color="secondary" variant="flat">
                      Çalışıyor
                    </Badge>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="secondary">
                        <BsShop
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-[#7408a6] hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Düzenle" color="invert">
                        <TbUserPlus
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-slate-900 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Düzenle" color="warning">
                        <TbMapPin
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-orange-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          onClick={() => {
                            setVisible(true)
                            setModalType('edit')
                          }}
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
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
      </Container>
    </>
  )
}

export default CustomerManagement
