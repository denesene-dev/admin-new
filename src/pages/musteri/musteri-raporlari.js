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
    const { data } = await axios.get(`http://localhost:3333/customer`, {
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
        MÜŞTERİ RAPORLARI
      </Container>
    </>
  )
}

export default CustomerManagement
