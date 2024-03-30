import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table, Tooltip, Modal, Badge, Input } from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { apiUrl, findAuthToken, title } from '@/utils'
import { TbMapPin, TbUserPlus } from 'react-icons/tb'
import { FiEdit2 } from 'react-icons/fi'
import { useEffect, useState, useLayoutEffect, useCallback } from 'react'
import axios from 'axios'
import { MdOutlineDelete } from 'react-icons/md'
import { BsShop } from 'react-icons/bs'
import Image from 'next/image'
import { Formik, Form, Field, useField } from 'formik'
import ImagePicker from '@/components/custom/ImagePicker'
import { Tabs, Tab } from '@mui/material'
import { TabPanel } from '@/components/modals/boxdef'
import { ModifiedTextField } from '@/components/custom/formikInput'
import { useImageStore } from '@/store'
import { toast } from 'react-toastify'

const initialValues = {
  CustomerName: '',
  Phone1: '',
  Phone2: '',
  Fax: '',
  InvoiceTitle: '',
  InfoMail: '',
  UpdatedAt: '',
  CreatedAt: '',
  CityId: '',
  TownId: '',
  DistrictId: '',
  StreetId: '',
  AddressNumber: '',
  AddressPart: '',
  StatusId: null,
  StatusText: '',
  CandidateCustomerDate: null,
  PotentialCustomerRecordDate: '',
  Active: null,
  AddressPart: null,
  AddressNote: null,
  AddressNumber: null,
  WebAdress: '',
  SalesRepresentative: '',
  CustomerRepresentative: '',
  SoftwareRepresentative: '',
  OperationRepresentative: '',
  SalesRepresentative: ''
}

const Select = (props) => {
  const [field] = useField(props)
  const [options, setOptions] = useState([])

  const getData = useCallback(
    async (signal) => {
      try {
        const { data } = await axios.get(apiUrl(props.apiUrl), { signal })
        setOptions(data)
      } catch (e) {
        if (!axios.isCancel(e)) {
          console.error(e)
        }
      }
    },
    [props.apiUrl]
  )

  useEffect(() => {
    const controller = new AbortController()
    getData(controller.signal)
    return () => controller.abort()
  }, [props.apiUrl])

  const handleChange = (e) => {
    field.onChange(e)
    props.setter(Number(e.target.value))
  }

  return (
    <select
      {...field}
      onChange={handleChange}
      className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
    >
      <option value={0}>Seçiniz</option>
      {options.map((option, i) => (
        <option key={i} value={option[props.valueId]}>
          {option[props.valueLabelId]}
        </option>
      ))}
    </select>
  )
}

const CustomerManagement = ({ data }) => {
  const t = 'Müşteri Kartları'
  const pageTitle = title(t)
  const [token] = findAuthToken()

  const [visible, setVisible] = useState(false)
  const [customers, setCustomers] = useState([])
  const [singleCustomer, setSingleCustomer] = useState([])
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

  const { setPreviewMode, reset } = useImageStore()

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const closeHandler = () => {
    setVisible(false)
    reset()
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
                <Tab
                  label="TEKLİF/SÖZLEŞMELER"
                  disabled={editCustomerId === null}
                />
                <Tab
                  label="FATURALANDIRMA"
                  disabled={editCustomerId === null}
                />
                <Tab label="İLETİŞİM" disabled={editCustomerId === null} />
              </Tabs>
            )}
          </Modal.Header>
          <Modal.Body>
            <TabPanel value={value} index={0}>
              <p className="text-xl text-center w-full mb-4 text-[#7408a6] font-semibold">
                {modalType === 'add'
                  ? 'Yeni Müşteri Ekle'
                  : 'Müşteri Genel Bilgileri'}
              </p>
              <Formik
                initialValues={
                  modalType === 'add' ? initialValues : singleCustomer
                }
                onSubmit={async (values, { setSubmitting }) => {
                  setSubmitting(true)
                  try {
                    const { data } = await axios.post(
                      'https://m.dnsn.com.tr/customer',
                      {
                        ...values,
                        Active: Number(values.Active),
                        StatusId: Number(values.StatusId),
                        Base64Logo: null,
                        Phone1: `+90${values.Phone1}`,
                        Phone2: `+90${values.Phone2}`
                      }
                    )
                    toast.success(data.message)
                    setVisible(false)
                  } catch (e) {
                    console.error(e)
                  } finally {
                    setSubmitting(false)
                  }
                }}
              >
                {({ isSubmitting }) => (
                  <Form className="flex flex-col gap-3">
                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        name="CustomerName"
                        required={true}
                        bordered
                        label="Müşteri Adı"
                        placeholder="Müşteri Adı"
                        color="secondary"
                        as={Input}
                      />
                      <Field
                        name="CustomerShortName"
                        required={true}
                        bordered
                        label="Müşteri Kısa Adı"
                        placeholder="Müşteri Kodu"
                        color="secondary"
                        as={Input}
                      />

                      <div className="w-full">
                        <p className="text-[#7828c8] text-sm mb-1">
                          Müşteri Durumu
                        </p>
                        <Field
                          name="StatusId"
                          as="select"
                          required={true}
                          className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
                        >
                          <option value={0} selected hidden>
                            Seçiniz
                          </option>
                          <option value={1}>Potansiyel Müşteri</option>
                          <option value={2}>Aday Müşteri</option>
                          <option value={3}>Müşteri</option>
                        </Field>
                      </div>

                      <div className="w-full">
                        <p className="text-[#7828c8] text-sm mb-1">
                          Çalışma Durumu
                        </p>

                        <Field
                          name="Active"
                          as="select"
                          required={true}
                          className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
                        >
                          <option value={0} selected hidden>
                            Seçiniz
                          </option>
                          <option value={1}>Çalışıyor</option>
                          <option value={2}>Çalışmıyor</option>
                          <option value={3}>Pasif</option>
                        </Field>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 mt-2 gap-6">
                      <div className="relative !border-[1px] grid grid-cols-3 gap-4 !border-[#7828c8] !border-solid !rounded-2xl !mt-2 p-6 items-center justify-center">
                        <p className="absolute -top-3 text-sm left-3 text-[#7828c8] px-4 bg-white dark:bg-[#16181A]">
                          Müşteri Adresi
                        </p>

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm h-[24.5px] mb-1 ml-2">
                            İl
                          </p>
                          <Select
                            name="CityId"
                            valueId="CityId"
                            valueLabelId="CityName"
                            apiUrl="City"
                            setter={setCityId}
                          />
                        </div>

                        <div className="w-full">
                          <p className="text-[#7828c8] text-[14px] mb-1 ml-2">
                            İlçe
                          </p>
                          <Select
                            name="TownId"
                            valueId="TownId"
                            valueLabelId="TownName"
                            apiUrl={`getTownsByCity/${cityId}`}
                            setter={setTownId}
                          />
                        </div>

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm h-[24.5px] mb-1 ml-2">
                            Semt/Mahale
                          </p>
                          <Select
                            name="DistrictId"
                            valueId="DistrictId"
                            valueLabelId="DistrictName"
                            apiUrl={`GetDistrictsByTown/${townId}`}
                            setter={setDistrictId}
                          />
                        </div>

                        <div className="w-full">
                          <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                            Cadde/Sokak
                          </p>
                          <Select
                            name="StreetId"
                            valueId="StreetId"
                            valueLabelId="StreetName"
                            apiUrl={`GetStreetsByDistrict/${districtId}`}
                            setter={setStreetId}
                          />
                        </div>

                        <Field
                          required={true}
                          bordered
                          name="AddressNumber"
                          label="Adres Numarası"
                          placeholder="Adres Numarası"
                          color="secondary"
                          as={Input}
                          /*onChange={(e) => {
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
                          }}*/
                        />

                        <Field
                          required={true}
                          name="AddressPart"
                          label="Adres Açıklaması"
                          placeholder="Adres Açıklaması"
                          color="secondary"
                          as={Input}
                          bordered
                        />

                        {hasError && (
                          <small className="text-red-800 font-semibold block p-2 tracking-tighter">
                            Lütfen adres kısmına mahalle, sokak ya da cadde
                            yazmayınız.
                          </small>
                        )}

                        <Field
                          name="Phone1"
                          required={true}
                          bordered
                          as={Input}
                          label="Telefon Numarası"
                          placeholder="Telefon Numarası"
                          color="secondary"
                        />

                        <Field
                          bordered
                          as={Input}
                          name="Phone2"
                          label="2. Telefon Numarası"
                          placeholder="2. Telefon Numarası"
                          color="secondary"
                        />

                        <Field
                          required={true}
                          bordered
                          as={Input}
                          name="WebAdress"
                          label="Web Adresi"
                          placeholder="Web Adresi"
                          color="secondary"
                        />

                        <Field
                          bordered
                          as={Input}
                          label="FAX"
                          placeholder="FAX"
                          color="secondary"
                          name="Fax"
                        />

                        <Field
                          required={true}
                          bordered
                          as={Input}
                          label="Mail Adresi"
                          placeholder="Mail Adresi"
                          color="secondary"
                          name="InfoMail"
                        />

                        <Field
                          bordered
                          label="Not"
                          as={Input}
                          placeholder="Not"
                          color="secondary"
                          name="AddressNote"
                        />
                      </div>

                      <div className="!border-[1px] !border-solid !border-[#7408a6] relative p-3 rounded-3xl flex flex-col gap-2">
                        <p className="absolute -top-3 left-3 text-sm text-[#7828c8] px-4 bg-white dark:bg-[#16181A]">
                          DNSN İletişim Bilgileri
                        </p>

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1 ml-2">
                            Satış Temsilcisi
                          </p>
                          <Field
                            name="SalesRepresentative"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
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

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1 ml-2">
                            Müşteri Temsilcisi
                          </p>

                          <Field
                            name="CustomerRepresentative"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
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

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1 ml-2">
                            Yazılım Temsilcisi
                          </p>

                          <Field
                            name="SoftwareRepresentative"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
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

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1 ml-2">
                            Operasyon Temsilcisi
                          </p>

                          <Field
                            name="OperationRepresentative"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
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

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1 ml-2">
                            Muhasebe/Finans Temsilcisi
                          </p>

                          <Field
                            name="FinanceRepresentative"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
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
                    </div>
                    <p className="text-[#7828c8] text-sm !-mb-2">
                      Müşteri Logosu
                    </p>
                    <ImagePicker />

                    <Button
                      color="secondary"
                      className="mt-3"
                      type="submit"
                      disabled={isSubmitting}
                      flat
                    >
                      MÜŞTERİ EKLE
                    </Button>
                  </Form>
                )}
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
                  {customer.StatusId === 1 && (
                    <div className="text-center">
                      <Badge color="primary" variant="flat">
                        Potansiyel
                      </Badge>
                    </div>
                  )}
                  {customer.StatusId === 2 && (
                    <div className="text-center">
                      <Badge color="success" variant="flat">
                        Aday
                      </Badge>
                    </div>
                  )}
                  {customer.StatusId === 3 && (
                    <div className="text-center">
                      <Badge color="secondary" variant="flat">
                        Müşteri
                      </Badge>
                    </div>
                  )}
                </Table.Cell>
                <Table.Cell>
                  {customer.Active === 1 && (
                    <div className="text-center">
                      <Badge color="secondary" variant="flat">
                        Çalışıyor
                      </Badge>
                    </div>
                  )}
                  {customer.Active === 2 && (
                    <div className="text-center">
                      <Badge color="error" variant="flat">
                        Çalışmıyor
                      </Badge>
                    </div>
                  )}
                  {customer.Active === 3 && (
                    <div className="text-center">
                      <Badge color="warning" variant="flat">
                        Pasif
                      </Badge>
                    </div>
                  )}
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          onClick={() => {
                            setVisible(true)
                            console.log(customer)
                            setModalType('edit')
                            setSingleCustomer(customer)
                          }}
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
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
