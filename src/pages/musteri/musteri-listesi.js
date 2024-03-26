import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Text,
  Badge,
  Loading
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { FaUserCog, FaUserPlus } from 'react-icons/fa'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import { BsShop } from 'react-icons/bs'
import { TbUserPlus, TbMapPin } from 'react-icons/tb'
import axios from 'axios'
import { toast } from 'react-toastify'
import {
  Tabs,
  Tab,
  TextField,
  Autocomplete,
  Switch,
  FormControlLabel,
  Alert
} from '@mui/material'
import { TabPanel } from '@/components/modals/boxdef'
import { useState, useEffect } from 'react'
import LokasyonBilgileri from '@/components/layout/lokasyon-bilgiler'
import CalisanBilgileri from '@/components/layout/calisan-bilgileri'
import CustomerProducts from '@/components/layout/customer-products'
import StockCards from '@/components/layout/stock-cards'

export default function CustomerList({ data, cities }) {
  const t = 'Müşteri Listesi'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [deletableCustomerID, setDeletableCustomerID] = useState('')
  const [delVisible, setDelVisible] = useState(false)

  const [towns, setTowns] = useState([])
  const [visible, setVisible] = useState(false)
  const [value, setValue] = useState(0)
  const [city, setCity] = useState(null)
  const [town, setTown] = useState(null)
  const [customerName, setCustomerName] = useState('')
  const [customerCode, setCustomerCode] = useState('')
  const [accountCode, setAccountCode] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [phone1, setPhone1] = useState('')
  const [phone2, setPhone2] = useState('')
  const [fax, setFax] = useState('')
  const [webAdress, setWebAdress] = useState('')
  const [invoiceTitle, setInvoiceTitle] = useState('')
  const [taxOffice, setTaxOffice] = useState('')
  const [taxNumber, setTaxNumber] = useState('')
  const [infoMail, setInfoMail] = useState('')
  const [note, setNote] = useState('')
  const [active, setActive] = useState(false)
  const [type, setType] = useState('add')
  const [tableData, setTableData] = useState(data)
  const [customerId, setCustomerId] = useState(null)

  const UI_SETTINGS = {
    add: {
      modalTitle: 'Yeni Müşteri Ekle',
      modalIcon: FaUserPlus
    },
    edit: {
      modalTitle: 'Müşteriyi Düzenle',
      modalIcon: FaUserCog
    }
  }

  const ui = UI_SETTINGS[type]

  const closeDelHandler = () => {
    setDelVisible(false)
  }

  const handleAddCustomer = () => {
    // show modal
    setType('add')
    setCustomerId(null)
    setVisible(true)
  }

  useEffect(() => {
    if (city === null) {
      setTowns([])
    } else {
      axios.get(apiUrl(`getTownsByCity/${city}`)).then((res) => {
        const __towns = res.data?.reduce((acc, val) => {
          acc.push({ label: val?.TownName, value: val?.TownId })
          return acc
        }, [])

        setTowns(__towns)
      })
    }
  }, [city])

  const clearStates = () => {
    setValue(0)
    setActive(false)
    setNote('')
    setInfoMail('')
    setTaxNumber('')
    setTaxOffice('')
    setInvoiceTitle('')
    setWebAdress('')
    setFax('')
    setPhone1('')
    setPhone2('')
    setCustomerAddress('')
    setAccountCode('')
    setCustomerCode('')
    setCustomerName('')
    setCity(null)
    setTown(null)
    setCustomerId(null)
  }

  const closeHandler = () => {
    clearStates()
    setVisible(false)
  }

  const handleSubmit = async (evt) => {
    evt.preventDefault()

    const payload = {
      CustomerName: customerName,
      CustomerCode: customerCode,
      AccountCode: accountCode,
      CustomerAddress: customerAddress,
      CityId: city,
      TownId: town,
      Phone1: phone1,
      Phone2: phone2,
      Fax: fax,
      WebAdress: webAdress,
      InvoiceTitle: invoiceTitle,
      TaxOffice: taxOffice,
      TaxNumber: taxNumber,
      InfoMail: infoMail,
      Note: note,
      Active: active,
      CustomerId: customerId
    }

    const REQUIRED_FIELDS = [
      'CustomerName',
      'CustomerCode',
      'AccountCode',
      'CustomerAddress',
      'CityId',
      'TownId',
      'Phone1'
    ]

    const check = Object.entries(payload).filter(([k]) =>
      REQUIRED_FIELDS.includes(k)
    )

    const notAllowed = check.some(([k, v]) => {
      if (typeof v === 'string' && v.trim().length === 0) {
        return k
      }
      if (typeof v === 'number' && v === null) {
        return k
      }
    })

    if (notAllowed || !active) {
      toast.error('Lütfen tüm alanları eksiksiz doldurun!')
      return
    }

    const TYPES = {
      add: {
        method: 'post',
        url: 'Customer'
      },
      edit: {
        method: 'put',
        url: `Customer/${customerId}`
      }
    }

    const t = TYPES[type]

    try {
      const { data: formResult } = await axios[t.method](
        apiUrl(t.url),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )

      if (type === 'add') {
        setTableData((prevData) => [...prevData, formResult])
        setCustomerId(formResult?.CustomerId)
        setType('edit')
        toast.success('Yeni Müşteri Başarıyla Eklendi!')
      }

      if (type === 'edit') {
        setTableData((prevData) => {
          const removeOld = prevData.filter((i) => i.CustomerId !== customerId)
          return [...removeOld, payload]
        })
        toast.success('Müşteri bilgileri başarıyla değiştirildi!')
      }
    } catch (e) {
      console.error(e)
      toast.error('Müşteri eklenemedi!')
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
              await axios.delete(apiUrl(`Customer/${deletableCustomerID}`), {
                headers: { Authorization: 'Bearer ' + token }
              })

              toast.success('Müşteri başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>
      <Modal
        width="80%"
        closeButton
        open={visible}
        onClose={closeHandler}
        preventClose
      >
        <Modal.Header>
          <Text
            b
            size={18}
            className="inline-flex items-center justify-center gap-4"
          >
            {<ui.modalIcon size={15} className="-mt-0.5" />}
            {ui.modalTitle}
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Tabs
            textColor="secondary"
            indicatorColor="secondary"
            value={value}
            onChange={(_, v) => setValue(v)}
            centered
          >
            <Tab label="Genel Bilgiler" />
            <Tab label="Lokasyon Bilgileri" disabled={customerId === null} />
            <Tab label="Çalışan Bilgileri" disabled={customerId === null} />
            <Tab label="Marka/Ürün Bilgileri" disabled={customerId === null} />
            <Tab label="Stok Kartları" disabled={customerId === null} />
          </Tabs>
          <TabPanel value={value} index={0}>
            <form onSubmit={handleSubmit}>
              <h1 className="font-bold text-zinc-950 dark:text-gray-300 tracking-tight text-2xl mb-4">
                Genel Bilgileri Ayarla
              </h1>
              <Alert variant="outlined" severity="info">
                Doldurulması zorunlu olan alanlar (*) işareti ile
                gösterilmiştir!
              </Alert>
              <div className="grid grid-cols-3 gap-5 mt-4">
                <TextField
                  label="Müşteri Adı (*)"
                  color="secondary"
                  variant="outlined"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                <TextField
                  label="Müşteri Kodu (*)"
                  color="secondary"
                  variant="outlined"
                  value={customerCode}
                  onChange={(e) => setCustomerCode(e.target.value)}
                />
                <TextField
                  label="Muhasebe Kodu (*)"
                  color="secondary"
                  variant="outlined"
                  value={accountCode}
                  onChange={(e) => setAccountCode(e.target.value)}
                />
                <TextField
                  label="Adres (*)"
                  color="secondary"
                  variant="outlined"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                />
                <Autocomplete
                  disablePortal
                  options={cities}
                  onChange={(event) => {
                    setTowns([])
                    setTown(null)

                    const selectedCity = event.target.innerText || ''
                    const findByCityId =
                      cities.find((c) => c.label === selectedCity)?.value ??
                      null

                    setCity(findByCityId)
                  }}
                  renderInput={(params) => (
                    <TextField {...params} color="secondary" label="İl (*)" />
                  )}
                  value={cities.find((t) => t.value === city)?.label ?? ''}
                />
                <Autocomplete
                  disablePortal
                  options={towns}
                  disabled={!towns.length}
                  onChange={(event) => {
                    const selectedTown = event.target.innerText || ''
                    const findByTownId =
                      towns.find((t) => t.label === selectedTown)?.value ?? null

                    setTown(findByTownId)
                  }}
                  renderInput={(params) => (
                    <TextField {...params} color="secondary" label="İlçe (*)" />
                  )}
                  value={towns.find((t) => t.value === town)?.label ?? ''}
                />
                <TextField
                  label="Telefon 1 (*)"
                  color="secondary"
                  variant="outlined"
                  value={phone1}
                  onChange={(e) => setPhone1(e.target.value)}
                />
                <TextField
                  label="Telefon 2"
                  color="secondary"
                  variant="outlined"
                  value={phone2}
                  onChange={(e) => setPhone2(e.target.value)}
                />
                <TextField
                  label="Fax"
                  color="secondary"
                  variant="outlined"
                  value={fax}
                  onChange={(e) => setFax(e.target.value)}
                />
                <TextField
                  label="Web Adresi"
                  color="secondary"
                  variant="outlined"
                  value={webAdress}
                  onChange={(e) => setWebAdress(e.target.value)}
                />
                <TextField
                  label="İletişim Maili"
                  color="secondary"
                  variant="outlined"
                  value={infoMail}
                  onChange={(e) => setInfoMail(e.target.value)}
                />
                <TextField
                  label="Not"
                  color="secondary"
                  variant="outlined"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <FormControlLabel
                  control={
                    <Switch
                      onChange={(e) => setActive(e.target.checked)}
                      color="secondary"
                      defaultChecked={active === true}
                    />
                  }
                  label="Aktif Müşteri (*)"
                />
              </div>
              <Button
                type="submit"
                className="mt-4 w-full block"
                color="secondary"
              >
                KAYDET
              </Button>
            </form>
          </TabPanel>
          <TabPanel value={value} index={1}>
            <LokasyonBilgileri customerId={customerId} cities={cities} />
          </TabPanel>
          <TabPanel value={value} index={2}>
            <CalisanBilgileri customerId={customerId} />
          </TabPanel>
          <TabPanel value={value} index={3}>
            <CustomerProducts customerId={customerId} />
          </TabPanel>
          <TabPanel value={value} index={4}>
            <StockCards customerId={customerId} />
          </TabPanel>
        </Modal.Body>
      </Modal>
      <Container
        title={t}
        endContent={
          <>
            <Button
              icon={<FaUserPlus size={20} fill="currentColor" />}
              color="secondary"
              flat
              onClick={handleAddCustomer}
            >
              Müşteri Ekle
            </Button>
          </>
        }
      >
        {tableData.length > 0 ? (
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column>Müşteri Adı</Table.Column>
              <Table.Column align="center">Müşteri Kodu</Table.Column>
              <Table.Column align="center">Telefon</Table.Column>
              <Table.Column align="center">Müşteri Durumu</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {tableData.map((customer) => (
                <Table.Row key={customer?.CustomerId}>
                  <Table.Cell>
                    <div>{customer?.CustomerName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{customer?.CustomerCode}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{customer?.Phone1}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {customer?.Active === true ? (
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
                      <div
                        className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip content="Sil" color="error">
                          <BsShop
                            className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setDelVisible(true)
                              setDeletableCustomerID(customer.CustomerId)
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <TbUserPlus
                            className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setDelVisible(true)
                              setDeletableCustomerID(customer.CustomerId)
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <TbMapPin
                            className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setDelVisible(true)
                              setDeletableCustomerID(customer.CustomerId)
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Düzenle" color="primary">
                          <FiEdit2
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setActive(customer?.Active)
                              setNote(customer?.Note)
                              setInfoMail(customer?.InfoMail)
                              setTaxNumber(customer?.TaxNumber)
                              setTaxOffice(customer?.TaxOffice)
                              setInvoiceTitle(customer?.InvoiceTitle)
                              setWebAdress(customer?.WebAdress)
                              setFax(customer?.Fax)
                              setPhone1(customer?.Phone1)
                              setPhone2(customer?.Phone2)
                              setCustomerAddress(customer?.CustomerAddress)
                              setAccountCode(customer?.AccountCode)
                              setCustomerCode(customer?.CustomerCode)
                              setCustomerName(customer?.CustomerName)
                              setCity(customer?.CityId)
                              setTown(customer?.TownId)
                              setCustomerId(customer?.CustomerId)

                              setType('edit')
                              setVisible(true)
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <MdOutlineDelete
                            className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setDelVisible(true)
                              setDeletableCustomerID(customer.CustomerId)
                            }}
                          />
                        </Tooltip>
                      </div>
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
              rowsPerPage={8}
            />
          </Table>
        ) : (
          <Loading color="secondary">Yükleniyor.</Loading>
        )}
      </Container>
    </>
  )
}

export async function getServerSideProps(ctx) {
  checkCookie(ctx)

  const customerData = (await getServerSideData('Customer')).props.data
  const { data: cities } = await axios.get(apiUrl('City'))

  const allCities = cities.reduce((acc, val) => {
    acc.push({ label: val?.CityName, value: val?.CityId })
    return acc
  }, [])

  return {
    props: {
      data: customerData,
      cities: allCities
    }
  }
}
