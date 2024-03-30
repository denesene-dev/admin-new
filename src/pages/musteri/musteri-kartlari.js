import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Badge,
  Input,
  Textarea
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { apiUrl, findAuthToken, title } from '@/utils'
import {
  TbBrandFacebook,
  TbBrandInstagram,
  TbBrandLinkedin,
  TbBrandX,
  TbBrandYoutube,
  TbShoppingBag,
  TbUserPlus,
  TbWorld
} from 'react-icons/tb'
import { FiEdit2 } from 'react-icons/fi'
import { useEffect, useState, useLayoutEffect, useCallback } from 'react'
import axios from 'axios'
import Image from 'next/image'
import { Formik, Form, Field, useField } from 'formik'
import ImagePicker from '@/components/custom/ImagePicker'
import { Tabs, Tab } from '@mui/material'
import { TabPanel } from '@/components/modals/boxdef'
import { useImageStore } from '@/store'
import { toast } from 'react-toastify'
import InputMask from 'react-input-mask'
import { BsShop } from 'react-icons/bs'

const initialValues = {
  CustomerCode: '',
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
  ActivationId: null,
  AddressPart: null,
  AddressNote: null,
  AddressNumber: null,
  WebAdress: '',
  SalesRepresentative: '',
  CustomerRepresentative: '',
  SoftwareRepresentative: '',
  OperationRepresentative: '',
  SalesRepresentative: '',
  FinanceRepresentative: ''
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

  const [countries, setCountries] = useState([])
  const [visible, setVisible] = useState(false)
  const [visible2, setVisible2] = useState(false)
  const [customers, setCustomers] = useState([])
  const [brands, setBrands] = useState([])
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
  const [hasError, setHasError] = useState(false)
  const [value, setValue] = useState(0)
  const [editCustomerId, setEditCustomerId] = useState(0)
  const [modalType, setModalType] = useState('add')
  const [insideModalType, setInsideModalType] = useState('')

  const { base64url, reset, setPreviewMode } = useImageStore()

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const closeHandler = () => {
    setVisible(false)
    reset()
    setValue(0)
  }

  const closeHandler2 = () => {
    setVisible2(false)
    reset()
  }

  const getCustomerBrands = async () => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/customer/${singleCustomer.CustomerId}/brands`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setBrands(data)
  }
  const fetchCountryData = async () => {
    try {
      const { data } = await axios.get('https://dene-sene.net/api/Countries', {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setCountries(data)
    } catch (e) {
      toast.error('Bir Sorun Oluştu.')
      console.error(e)
    }
  }

  useEffect(() => {
    fetchCountryData()
  }, [])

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

  const getCustomers = async () => {
    const { data } = await axios.get('https://m.dnsn.com.tr/customer')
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
      </Head>{' '}
      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible2}
        onClose={closeHandler2}
        width="1600px"
      >
        <Modal.Header></Modal.Header>
        <Modal.Body>
          {insideModalType === 'addBrand' && (
            <div>
              <p className="text-[#7408a6] font-semibold text-center text-xl">
                Yeni Marka Ekle
              </p>
              <Formik
                initialValues={{
                  Name: 'Unilever',
                  BrandDetail:
                    'At Unilever we meet everyday needs for nutrition, hygiene and personal care with brands that help people feel good, look good and get more out of life.',
                  EstablishmentDate: '1929-09-02',
                  ProductGroups: 'Yaşam',
                  CountryId: 75,
                  WebAddress: 'https://www.unilever.com/',
                  Phone: '(216) 633-9000',
                  FacebookUrl: 'https://www.facebook.com/unilever',
                  InstagramUrl: 'https://www.instagram.com/unilever',
                  XUrl: 'https://twitter.com/unilever',
                  YoutubeUrl: 'https://www.youtube.com/user/unilever',
                  LinkedInUrl: 'https://www.linkedin.com/company/unilever',
                  ContactId: 6,
                  SalesRepresentative: 29,
                  CustomerRepresentative: 22,
                  StatusId: 1
                }}
              >
                <Form>
                  <div className="flex flex-col gap-3">
                    <Field
                      name="Name"
                      required={true}
                      bordered
                      label="Müşteri Adı"
                      placeholder="Müşteri Adı"
                      color="secondary"
                      as={Input}
                    />

                    <div className="relative border-[1px] border-solid border-[#7828c8] rounded-3xl p-4 mt-2">
                      <p className="absolute -top-3 text-sm left-3 text-[#7828c8] px-4 bg-white dark:bg-[#16181A]">
                        Marka Sosyal Medya Bağlantıları
                      </p>
                      <div className=" grid grid-cols-3 gap-4">
                        <Field
                          name="WebAddress"
                          required={true}
                          bordered
                          label="Marka Web Sitesi"
                          placeholder="Marka Web Sitesi"
                          color="secondary"
                          as={Input}
                          labelLeft={<TbWorld size={24} />}
                        />
                        <Field
                          name="FacebookUrl"
                          required={true}
                          bordered
                          label="Facebook URL"
                          placeholder="Facebook URL"
                          color="secondary"
                          as={Input}
                          labelLeft={<TbBrandFacebook size={24} />}
                        />
                        <Field
                          name="InstagramUrl"
                          required={true}
                          bordered
                          label="Instagram URL"
                          placeholder="Instagram URL"
                          color="secondary"
                          as={Input}
                          labelLeft={<TbBrandInstagram size={24} />}
                        />
                        <Field
                          name="YoutubeUrl"
                          required={true}
                          bordered
                          label="YouTube URL"
                          placeholder="YouTube URL"
                          color="secondary"
                          as={Input}
                          labelLeft={<TbBrandYoutube size={24} />}
                        />

                        <Field
                          name="XUrl"
                          required={true}
                          bordered
                          label="X URL"
                          placeholder="X URL"
                          color="secondary"
                          as={Input}
                          labelLeft={<TbBrandX size={24} />}
                        />
                        <Field
                          name="LinkedInUrl"
                          required={true}
                          bordered
                          label="LinkedIn URL"
                          placeholder="LinkedIn URL"
                          color="secondary"
                          as={Input}
                          labelLeft={<TbBrandLinkedin size={24} />}
                        />
                      </div>
                    </div>

                    <Field
                      name="BrandDetail"
                      required={true}
                      bordered
                      label="Marka Hakkında"
                      placeholder="Marka Hakkında"
                      color="secondary"
                      as={Textarea}
                    />

                    <Field
                      name="EstablishmentDate"
                      required={true}
                      bordered
                      label="Kuruluş Tarihi"
                      placeholder="Kuruluş Tarihi"
                      color="secondary"
                      as={Input}
                      type="date"
                    />
                  </div>

                  <div className="w-full">
                    <p className="text-[#7828c8] text-sm mb-1">Menşei Ülke</p>
                    <Field
                      name="CountryId"
                      as="select"
                      required={true}
                      className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
                    >
                      <option value={0} selected hidden>
                        Seçiniz
                      </option>
                      <option value={0} selected hidden>
                        Seçiniz
                      </option>
                      {countries.map((country) => (
                        <option
                          key={country.CountryID}
                          value={country.CountryID}
                        >
                          {country.CountryName}
                        </option>
                      ))}
                    </Field>
                  </div>

                  <div>
                    <p className="text-[#7828c8] h-[24.5px] text-sm">
                      Müşteri Hattı
                    </p>
                    <Field
                      name="Phone"
                      as={InputMask}
                      mask="(999) 999-9999"
                      className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                    />
                  </div>

                  <div>
                    <p className="text-[#7408a6]">Marka Logosu</p>
                    <ImagePicker />
                  </div>
                </Form>
              </Formik>
            </div>
          )}
          {insideModalType === 'product' && (
            <div>
              <p>ÜRÜN İÇİN EKLEME MODALI</p>
            </div>
          )}
        </Modal.Body>
      </Modal>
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
          width="1600px"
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
                <Tab label="Kurumsal Bilgiler" />
                <Tab
                  label="Marka Bilgileri"
                  disabled={editCustomerId === null}
                  onClick={() => getCustomerBrands()}
                />
                <Tab
                  label="Ürün Bilgileri"
                  disabled={editCustomerId === null}
                />
                <Tab
                  label="Çalışan Bilgileri"
                  disabled={editCustomerId === null}
                />
                <Tab
                  label="Lokasyon Bilgileri"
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
                    const config = {
                      add: {
                        method: 'post',
                        url: 'https://m.dnsn.com.tr/customer'
                      },
                      edit: {
                        method: 'put',
                        url: `https://m.dnsn.com.tr/customer/${editCustomerId}`
                      }
                    }
                    const requestConfig = config[modalType]

                    const { data } = await axios[requestConfig.method](
                      requestConfig.url,
                      {
                        ...values,
                        Active: Number(values.Active),
                        StatusId: Number(values.StatusId),
                        Base64Logo: base64url
                      }
                    )

                    getCustomers()
                    setVisible(false)
                    toast.success(data.message)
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
                        placeholder="Müşteri Kısa Adı"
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

                        <div>
                          <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                            1. Telefon Numarası
                          </p>
                          <Field
                            name="Phone1"
                            as={InputMask}
                            mask="(999) 999-9999"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                          />
                        </div>

                        <div>
                          <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                            2. Telefon Numarası
                          </p>
                          <Field
                            name="Phone2"
                            as={InputMask}
                            mask="(999) 999-9999"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                          />
                        </div>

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
                      {modalType === 'add' ? (
                        <p>MÜŞTERİ EKLE</p>
                      ) : (
                        <p>MÜŞTERİ DÜZENLE</p>
                      )}
                    </Button>
                  </Form>
                )}
              </Formik>
            </TabPanel>

            <TabPanel value={value} index={1}>
              <div className="flex items-center justify-between">
                <div className="text-[#7408a6]">
                  <b>{singleCustomer.CustomerCode}</b> /{' '}
                  {singleCustomer.CustomerName} /{' '}
                  {singleCustomer.CustomerShortName}
                </div>
                <Button
                  icon={<BsShop size={20} fill="currentColor" />}
                  color="secondary"
                  flat
                  onClick={() => {
                    setVisible2(true)
                    setInsideModalType('addBrand')
                  }}
                >
                  Marka Ekle
                </Button>
              </div>

              <Table
                lined
                headerLined
                shadow={false}
                aria-label="Example table with static content"
                css={{
                  height: 'auto',
                  minWidth: '100%'
                }}
              >
                <Table.Header>
                  <Table.Column align="center">DNSN Kodu</Table.Column>
                  <Table.Column align="center">Marka Yetkilisi</Table.Column>
                  <Table.Column align="center">Marka Adı</Table.Column>
                  <Table.Column align="center">Müşteri Temsilcisi</Table.Column>
                  <Table.Column align="center">Satış Temsilcisi</Table.Column>
                  <Table.Column align="center">Müşteri Durumu</Table.Column>
                  <Table.Column align="center">Stok Durumu</Table.Column>
                  <Table.Column align="center">Aksiyonlar</Table.Column>
                </Table.Header>
                <Table.Body>
                  {brands.map((brand) => (
                    <Table.Row key={brand.Id}>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.BrandCode}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.ContactId}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">{brand.Name}</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.CustomerRepresentative}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.SalesRepresentative}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.BrandStatus}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">{brand.Stock}</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          <div
                            className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip content="Ürünler" color="secondary">
                              <TbShoppingBag
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-purple-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>

                            <Tooltip content="Düzenle" color="primary">
                              <FiEdit2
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
            </TabPanel>

            <TabPanel value={value} index={2}>
              <div className="flex items-center justify-between">
                <div className="text-[#7408a6]">
                  <b>{singleCustomer.CustomerCode}</b> /{' '}
                  {singleCustomer.CustomerName} /{' '}
                  {singleCustomer.CustomerShortName}
                </div>
                <Button
                  icon={<TbShoppingBag size={20} />}
                  color="secondary"
                  flat
                  onClick={() => {
                    setVisible2(true)
                    setInsideModalType('product')
                  }}
                >
                  Ürün Ekle
                </Button>
              </div>
              <Table
                lined
                headerLined
                shadow={false}
                aria-label="Example table with static content"
                css={{
                  height: 'auto',
                  minWidth: '100%'
                }}
              >
                <Table.Header>
                  <Table.Column align="center">DNSN Kodu</Table.Column>
                  <Table.Column align="center">
                    <div className="mx-1">Müşteri Kısa Adı</div>
                  </Table.Column>
                  <Table.Column align="center">
                    <div className="mx-1">Marka Adı</div>
                  </Table.Column>
                  <Table.Column align="center">
                    <div className="mx-1">Ürün Çeşidi</div>
                  </Table.Column>
                  <Table.Column align="center">
                    <div className="mx-1">Ürün Adı</div>
                  </Table.Column>
                  <Table.Column align="center">
                    <div className="mx-1">Ürün Satış Adı</div>
                  </Table.Column>
                  <Table.Column align="center">
                    <div className="mx-1">İlk Giriş Adedi</div>
                  </Table.Column>
                  <Table.Column align="center">
                    Toplam Ek Giriş Adedi
                  </Table.Column>
                  <Table.Column align="center">
                    Toplam Stok Giriş Adedi
                  </Table.Column>
                  <Table.Column align="center">Ek Hizmet Adedi</Table.Column>
                  <Table.Column align="center">
                    Ek Hizmetten İade Adedi
                  </Table.Column>
                  <Table.Column align="center">
                    Toplam Dağıtım Adedi
                  </Table.Column>
                  <Table.Column align="center">
                    Toplam Dağıtımdan İade Adedi
                  </Table.Column>
                  <Table.Column align="center">
                    Toplam Hasarlı Adedi
                  </Table.Column>
                  <Table.Column align="center">
                    Toplam Müşteriye İade Adedi
                  </Table.Column>
                  <Table.Column align="center">Toplam Stok Adedi</Table.Column>
                  <Table.Column align="center">Aksiyonlar</Table.Column>
                </Table.Header>
                <Table.Body>
                  {customers.map((customer) => (
                    <Table.Row key={customer.CustomerId}>
                      <Table.Cell>
                        <div className="text-center">
                          {customer.CustomerCode ? (
                            <p className="text-sm font-semibold text-[#7408a6]">
                              {customer.CustomerCode}
                            </p>
                          ) : (
                            <p className="text-xs font-semibold text-[#ff4800]">
                              Müşteri Tanımlanmadı.
                            </p>
                          )}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">-</div>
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
                          </div>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </TabPanel>

            <TabPanel value={value} index={3}></TabPanel>

            <TabPanel value={value} index={4}></TabPanel>

            <TabPanel value={value} index={5}></TabPanel>

            <TabPanel value={value} index={6}></TabPanel>

            <TabPanel value={value} index={7}></TabPanel>

            <TabPanel value={value} index={8}></TabPanel>
          </Modal.Body>
        </Modal>
        <Table
          striped
          sticked
          aria-label="Example static striped collection table"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column align="center">Logo</Table.Column>
            <Table.Column align="center">DNSN Kodu</Table.Column>
            <Table.Column align="center">Müşteri Kısa Adı</Table.Column>
            <Table.Column align="center">Müşteri Adı</Table.Column>
            <Table.Column align="center">Fatura Adı</Table.Column>
            <Table.Column align="center">Sektör</Table.Column>
            <Table.Column align="center">Lokasyon</Table.Column>
            <Table.Column align="center">Cari Bakiye</Table.Column>
            <Table.Column align="center">Müşteri Temsilcisi</Table.Column>
            <Table.Column align="center">Satış Temsilcisi</Table.Column>
            <Table.Column align="center">Telefon</Table.Column>
            <Table.Column align="center">Durum</Table.Column>
            <Table.Column align="center">Çalışma Durumu</Table.Column>
            <Table.Column align="center">Stok Durumu</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {customers.map((customer) => (
              <Table.Row key={customer.CustomerId}>
                <Table.Cell>
                  <div className="flex items-center justify-center w-full">
                    <Image
                      src={customer.Base64Logo ?? '/logo.png'}
                      width={50}
                      height={50}
                      alt="brand_logo"
                    />
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {customer.CustomerCode ? (
                      <p className="text-sm font-semibold text-[#7408a6]">
                        {customer.CustomerCode}
                      </p>
                    ) : (
                      <p className="text-xs font-semibold text-[#ff4800]">
                        Müşteri Tanımlanmadı.
                      </p>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">
                    {customer.CustomerShortName}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">
                    {customer.CustomerName}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-sm text-center">{customer.Phone1}</div>
                </Table.Cell>
                <Table.Cell>
                  {customer.StatusId === 1 && (
                    <div className="text-sm text-center">
                      <Badge color="primary" variant="flat">
                        Potansiyel
                      </Badge>
                    </div>
                  )}
                  {customer.StatusId === 2 && (
                    <div className="text-sm text-center">
                      <Badge color="success" variant="flat">
                        Aday
                      </Badge>
                    </div>
                  )}
                  {customer.StatusId === 3 && (
                    <div className="text-sm text-center">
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
                  <div className="text-sm text-center">-</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          onClick={() => {
                            if (customer.Base64Logo) {
                              setPreviewMode(customer.Base64Logo)
                            }
                            setCityId(customer.CityId)
                            setTownId(customer.TownId)
                            setDistrictId(customer.DistrictId)
                            setStreetId(customer.StreetId)
                            setVisible(true)
                            setModalType('edit')
                            setSingleCustomer(customer)
                            setEditCustomerId(customer.CustomerId)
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
