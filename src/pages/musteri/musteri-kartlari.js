import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Badge,
  Input,
  Textarea,
  Text,
  Switch,
  Loading,
  Card
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import StockCards from '@/components/layout/stock-cards'
import {
  apiUrl,
  blobToFile,
  findAuthToken,
  getCroppedImg,
  getCroppedImgBlob,
  title,
  UNEXPECTED_ERR
} from '@/utils'
import {
  TbBrandFacebook,
  TbBrandInstagram,
  TbBrandLinkedin,
  TbBrandX,
  TbBrandYoutube,
  TbShoppingBag,
  TbTrash,
  TbUserPlus,
  TbWorld,
  TbPlus,
  TbExternalLink,
  TbQuestionMark,
  TbStarFilled,
  TbMedal,
  TbEdit
} from 'react-icons/tb'
import { FiEdit2, FiSave } from 'react-icons/fi'
import { useEffect, useState, useCallback, useRef } from 'react'
import axios from 'axios'
import Image from 'next/image'
import { Formik, Form, Field, useField, ErrorMessage } from 'formik'
import ImagePicker from '@/components/custom/ImagePicker'
import {
  Tabs,
  Tab,
  Slider,
  Alert,
  Chip,
  Select as MuiSelect,
  FormControl,
  InputLabel,
  MenuItem
} from '@mui/material'
import { TabPanel } from '@/components/modals/boxdef'
import { useImageStore } from '@/store'
import { toast } from 'react-toastify'
import InputMask from 'react-input-mask'
import { BsShop } from 'react-icons/bs'
import { PiHandshake } from 'react-icons/pi'
import ProductCategory from '@/components/custom/ProductCategory'
import * as yup from 'yup'
import Link from 'next/link'
import { limitString } from '@/utils'
import CustomerTable from '@/components/customer_table'
import RevisionInfo from '@/components/revision-info'
import Cropper from 'react-easy-crop'
import { MdDeselect } from 'react-icons/md'
import { RxSwitch } from 'react-icons/rx'

const MB = 1024 * 1024
const MAX_AD_IMG_SIZE = 10 * MB
const MAX_AD_VIDEO_SIZE = 12 * MB

const datetimeFormatter = new Intl.DateTimeFormat('tr-TR')

const convertDatetime = (iso) => {
  const date = new Date(iso)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const CustomizedSelectForFormik = ({ children, form, field, label }) => {
  const { name, value } = field
  const { setFieldValue } = form

  return (
    <MuiSelect
      name={name}
      value={value}
      label={label}
      onChange={(e) => {
        setFieldValue(name, e.target.value)
      }}
      color="secondary"
    >
      {children}
    </MuiSelect>
  )
}

const customerValidationSchema = yup.object({
  Phone1: yup
    .string()
    .matches(/^\(5\d{2}\) \d{3}-\d{4}$/, 'Geçersiz telefon numarası')
    .required('Lütfen bir telefon numarası girin')
})

function AdForm({
  brandId,
  callbackFnc,
  type,
  initialValues,
  adId,
  isProduct
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [assets, setAssets] = useState([])
  const [file, setFile] = useState(null)
  const [files, setFiles] = useState([])
  const [response, setResponse] = useState({})
  const [base64Image, setBase64Image] = useState('')
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  //const [croppedImg, setCroppedImg] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [promoteModal, setPromoteModal] = useState(false)
  const [promotions, setPromotions] = useState([])
  const [isPromotionsLoading, setIsPromotionsLoading] = useState(false)
  const [promotionInformalData, setPromotionInformalData] = useState(null)
  const [informalPromoteModalOpen, setInformalPromoteModalOpen] =
    useState(false)
  const [selectedAssetId, setSelectedAssetId] = useState(null)
  const [pendingRowApproval, setPendingRowApproval] = useState(null)
  const [promotionModalOpen, setPromotionModalOpen] = useState(false)
  const [promotionModalType, setPromotionModalType] = useState(null)
  const [promotionModalEditFormState, setPromotionModalEditFormState] =
    useState(null)
  //const [isAssetAccepted, setIsAssetAccepted] = useState(false)
  const fileSelecterRef = useRef(null)

  const getInformalPromoteData = async (promotionId) => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/advertisements/promotion/${promotionId}/check-activation`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      return data
    } catch (e) {
      console.error('Error while getting informal promote modal data:', e)
    }
  }

  const item = initialValues ?? response

  const getAssets = async () => {
    setIsLoading(true)
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/advertisements/${
          isProduct ? 'product' : 'brand'
        }/${item.__id}/assets`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      setAssets(data)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (item) {
      getAssets()
    }
  }, [item])

  const getFileName = (src) => {
    const words = src.split('/')
    return words.at(-1)
  }

  const handleSubmit = async (file, id) => {
    if (!file) {
      alert('Lütfen bir dosya seçin!')
      return
    }

    const formData = new FormData()
    formData.append(adType == 1 ? 'image' : 'video', file)
    formData.append('id', type === 'create' ? id : item.__id)

    try {
      await axios.post(
        `https://m.dnsn.com.tr/advertisements/brand/upload/${
          adType == 1 ? 'image' : 'video'
        }`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      toast.success('Reklam içeriği başarıyla yüklendi!')
      getAssets()
    } catch (error) {
      console.error('Failed file upload:', error)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]

    if (file) {
      if (adType == 1) {
        const reader = new FileReader()
        reader.onloadend = () => {
          const base64 = reader.result
          setBase64Image(base64)
        }
        reader.readAsDataURL(file)
        if (file.size > MAX_AD_IMG_SIZE) {
          setModalOpen(true)
        } else {
          setFiles((prevFiles) => (prevFiles ? prevFiles.concat(file) : [file]))
        }
      } else {
        if (file.size <= MAX_AD_VIDEO_SIZE) {
          setFiles((prevFiles) => (prevFiles ? prevFiles.concat(file) : [file]))
        }
      }
    }
  }

  const onModalClose = () => {
    setModalOpen(false)
    setBase64Image('')
    //setCroppedImg('')
    setZoom(1)
    setFile(null)
    setCrop({ x: 0, y: 0 })

    if (fileSelecterRef.current) {
      fileSelecterRef.current.value = null
    }
  }

  const onCropComplete = async (_, croppedAreaPixels) => {
    try {
      // const croppedImgBase64 = await getCroppedImg(
      //   base64Image,
      //   croppedAreaPixels
      // )
      const croppedImgBlob = await getCroppedImgBlob(
        base64Image,
        croppedAreaPixels
      )
      const hasAccepted = croppedImgBlob.size <= MAX_AD_IMG_SIZE
      if (hasAccepted) {
        const file = blobToFile(croppedImgBlob, 'image')
        setFile(file)
        //setIsAssetAccepted(croppedImgBlob.size <= MAX_AD_IMG_SIZE)
      } else {
        setFile(null)
      }

      // if (croppedImgBase64) {
      //   setCroppedImg(croppedImgBase64)
      // }
    } catch (e) {
      console.log('Crop-err: ', e.message)
    }
  }

  const [adType, setAdType] = useState(
    initialValues ? initialValues.AdType : '1'
  )

  let formInitialValues = initialValues ? structuredClone(initialValues) : {}
  delete formInitialValues.__id

  const validationRule = yup
    .string()
    .required('Bu alanın doldurulması zorunludur')

  const promoterValidationSchema = yup.object({
    level: yup
      .number()
      .oneOf([1, 2, 3], 'Şu paketlerden birini seçebilirsiniz: 1,2,3')
      .required('Zorunlu alan!'),
    start_date: yup.date().required('Zorunlu alan!'),
    end_date: yup.date().required('Zorunlu alan!')
  })

  const validationSchema = yup.object().shape({
    AdTitle: validationRule,
    IsActive: validationRule,
    StartTime: validationRule,
    EndTime: validationRule
  })

  const handleCompleteCrop = () => {
    setFiles((prevFiles) => (prevFiles ? prevFiles.concat(file) : [file]))
    onModalClose()
  }

  const handleAssetDeletion = async (item) => {
    const hasConfirmed = confirm('İçeriği silmek istediğinize emin misiniz?')
    if (hasConfirmed) {
      try {
        await axios.delete(
          `https://m.dnsn.com.tr/advertisements/asset/${item.AssetId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
            }
          }
        )
        await getAssets()
        toast.success('İçerik başarıyla silindi!')
      } catch (e) {
        console.error(e)
        alert('İçerik silinemedi.')
      }
    } else {
      alert('İçerik silinmedi.')
    }
  }

  const closePromoteModal = () => {
    setPromoteModal(false)
    setSelectedAssetId(null)
    setPromotions([])
  }

  const openPromoteMedal = ({ AssetId }) => {
    getPromotions(AssetId)
    setSelectedAssetId(AssetId)
    setPromoteModal(true)
  }

  const getPromotions = async (id) => {
    try {
      setIsPromotionsLoading(true)
      const { data: response } = await axios.get(
        `https://m.dnsn.com.tr/advertisements/promotions/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      console.log(`LOG: ${response.message}`)
      setPromotions(response.data)
      setIsPromotionsLoading(false)
    } catch (e) {
      console.error('Error while fetching advertisement promotions:', e)
      toast.error('Öne Çıkarılmalar Getirilemedi')
    }
  }

  const handlePromoteRowStatusChangeConfirmation = async (row) => {
    try {
      if (!row.is_active) {
        const data = await getInformalPromoteData(row.id)
        if (data.show_confirmation_modal) {
          setInformalPromoteModalOpen(true)
          setPromotionInformalData(data.active_promotion)
          setPendingRowApproval(row)
          return
        }
      }
      handlePromotionStatusChange(row.id, row.is_active)
    } catch (e) {
      console.error(
        'An error occurred while initializing the promotion row edit modal:',
        e
      )
    }
  }

  const handleInformalPromoteModalClose = () => {
    setInformalPromoteModalOpen(false)
    setPromotionInformalData(null)
    setPendingRowApproval(null)
  }

  const onPromotionModalOpen = (type, initialValues) => {
    setPromotionModalOpen(true)
    setPromotionModalType(type)
    if (type === 'edit') {
      setPromotionModalEditFormState(initialValues)
    }
  }

  const handlePromotionModalClose = () => {
    setPromotionModalOpen(false)
    setPromotionModalType(null)
  }

  const handlePromotionStatusChange = async (id, isActive) => {
    try {
      if (isActive) {
        const { data } = await axios.put(
          `https://m.dnsn.com.tr/advertisements/promotion/${id}/stop`,
          undefined,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
            }
          }
        )
        toast.success(data.message)
        return
      }
      const { data } = await axios.post(
        `https://m.dnsn.com.tr/advertisements/promotion/${id}/start`,
        undefined,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      toast.success(data.message)
    } catch (e) {
      console.error(e)
    } finally {
      getPromotions(selectedAssetId)
    }
  }

  const hasActivePromotion = Boolean(
    promotions.find((promotion) => promotion.is_active)
  )

  return (
    <>
      <Modal
        open={promotionModalOpen}
        onClose={handlePromotionModalClose}
        closeButton
      >
        <Modal.Header>
          <Text h5>
            {promotionModalType === 'new'
              ? 'Yeni Öne Çıkarma Ayarla'
              : 'Öne Çıkarmayı Ayarla'}
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Formik
            initialValues={
              promotionModalType === 'new'
                ? { level: 1, start_date: null, end_date: null }
                : promotionModalEditFormState
            }
            validationSchema={promoterValidationSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              setSubmitting(true)

              if (promotionModalType === 'new') {
                try {
                  const { data } = await axios.post(
                    'https://m.dnsn.com.tr/advertisements/promote/:id',
                    values,
                    {
                      headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                          'apiToken-v2'
                        )}`
                      }
                    }
                  )
                  toast.success(data.message)
                  resetForm()
                  handlePromotionModalClose()
                } catch (error) {
                  console.error(error)
                }
              } else {
                const { id, ...payload } = values
                try {
                  const { data } = await axios.put(
                    `https://m.dnsn.com.tr/advertisements/promotion/${id}`,
                    payload,
                    {
                      headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                          'apiToken-v2'
                        )}`
                      }
                    }
                  )
                  toast.success(data.message)
                  getPromotions(selectedAssetId)
                  resetForm()
                  handlePromotionModalClose()
                } catch (error) {
                  console.error(error)
                }
              }
              setSubmitting(false)
            }}
          >
            <Form className="flex flex-col gap-4">
              <div>
                <FormControl color="secondary" fullWidth>
                  <InputLabel>Paket Seçin</InputLabel>
                  <Field
                    name="level"
                    component={CustomizedSelectForFormik}
                    label="Paket Seçin"
                  >
                    <MenuItem value={1}>1</MenuItem>
                    <MenuItem value={2}>2</MenuItem>
                    <MenuItem value={3}>3</MenuItem>
                  </Field>
                </FormControl>
                <small className="block text-red-500 mt-2 px-3">
                  <ErrorMessage name="level" />
                </small>
              </div>
              <div>
                <Field
                  type="date"
                  name="start_date"
                  as={Input}
                  label="Başlangıç Tarihi"
                  fullWidth
                />
                <small className="block text-red-500 mt-2 px-3">
                  <ErrorMessage name="start_date" />
                </small>
              </div>
              <div>
                <Field
                  type="date"
                  name="end_date"
                  as={Input}
                  label="Bitiş Tarihi"
                  fullWidth
                />
                <small className="block text-red-500 mt-2 px-3">
                  <ErrorMessage name="end_date" />
                </small>
              </div>

              <Button type="submit" color="secondary" className="w-full">
                Gönder
              </Button>
            </Form>
          </Formik>
        </Modal.Body>
      </Modal>
      <Modal
        open={informalPromoteModalOpen}
        onClose={handleInformalPromoteModalClose}
        width={800}
      >
        <Modal.Header>
          <Text h5>Öne çıkarmayı aktif etmek üzeresiniz</Text>
        </Modal.Header>
        <Modal.Body className="pt-10">
          {promotionInformalData ? (
            <Card>
              <Card.Header>
                <Text className="mb-0" h6>
                  # {promotionInformalData.id} nolu öne çıkarma
                </Text>
              </Card.Header>
              <Card.Body>
                <Table>
                  <Table.Header>
                    <Table.Column>#</Table.Column>
                    <Table.Column>Paket Numarası</Table.Column>
                    <Table.Column>Başlangıç Zamanı</Table.Column>
                    <Table.Column>Bitiş Zamanı</Table.Column>
                    <Table.Column>Durum</Table.Column>
                    <Table.Column>Düzenlenme Tarihi</Table.Column>
                    <Table.Column>Oluşturulma Tarihi</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    <Table.Row>
                      <Table.Cell>{promotionInformalData.id}</Table.Cell>
                      <Table.Cell>
                        <p className="text-center">
                          {promotionInformalData.promotion_level}
                        </p>
                      </Table.Cell>
                      <Table.Cell>
                        {datetimeFormatter.format(
                          new Date(promotionInformalData.start_date)
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {datetimeFormatter.format(
                          new Date(promotionInformalData.end_date)
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {promotionInformalData.is_active ? (
                          <Badge color="success">Aktif</Badge>
                        ) : (
                          <Badge color="error">Pasif</Badge>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {promotionInformalData.updated_at
                          ? datetimeFormatter.format(
                              new Date(promotionInformalData.updated_at)
                            )
                          : '-'}
                      </Table.Cell>
                      <Table.Cell>
                        {datetimeFormatter.format(
                          new Date(promotionInformalData.created_at)
                        )}
                      </Table.Cell>
                    </Table.Row>
                  </Table.Body>
                </Table>
              </Card.Body>
            </Card>
          ) : null}
          <Text p>
            Geçerli öne çıkarmayı aktif hale getirdiğinizde, daha önce aktif
            ettiğiniz öne çıkarma pasif olacaktır.
          </Text>
        </Modal.Body>
        <Modal.Footer>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button
              color="error"
              size="md"
              onPress={handleInformalPromoteModalClose}
              light
            >
              Vazgeç
            </Button>
            <Button
              color="secondary"
              size="md"
              onPress={async () => {
                console.log(promotionInformalData)
                await handlePromotionStatusChange(
                  pendingRowApproval.id,
                  pendingRowApproval.is_active
                )
                handleInformalPromoteModalClose()
              }}
            >
              Onayla
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
      <Modal
        onClose={closePromoteModal}
        open={promoteModal}
        width={950}
        closeButton
      >
        <Modal.Header>
          <Text h3>İçeriği Öne Çıkarın</Text>
        </Modal.Header>
        <Modal.Body>
          <div className="flex w-full justify-end">
            <Button
              color="secondary"
              className="max-w-fit"
              onClick={() => onPromotionModalOpen('new')}
              disabled={hasActivePromotion}
            >
              Yeni Öne Çıkarma
            </Button>
          </div>
          {hasActivePromotion && (
            <Alert color="warning">
              Yeni bir öne çıkarma oluşturmak için bu reklam içeriği özelinde
              herhangi aktif bir öne çıkarma eylemi bulunmaması gerekmektedir.
            </Alert>
          )}
          {isPromotionsLoading ? (
            <Loading color="secondary">Lütfen bekleyin..</Loading>
          ) : (
            <Table>
              <Table.Header>
                <Table.Column>#</Table.Column>
                <Table.Column>Paket Numarası</Table.Column>
                <Table.Column>Başlangıç Zamanı</Table.Column>
                <Table.Column>Bitiş Zamanı</Table.Column>
                <Table.Column>Durum</Table.Column>
                <Table.Column>Düzenlenme Tarihi</Table.Column>
                <Table.Column>Oluşturulma Tarihi</Table.Column>
                <Table.Column />
              </Table.Header>
              <Table.Body items={promotions}>
                {(item) => (
                  <Table.Row key={item.id}>
                    <Table.Cell>{item.id}</Table.Cell>
                    <Table.Cell>
                      <p className="text-center">{item.promotion_level}</p>
                    </Table.Cell>
                    <Table.Cell>
                      {datetimeFormatter.format(new Date(item.start_date))}
                    </Table.Cell>
                    <Table.Cell>
                      {datetimeFormatter.format(new Date(item.end_date))}
                    </Table.Cell>
                    <Table.Cell>
                      {item.is_active ? (
                        <Badge color="success">Aktif</Badge>
                      ) : (
                        <Badge color="error">Pasif</Badge>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      {item.updated_at
                        ? datetimeFormatter.format(new Date(item.updated_at))
                        : '-'}
                    </Table.Cell>
                    <Table.Cell>
                      {datetimeFormatter.format(new Date(item.created_at))}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">
                        <div
                          className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <TbEdit
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() =>
                              onPromotionModalOpen('edit', {
                                id: item.id,
                                level: item.promotion_level,
                                start_date: convertDatetime(item.start_date),
                                end_date: convertDatetime(item.end_date)
                              })
                            }
                          />
                          <RxSwitch
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() =>
                              handlePromoteRowStatusChangeConfirmation(item)
                            }
                            size={18}
                          />
                        </div>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
              <Table.Pagination
                shadow
                noMargin
                align="center"
                color="secondary"
                rowsPerPage={4}
              />
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button onPress={closePromoteModal} color="error" className="w-full">
            Kapat
          </Button>
        </Modal.Footer>
      </Modal>
      <Modal open={modalOpen} onClose={onModalClose} closeButton>
        <Modal.Header>
          <Text h3>Resmi Kırp</Text>
        </Modal.Header>
        <Modal.Body>
          <div
            className="relative overflow-hidden h-[15rem] rounded-3xl transition-all"
            style={{
              //outline: `6px solid #${isAssetAccepted ? '52b788' : 'ef233c'}`
              outline: `6px solid #${file ? '52b788' : 'ef233c'}`
            }}
          >
            <Cropper
              image={base64Image}
              crop={crop}
              zoom={zoom}
              aspect={1 / 1}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>
          {!file && (
            <Text className="text-red-500" h6>
              Görselin boyutu optimal boyut sınırını aşmaktadır, resmi
              yakınlaştırıp boyutu küçültmeyi tercih edebilirsiniz.
            </Text>
          )}
          <div className="py-4">
            <Text h5>Ölçeklendir</Text>
            <Slider
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              onChange={(_, zoom) => setZoom(zoom)}
              aria-labelledby="Zoom"
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex gap-2">
            <Button color="error" size="sm" onPress={onModalClose} flat>
              Vazgeç
            </Button>
            <Button
              color="secondary"
              size="sm"
              disabled={!file}
              onPress={handleCompleteCrop}
            >
              Tamamla
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
      <div className="grid grid-cols-2 gap-6">
        <Formik
          initialValues={
            initialValues ?? {
              AdTitle: '',
              IsActive: '',
              StartTime: '',
              EndTime: '',
              ShownPages: []
            }
          }
          validationSchema={validationSchema}
          onSubmit={async (values, { setSubmitting }) => {
            setSubmitting(true)
            try {
              let shown_pages = values.ShownPages ?? []
              const startTime = new Date(values.StartTime)
              const endTime = new Date(values.EndTime)
              if (endTime < startTime) {
                console.warn(
                  'Form action blocked because that the end time before from the start time'
                )
                return
              }

              let postData = {
                ...values,
                StartTime: startTime.toISOString(),
                EndTime: endTime.toISOString(),
                IsActive: values.IsActive === '2',
                AdType: Number(adType),
                CampaignId: null,
                ShowInHomePage: shown_pages.includes('home_page'),
                ShowInBrandPage: shown_pages.includes('brand_page'),
                ShowInProductPage: shown_pages.includes('product_page')
              }
              postData[isProduct ? 'ProductId' : 'BrandId'] = brandId

              delete postData.ShownPages

              const { data } = await axios[type === 'create' ? 'post' : 'put'](
                `https://m.dnsn.com.tr/advertisements/${
                  isProduct ? 'product' : 'brand'
                }/${type === 'create' ? 'new' : adId}`,
                postData,
                {
                  headers: {
                    Authorization: `Bearer ${localStorage.getItem(
                      'apiToken-v2'
                    )}`
                  }
                }
              )

              if (files) {
                const promises = Array.from(files).map((file) =>
                  handleSubmit(file, data?.__id)
                )
                await Promise.all(promises)
                setFiles(null)
                // await handleSubmit(data?.__id)
                if (type === 'create') {
                  callbackFnc()
                }
              }

              setResponse(data)
              // callbackFnc()
              toast.success('Değişiklikler kaydedildi!')
            } catch (e) {
              console.error(e)
              toast.error('Bir sorun oluştu..')
            } finally {
              callbackFnc()
            }
            setSubmitting(false)
          }}
        >
          {({ isSubmitting, values }) => (
            <Form>
              <div
                className={`grid ${
                  type === 'create' ? 'grid-cols-2' : 'grid-cols-1'
                } gap-3`}
              >
                <div>
                  <Field
                    name="AdTitle"
                    color="secondary"
                    label="Reklam Başlığı"
                    placeholder="Reklama bir isim verin"
                    fullWidth
                    bordered
                    as={Input}
                  />
                  <small className="form-err">
                    <ErrorMessage name="AdTitle" />
                  </small>
                </div>

                {type === 'create' && (
                  <>
                    <div>
                      <p className="text-[#7828c8] text-sm mb-[6px]">
                        Reklam Tipi
                      </p>
                      <select
                        required={true}
                        value={adType}
                        disabled={type !== 'create'}
                        onChange={(e) => {
                          setAdType(e.target.value)
                          setFiles([])
                        }}
                        className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        <option value={1}>Görsel Reklam</option>
                        <option value={2}>Video Reklam</option>
                        {!isProduct ? (
                          <option value={3}>Logo Reklam</option>
                        ) : (
                          ''
                        )}
                      </select>
                      <small className="form-err">
                        <ErrorMessage name="AdType" />
                      </small>
                    </div>
                  </>
                )}
              </div>

              <div>
                <p className="text-[#7828c8] text-sm mb-[6px]">Reklam Durumu</p>
                <Field
                  name="IsActive"
                  as="select"
                  required={true}
                  className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                >
                  <option value={0} selected hidden>
                    Seçiniz
                  </option>
                  <option value={1}>Pasif</option>
                  <option value={2}>Aktif</option>
                </Field>
                <small className="form-err">
                  <ErrorMessage name="IsActive" />
                </small>
              </div>

              <div>
                <Field
                  name="StartTime"
                  color="secondary"
                  label="Başlangıç Tarihi"
                  type="datetime-local"
                  fullWidth
                  bordered
                  as={Input}
                />
                <small className="form-err">
                  <ErrorMessage name="StartTime" />
                </small>
              </div>

              <div>
                <Field
                  name="EndTime"
                  color="secondary"
                  label="Bitiş Tarihi"
                  type="datetime-local"
                  fullWidth
                  bordered
                  as={Input}
                />
                <small className="form-err">
                  <ErrorMessage name="EndTime" />
                </small>
              </div>

              {(adType == 1 || adType == 2) && (
                <div className="grid grid-cols-4 gap-4 items-center justify-center">
                  <label>
                    <Field
                      type="checkbox"
                      name="ShownPages"
                      value="home_page"
                      className="w-8 accent-purple-500"
                    />
                    Ana Sayfa
                  </label>
                  <label>
                    <Field
                      type="checkbox"
                      name="ShownPages"
                      value="brand_page"
                      className="w-8 accent-purple-500"
                    />
                    Marka Sayfası
                  </label>
                  <label>
                    <Field
                      type="checkbox"
                      name="ShownPages"
                      value="product_page"
                      className="w-8 accent-purple-500"
                    />
                    Ürün Sayfası
                  </label>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mt-4">
                <Button
                  auto
                  flat
                  color="error"
                  onPress={() => callbackFnc(true)}
                  type="button"
                >
                  Vazgeç
                </Button>
                <Button
                  auto
                  color="secondary"
                  type="submit"
                  disabled={
                    isSubmitting ||
                    ((adType == 1 || adType == 2) &&
                      type === 'create' &&
                      !files) ||
                    (!values.ShownPages.includes('home_page') &&
                      !values.ShownPages.includes('brand_page') &&
                      !values.ShownPages.includes('product_page'))
                  }
                >
                  {isSubmitting ? 'Gönderiliyor..' : 'Gönder'}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
        <div>
          {isLoading ? (
            <>Yükleniyor..</>
          ) : (
            <>
              {((adType == 2 && !assets.length) || adType == 1) && (
                <>
                  <div>
                    <Text h4>Reklam İçeriği</Text>

                    <div className="relative w-fit">
                      <Button color="secondary" className="z-10">
                        {adType == 1 ? 'Resim' : 'Video'} Yükleyin
                      </Button>

                      <input
                        type="file"
                        onChange={handleFileChange}
                        ref={fileSelecterRef}
                        className="absolute top-0 left-0 w-full h-full inline-block z-20 cursor-pointer opacity-0"
                        accept={
                          adType == 1
                            ? '.png, .jpg, .jpeg'
                            : '.mp4, .webm, .mov, .avi'
                        }
                      />
                    </div>
                  </div>
                  {files && files.length ? (
                    <div className="flex items-center gap-2 mt-4">
                      <Chip
                        color="secondary"
                        label={`${files.length} adet reklam içeriği yüklendi`}
                      />
                      <Button
                        icon={<MdDeselect />}
                        onPress={() => setFiles(null)}
                        color="error"
                      >
                        Seçimlerimi Kaldır
                      </Button>
                    </div>
                  ) : null}

                  <Alert severity="info" className="my-4 !rounded-3xl">
                    Maksimum dosya boyutu{' '}
                    <b>
                      {(adType == 1 ? MAX_AD_IMG_SIZE : MAX_AD_VIDEO_SIZE) / MB}
                      MB
                    </b>{' '}
                    olmalıdır. Desteklenen dosya uzantıları:{' '}
                    {adType == 1
                      ? '.jpg, .png, .jpeg'
                      : '.mp4, .webm, .mov, .avi. Her bir reklam için en fazla bir adet reklam videosu yükleyebilirsiniz.'}
                  </Alert>

                  <hr />
                </>
              )}
              {assets.length ? (
                <Table
                  lined
                  shadow={false}
                  css={{
                    height: 'auto',
                    minWidth: '100%'
                  }}
                >
                  <Table.Header>
                    <Table.Column>Sistem Dosya Adı</Table.Column>
                    <Table.Column>Oluşturanın Adı</Table.Column>
                    <Table.Column>Yüklenme Tarihi</Table.Column>
                    <Table.Column>Aksiyonlar</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {assets.map((item) => (
                      <Table.Row key={item.AssetId}>
                        <Table.Cell>{getFileName(item.SourcePath)}</Table.Cell>
                        <Table.Cell>{item.FullName}</Table.Cell>
                        <Table.Cell>
                          {new Date(item.CreatedAt).toLocaleDateString('tr-TR')}
                        </Table.Cell>
                        <Table.Cell>
                          <div className="text-center">
                            <div
                              className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                            >
                              <TbMedal
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                onClick={() => openPromoteMedal(item)}
                                size={18}
                              />
                              <Link
                                href={`https://m.dnsn.com.tr/${item.SourcePath.substring(
                                  8
                                )}`}
                                target="__blank"
                                className="inline-flex items-center justify-center"
                              >
                                <TbExternalLink
                                  className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                />
                              </Link>
                              <TbTrash
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                onClick={() => handleAssetDeletion(item)}
                              />
                            </div>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                  <Table.Pagination
                    shadow
                    noMargin
                    align="center"
                    rowsPerPage={10}
                    color="secondary"
                  />
                </Table>
              ) : (
                <>
                  {adType == 1 || adType == 2 ? (
                    <p className="text-center py-8">
                      Henüz bir içerik yüklemediniz!
                    </p>
                  ) : (
                    <>
                      <div className="px-8 flex flex-col w-full justify-center items-center border-l-2 ">
                        <p className="text-xl font-semibold text-[#7408a6] my-6">
                          Logo Reklamı
                        </p>
                        <div className="flex justify-center items-center border-dashed border-2 rounded-xl border-[#7408a6]">
                          <Image
                            alt="logobanner"
                            className="object-contain rounded-xl"
                            src="/images/logobanner.png"
                            width={500}
                            height={120}
                          />
                        </div>
                        <p className="mt-4 text-center px-6">
                          Markanıza Logo Reklamı vererek, DNSN Ana Sayfa ve DNSN
                          Marka sayfalarında parlayarak ilerlemesi izleyin!
                        </p>
                      </div>
                    </>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

function AdvertisementManager({ brandId, isProduct }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)
  const [formType, setFormType] = useState('')
  const [row, setRow] = useState(null)
  const [fileManagerModalOpen, setFileManagerModalOpen] = useState(false)

  const closeHandler = () => {
    setVisible(false)
    setFormType('')
    setRow(null)
  }

  function convertDateFormat(dateString) {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')

    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  const dtFormat = useCallback((datetimeString) => {
    if (!datetimeString) return '-'
    try {
      const dateObj = new Date(datetimeString)
      const localeDateStr = dateObj.toLocaleDateString('tr-TR')
      const localeTimeStr = dateObj.toLocaleTimeString('tr-TR')
      return `${localeDateStr}  ${localeTimeStr}`
    } catch (e) {
      console.error(e)
      return '-'
    }
  }, [])

  const getData = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/advertisements/${
          isProduct ? 'product' : 'brand'
        }/${brandId}/admin`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      setData(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [brandId])

  const handleContentManagerClose = useCallback(() => {
    setFileManagerModalOpen(false)
    setRow(null)
  }, [])

  useEffect(() => {
    getData()
  }, [])

  return (
    <>
      {/* {row && (
        <AdContentManager
          handleClose={handleContentManagerClose}
          open={fileManagerModalOpen}
          item={row}
        />
      )} */}

      <Modal open={visible} width={1400} onClose={closeHandler} closeButton>
        <Modal.Header>
          <Text className="font-semibold text-[#7408a6]" size={18}>
            {formType === 'create' ? 'Yeni Reklam Oluştur' : 'Reklamı Düzenle'}
          </Text>
        </Modal.Header>
        <Modal.Body>
          {formType && (
            <AdForm
              brandId={brandId}
              type={formType}
              isProduct={isProduct}
              setType={setFormType}
              initialValues={row}
              adId={row?.__id}
              callbackFnc={async (closeModalStrictly) => {
                await getData()
                if (formType === 'create' || closeModalStrictly) {
                  setVisible(false)
                }
              }}
            />
          )}
        </Modal.Body>
      </Modal>

      {loading ? (
        <>Reklamlar Yükleniyor</>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="flex items-center justify-center font-semibold text-xl text-[#7408A6]">
              Reklamlar
            </p>
            <Button
              color="secondary"
              className="ml-auto mb-4"
              icon={<TbPlus />}
              onClick={() => {
                setFormType('create')
                setVisible(true)
              }}
            >
              Yeni Reklam
            </Button>
          </div>
          {data.length ? (
            <Table
              lined
              shadow={false}
              css={{
                height: 'auto',
                minWidth: '100%'
              }}
            >
              <Table.Header>
                <Table.Column>Reklam Başlığı</Table.Column>
                <Table.Column>Reklam Türü</Table.Column>
                <Table.Column>Başlangıç Tarihi</Table.Column>
                <Table.Column>Bitiş Tarihi</Table.Column>
                <Table.Column>Kampanya Durumu</Table.Column>
                <Table.Column>Aktif/Pasif</Table.Column>
                <Table.Column>Oluşturanın Adı</Table.Column>
                <Table.Column>Oluşturulma Tarihi</Table.Column>
                <Table.Column>Aksiyonlar</Table.Column>
              </Table.Header>
              <Table.Body>
                {data.map((item) => (
                  <Table.Row key={item.__id}>
                    <Table.Cell>
                      <span className="font-semibold">{item.ad_title}</span>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge
                        color={
                          item.ad_type === 'Görsel Reklam'
                            ? 'secondary'
                            : 'warning'
                        }
                      >
                        {item.ad_type}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>{dtFormat(item.start_time)}</Table.Cell>
                    <Table.Cell>{dtFormat(item.end_time)}</Table.Cell>
                    <Table.Cell>
                      {item.campaign_id ? 'Kampanya var' : 'Kampanya yok'}
                    </Table.Cell>
                    <Table.Cell>
                      {item.is_active ? (
                        <Badge color="success">Aktif</Badge>
                      ) : (
                        <Badge color="error">Pasif</Badge>
                      )}
                    </Table.Cell>
                    <Table.Cell>{item.creator_full_name}</Table.Cell>
                    <Table.Cell>
                      {new Date(item.created_at).toLocaleDateString('tr-TR')}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">
                        <div
                          className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <FiEdit2
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              const ShownPages = []
                              const {
                                ShowInHomePage,
                                ShowInBrandPage,
                                ShowInProductPage
                              } = item
                              if (ShowInHomePage) {
                                ShownPages.push('home_page')
                              }
                              if (ShowInBrandPage) {
                                ShownPages.push('brand_page')
                              }
                              if (ShowInProductPage) {
                                ShownPages.push('product_page')
                              }

                              setRow({
                                AdTitle: item.ad_title,
                                AdType:
                                  item.ad_type === 'Görsel Reklam' ? '1' : '2',
                                IsActive: item.is_active ? '2' : '1',
                                StartTime: convertDateFormat(item.start_time),
                                EndTime: convertDateFormat(item.end_time),
                                ShownPages,
                                __id: item.__id
                              })
                              setFormType('edit')
                              setVisible(true)
                            }}
                          />
                        </div>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
              <Table.Pagination
                shadow
                noMargin
                align="center"
                rowsPerPage={10}
                color="secondary"
              />
            </Table>
          ) : (
            <>Bu markaya ait herhangi bir reklama ulaşılamadı.</>
          )}
        </>
      )}
    </>
  )
}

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
  const [visible3, setVisible3] = useState(false)
  const [visible4, setVisible4] = useState(false)
  const [visible5, setVisible5] = useState(false)
  const [visible6, setVisible6] = useState(false)
  const [sectors, setSectors] = useState([])
  const [STKs, setSTKs] = useState([])
  const [brandSTKs, setBrandSTKs] = useState([])
  const [productSTKs, setProductSTKs] = useState([])
  const [customers, setCustomers] = useState([])
  const [personels, setPersonels] = useState([])
  const [singlePersonel, setSinglePersonel] = useState([])
  const [locations, setLocations] = useState([])
  const [singleLocation, setSingleLocation] = useState([])
  const [contacts, setContacts] = useState([])
  const [brands, setBrands] = useState([])
  const [products, setProducts] = useState([])
  const [brandProducts, setBrandProducts] = useState([])
  const [pgroups, setPGroups] = useState([])
  const [singleCustomer, setSingleCustomer] = useState([])
  const [singleBrand, setSingleBrand] = useState(null)
  const [singleProduct, setSingleProduct] = useState(null)
  const [admins, setAdmins] = useState([])
  const [cities, setCities] = useState([])
  const [towns, setTowns] = useState([])
  const [districts, setDistricts] = useState([])
  const [streets, setStreets] = useState([])
  const [triedOps, setTriedOps] = useState(null)
  const [cityId, setCityId] = useState(null)
  const [townId, setTownId] = useState(null)
  const [districtId, setDistrictId] = useState(null)
  const [streetId, setStreetId] = useState(null)
  const [locCityId, setLocCityId] = useState(null)
  const [locTownId, setLocTownId] = useState(null)
  const [locDistrictId, setLocDistrictId] = useState(null)
  const [locStreetId, setLocStreetId] = useState(null)
  const [hasError, setHasError] = useState(false)
  const [value, setValue] = useState(0)
  const [productModalValue, setPMValue] = useState(0)
  const [brandModalValue, setBMValue] = useState(0)
  const [editCustomerId, setEditCustomerId] = useState(0)
  const [modalType, setModalType] = useState('add')
  const [collabSTK, setCollabSTK] = useState(null)
  const [deleteCollabSTK, setDeleteCollabSTK] = useState(null)
  const [deleteSurveyQuestion, setDeleteSurveyQuestion] = useState(null)
  const [insideModalType, setInsideModalType] = useState('')
  const [deleteModalType, setDeleteModalType] = useState('')
  const [surveyQuestion, setSurveyQuestion] = useState('')
  const [questionActivity, setQuestionActivity] = useState(true)
  const [surveyQuestionAction, setSurveyQuestionAction] = useState('add')
  const [brandSurveyOptions, setBrandSurveyOptions] = useState([])
  const [altLinkArr, setAltLinkArr] = useState([])
  const [brandSurveyQues, setBrandSurveyQues] = useState([])
  const [productSurveyQues, setProductSurveyQues] = useState([])
  const [optionText, setOptionText] = useState([])
  const [altLink, setAltLink] = useState([])
  const [amazonLink, setAmazonLink] = useState([])
  const [trendyolLink, setTrendyolLink] = useState([])
  const [hepsiburadaLink, setHepsiburadaLink] = useState([])
  const [n11Link, setN11Link] = useState([])
  const [platformName, setPlatformName] = useState('')
  const [promotionImage, setPromotionImage] = useState(null)
  const [promotionImageSrc, setPromotionImageSrc] = useState('')
  const [promotionProps, setPromotionProps] = useState(null)
  //const [searchInput, setSearchInput] = useState('')

  // const searchedCustomers = useMemo(() => {
  //   return customers.filter((customer) => {
  //     const { CustomerName, CustomerShortName } = customer
  //     const searchValue = searchInput.toLocaleLowerCase('tr-TR')
  //     const shortName = CustomerShortName.toLocaleLowerCase('tr-TR')
  //     const customerName = CustomerName.toLocaleLowerCase('tr-TR')
  //     return (
  //       shortName.includes(searchValue) || customerName.includes(searchValue)
  //     )
  //   })
  // }, [searchInput, customers])

  const { base64url, postImage, isDataAvailable, reset, setPreviewMode } =
    useImageStore()

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const handleImageSubmit = async (file) => {
    if (!file) {
      alert('Lütfen bir dosya seçin!')
      return
    }

    const formData = new FormData()
    formData.append('image', file)

    try {
      const { data } = await axios.post(
        'https://m.dnsn.com.tr/product/promotion',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      return data.fileName
    } catch (error) {
      console.error('Failed file upload:', error)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPromotionImage(file)

    const reader = new FileReader()
    reader.onloadend = () => {
      setPromotionImageSrc(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const closeHandler = () => {
    setVisible(false)
    reset()
    setValue(0)
    setProducts([])
    setBrandProducts([])
  }

  const closeHandler2 = () => {
    setVisible2(false)
    setSingleBrand(null)
    setSingleProduct(null)
    setPromotionProps(null)
    setPromotionImage(null)
    setPromotionImageSrc('')
    setSingleLocation(null)
    setSinglePersonel(null)
    setPMValue(0)
    setBMValue(0)
    setLocCityId(null)
    setLocTownId(null)
    setLocDistrictId(null)
    setLocStreetId(null)
    reset()
    setAmazonLink('')
    setTrendyolLink('')
    setHepsiburadaLink('')
    setN11Link('')
    setAltLinkArr([])
  }

  const closeHandler3 = () => {
    setVisible3(false)
  }

  const closeHandler4 = () => {
    setVisible4(false)
  }

  const closeHandler5 = () => {
    setSurveyQuestionAction('add')
    setQuestionActivity(true)
    setSurveyQuestion('')
    setBrandSurveyOptions([])
    setVisible5(false)
  }

  const closeHandler6 = () => {
    setVisible6(false)
  }

  const getOptionsForTrieds = async () => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/product/properties?scope=all`
      )
      setTriedOps(data)
    } catch (e) {
      console.error(e)
    }
  }

  const getPromotionProps = async () => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/product/promotion/${singleProduct.ProductId}`
      )
      setPromotionProps(data)
    } catch (e) {
      console.error(e)
    }
  }

  const formatDateTime = (date) => {
    const day = date.slice(0, 2)
    const month = date.slice(3, 5)
    const year = date.slice(-4)
    return `${year}-${month}-${day}`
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

  const getCustomerPersonels = async () => {
    const { data } = await axios.get(
      `https://dene-sene.net/api/GetCustomerPersonel/${singleCustomer.CustomerId}`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setPersonels(data)
  }

  const deleteCustomerUser = async () => {
    await axios.delete(
      `https://dene-sene.net/api/DeleteCustomerUser/${singlePersonel?.UserId}`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setVisible6(false)
    getCustomerPersonels()
  }

  const deleteLocation = async () => {
    await axios.delete(
      `https://dene-sene.net/api/DeleteLocation/${singleLocation?.LocationId}`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setVisible6(false)
    getCustomerLocations()
  }

  const getSTKs = async () => {
    const { data } = await axios.get(`https://dene-sene.net/api/GetSTKs`, {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setSTKs(data)
  }

  const getBrandSurveyQues = async () => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/survey/brand/${singleBrand?.BrandId}`
    )
    setBrandSurveyQues(data)
  }

  const getProductSurveyQues = async () => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/survey/product/${singleProduct?.ProductId}`
    )
    setProductSurveyQues(data)
  }

  const getBrandSTKs = async () => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/collaboration/${singleBrand?.BrandId}/brand`
    )
    setBrandSTKs(data)
  }

  const getProductSTKs = async () => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/collaboration/${singleProduct?.ProductId}/product`
    )
    setProductSTKs(data)
  }

  const addBrandSTKCollab = async () => {
    try {
      await axios.post(
        `https://m.dnsn.com.tr/collaboration/${singleBrand?.BrandId}/brand`,
        {
          BrandId: singleBrand?.BrandId,
          STKid: collabSTK
        }
      )
      toast.success('STK İşbirliği başarıyla eklendi!')
      getBrandSTKs()
      setVisible3(false)
    } catch (e) {
      if (e.response.data.error === 'same_stk') {
        toast.error('Bir markaya iki aynı STK işbirliği ekleyemezsiniz.')
      } else {
        toast.error('STK İşbirliği eklenemedi!')
      }
    }
  }

  const addBrandSurveyQuestion = async () => {
    try {
      await axios.post(
        `https://m.dnsn.com.tr/survey/brand/${singleBrand?.BrandId}`,
        {
          Question: surveyQuestion,
          Options: brandSurveyOptions,
          IsActive: questionActivity
        }
      )
      toast.success('Markaya Değerlendirme Sorusu başarıyla eklendi!')
      getBrandSurveyQues()
      setVisible5(false)
    } catch (e) {
      toast.error('Markaya Değerlendirme Sorusu eklenemedi!')
    }
  }

  const addProductSurveyQuestion = async () => {
    try {
      await axios.post(
        `https://m.dnsn.com.tr/survey/product/${singleProduct.ProductId}`,
        {
          Question: surveyQuestion,
          Options: brandSurveyOptions,
          IsActive: questionActivity
        }
      )
      toast.success('Ürüne Değerlendirme Sorusu başarıyla eklendi!')
      getProductSurveyQues()
      setVisible5(false)
    } catch (e) {
      toast.error('Ürüne Değerlendirme Sorusu eklenemedi!')
    }
  }

  const editSurveyQuestion = async () => {
    try {
      await axios.put(`https://m.dnsn.com.tr/survey/${deleteSurveyQuestion}`, {
        Question: surveyQuestion,
        Options: brandSurveyOptions,
        IsActive: questionActivity
      })
      toast.success('Değerlendirme Sorusu başarıyla eklendi!')
      getBrandSurveyQues()
      getProductSurveyQues()
      setVisible5(false)
    } catch (e) {
      toast.error('Değerlendirme Sorusu eklenemedi!')
    }
  }

  const addProductSTKCollab = async () => {
    try {
      await axios.post(
        `https://m.dnsn.com.tr/collaboration/${singleProduct?.ProductId}/product`,
        {
          BrandId: singleBrand.BrandId,
          ProductId: singleProduct?.ProductId,
          STKid: collabSTK
        }
      )
      toast.success('STK İşbirliği başarıyla eklendi!')
      getProductSTKs()
      setVisible3(false)
    } catch (e) {
      if (e.response.data.error === 'same_stk') {
        toast.error('Bir ürüne iki aynı STK işbirliği ekleyemezsiniz.')
      } else {
        toast.error('STK İşbirliği eklenemedi!')
      }
    }
  }

  const removeSurveyQuestion = async () => {
    try {
      await axios.delete(`https://m.dnsn.com.tr/survey/${deleteSurveyQuestion}`)
      toast.success('Değerlendirme Sorusu başarıyla kaldırıldı!')
      setVisible4(false)
      getBrandSurveyQues()
      getProductSurveyQues()
    } catch (e) {
      console.log(e)
      toast.error('Değerlendirme Sorusu kaldırılamadı!')
    }
  }

  const removeCollabSTK = async () => {
    try {
      await axios.delete(
        `https://m.dnsn.com.tr/collaboration/${deleteCollabSTK}`
      )
      toast.success('STK İşbirliği başarıyla kaldırıldı!')
      setVisible4(false)
      getBrandSTKs()
      getProductSTKs()
    } catch (e) {
      console.log(e)
      toast.error('STK İşbirliği kaldırılamadı!')
    }
  }

  const getCustomerLocations = async () => {
    const { data } = await axios.get(
      `https://dene-sene.net/api/GetLocations/${singleCustomer.CustomerId}`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setLocations(data)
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

  const getCustomerContacts = async (customerId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/customer/${customerId}/contacts`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setContacts(data)
  }

  const getCustomerProducts = async (customerId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/customer/${customerId}/products`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setProducts(data)
  }

  const getBrandProducts = async (brandId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/brand/${brandId}/products`,
      {
        headers: {
          Authorization: 'Bearer ' + token
        }
      }
    )
    setBrandProducts(data)
  }

  useEffect(() => {
    getProductGroups()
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

  const getSectors = async () => {
    const { data } = await axios.get(apiUrl('Sector'), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setSectors(data)
  }

  const getProductGroups = async () => {
    const { data } = await axios.get(apiUrl('GetProductGroups'), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setPGroups(data)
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
    getSectors()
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
        <Modal.Header>
          {insideModalType === 'editProduct' && (
            <Tabs
              textColor="secondary"
              indicatorColor="secondary"
              value={productModalValue}
              onChange={(_, v) => setPMValue(v)}
              centered
            >
              <Tab label="GENEL BİLGİLERİ" />
              <Tab
                label="KATEGORİ/İÇERİK BİLGİLERİ"
                disabled={editCustomerId === null}
              />
              <Tab
                label="REKLAM BİLGİLERİ"
                disabled={editCustomerId === null}
              />
              <Tab
                label="SATIŞ MECRALARI"
                disabled={editCustomerId === null}
                onClick={async () => {
                  try {
                    const { data } = await axios.get(
                      `https://m.dnsn.com.tr/product/links/${singleProduct.ProductId}`,
                      {
                        headers: {
                          Authorization: `Bearer ${localStorage['apiToken-v2']}`
                        }
                      }
                    )

                    setAmazonLink(data.AmazonLink)
                    setTrendyolLink(data.TrendyolLink)
                    setN11Link(data.N11Link)
                    setHepsiburadaLink(data.HepsiburadaLink)
                    setAltLinkArr(data.AlternativeLinks)
                  } catch (e) {
                    console.error(e)
                  }
                }}
              />
              <Tab
                label="STK İŞBİRLİKLERİ"
                onClick={() => {
                  getSTKs()
                  getProductSTKs()
                }}
                disabled={editCustomerId === null}
              />
              <Tab
                label="DENEME ÜRÜN BİLGİLERİ"
                onClick={() => {
                  getOptionsForTrieds()
                  getPromotionProps()
                }}
                disabled={editCustomerId === null}
              />
              <Tab
                label="DEĞERLENDİRME BİLGİLERİ"
                onClick={() => {
                  getProductSurveyQues()
                  console.log(singleProduct.ProductId)
                }}
                disabled={editCustomerId === null}
              />
            </Tabs>
          )}
          {insideModalType === 'editBrand' && (
            <Tabs
              textColor="secondary"
              indicatorColor="secondary"
              value={brandModalValue}
              onChange={(_, v) => setBMValue(v)}
              centered
            >
              <Tab label="GENEL BİLGİLER" />
              <Tab
                label="ÜRÜN BİLGİLERİ"
                disabled={editCustomerId === null}
                onClick={() => {
                  getCustomerBrands()
                  getBrandProducts(singleBrand.BrandId)
                }}
              />
              <Tab
                label="REKLAM BİLGİLERİ"
                disabled={editCustomerId === null}
              />
              <Tab
                label="SATIŞ MECRALARI"
                disabled={editCustomerId === null}
                onClick={async () => {
                  try {
                    const { data } = await axios.get(
                      `https://m.dnsn.com.tr/brand/links/${singleBrand.BrandId}`
                    )

                    setAmazonLink(data.AmazonLink)
                    setTrendyolLink(data.TrendyolLink)
                    setN11Link(data.N11Link)
                    setHepsiburadaLink(data.HepsiburadaLink)
                    setAltLinkArr(data.AlternativeLinks)
                  } catch (e) {
                    console.error(e)
                  }
                }}
              />
              <Tab
                label="STK İŞBİRLİKLERİ"
                onClick={() => {
                  getSTKs()
                  getBrandSTKs()
                }}
                disabled={editCustomerId === null}
              />
              <Tab
                label="DEĞERLENDİRME SORULARI"
                onClick={() => {
                  getBrandSurveyQues()
                }}
                disabled={editCustomerId === null}
              />
            </Tabs>
          )}
        </Modal.Header>
        <Modal.Body>
          {(insideModalType === 'addBrand' ||
            insideModalType === 'editBrand') && (
            <>
              <TabPanel value={brandModalValue} index={0}>
                <div>
                  <p className="text-[#7408a6] font-semibold text-center text-xl mb-2">
                    {insideModalType === 'addBrand' ? (
                      <p className="text-[#7408a6] font-semibold text-center text-xl mb-2">
                        Yeni Marka Ekle
                      </p>
                    ) : (
                      <p className="text-[#7408a6] font-semibold text-center text-xl mb-2">
                        Markayı Düzenle
                      </p>
                    )}
                  </p>
                  <Formik
                    initialValues={
                      singleBrand
                        ? {
                            Name: singleBrand.BrandName,
                            BrandDetail: singleBrand.BrandDetail,
                            EstablishmentDate: formatDateTime(
                              singleBrand.EstablishmentDate
                            ),
                            ProductGroups: singleBrand.ProductGroups,
                            CountryId: singleBrand.CountryId,
                            WebAddress: singleBrand.WebAddress,
                            Phone: singleBrand.Phone,
                            FacebookUrl: singleBrand.FacebookUrl,
                            InstagramUrl: singleBrand.InstagramUrl,
                            XUrl: singleBrand.XUrl,
                            YoutubeUrl: singleBrand.YoutubeUrl,
                            LinkedInUrl: singleBrand.LinkedInUrl,
                            ContactId: singleBrand.ContactId,
                            SalesRepresentative:
                              singleBrand.SalesRepresentative,
                            CustomerRepresentative:
                              singleBrand.CustomerRepresentative,
                            StatusId: singleBrand.StatusId
                          }
                        : {
                            Name: '',
                            BrandDetail: '',
                            EstablishmentDate: '',
                            ProductGroups: '',
                            CountryId: 0,
                            WebAddress: '',
                            Phone: '',
                            FacebookUrl: '',
                            InstagramUrl: '',
                            XUrl: '',
                            YoutubeUrl: '',
                            LinkedInUrl: '',
                            ContactId: 0,
                            SalesRepresentative: 0,
                            CustomerRepresentative: 0,
                            StatusId: 0
                          }
                    }
                    onSubmit={async (values, { setSubmitting }) => {
                      try {
                        setSubmitting(true)
                        const customerId = singleCustomer.CustomerId

                        const submitConifguration = {
                          addBrand: {
                            endpoint: `/customer/${customerId}/brand`,
                            method: 'post'
                          },
                          editBrand: {
                            endpoint: `/brand/${singleBrand?.BrandId}`,
                            method: 'put'
                          }
                        }
                        const { method, endpoint } =
                          submitConifguration[insideModalType]

                        if (
                          insideModalType === 'addBrand' &&
                          !isDataAvailable
                        ) {
                          toast.error(
                            'Lütfen markaya ait ürün resmi yükleyiniz.'
                          )
                          setSubmitting(false)
                          return
                        }

                        const { data } = await axios[method](
                          `https://m.dnsn.com.tr/${endpoint}`,
                          {
                            ...values,
                            StatusId: Number(values.StatusId),
                            CountryId: Number(values.CountryId),
                            ContactId: Number(values.ContactId),
                            SalesRepresentative: Number(
                              values.SalesRepresentative
                            ),
                            CustomerRepresentative: Number(
                              values.CustomerRepresentative
                            )
                          },
                          {
                            headers: {
                              Authorization: `Bearer ${localStorage.getItem(
                                'apiToken-v2'
                              )}`
                            }
                          }
                        )

                        if (isDataAvailable) {
                          const BrandPhoto = await postImage(
                            `/UploadBrandPhoto?id=${
                              insideModalType === 'addBrand'
                                ? data.id
                                : singleBrand.BrandId
                            }`
                          )

                          await axios.put(
                            `https://m.dnsn.com.tr/brand/${
                              insideModalType === 'addBrand'
                                ? data.id
                                : singleBrand.BrandId
                            }/brand-photo`,
                            { photoUrl: BrandPhoto }
                          )

                          if (BrandPhoto === false) {
                            toast.error(UNEXPECTED_ERR)
                            setSubmitting(false)
                            return
                          }
                        }

                        await getCustomerBrands()

                        toast.success(data.message)
                        closeHandler2()
                      } catch (e) {
                        console.error(e)
                        toast.error(UNEXPECTED_ERR)
                      } finally {
                        setSubmitting(false)
                      }
                    }}
                  >
                    <Form>
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                          <Field
                            name="Name"
                            required={true}
                            bordered
                            label="Marka Adı"
                            placeholder="Marka Adı"
                            color="secondary"
                            as={Input}
                          />
                          <div className="w-full">
                            <p className="text-[#7828c8] text-sm mb-[6px]">
                              Marka İlgili Kişi
                            </p>
                            <Field
                              name="ContactId"
                              as="select"
                              required={true}
                              className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                            >
                              <option value={0} selected hidden>
                                Seçiniz
                              </option>
                              {contacts.map((contact) => (
                                <option
                                  key={contact.ContactId}
                                  value={contact.ContactId}
                                >
                                  {contact.ContactName} / {contact.MobileNumber}{' '}
                                  / {contact.Email}
                                </option>
                              ))}
                            </Field>
                          </div>

                          <div className="w-full">
                            <p className="text-[#7828c8] text-sm mb-1">
                              Marka Durumu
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
                              <option value={1}>Çalışıyor</option>
                              <option value={2}>Çalışmıyor</option>
                              <option value={3}>Pasif</option>
                            </Field>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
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
                        </div>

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
                              bordered
                              label="Facebook URL"
                              placeholder="Facebook URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandFacebook size={24} />}
                            />
                            <Field
                              name="InstagramUrl"
                              bordered
                              label="Instagram URL"
                              placeholder="Instagram URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandInstagram size={24} />}
                            />
                            <Field
                              name="YoutubeUrl"
                              bordered
                              label="YouTube URL"
                              placeholder="YouTube URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandYoutube size={24} />}
                            />

                            <Field
                              name="XUrl"
                              bordered
                              label="X URL"
                              placeholder="X URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandX size={24} />}
                            />
                            <Field
                              name="LinkedInUrl"
                              bordered
                              label="LinkedIn URL"
                              placeholder="LinkedIn URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandLinkedin size={24} />}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 my-4">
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

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1">
                            Menşei Ülke
                          </p>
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
                      </div>

                      <div className="flex items-center w-full my-3">
                        <Field
                          name="BrandDetail"
                          required={true}
                          bordered
                          label="Marka Hakkında"
                          placeholder="Marka Hakkında"
                          color="secondary"
                          as={Textarea}
                          fullWidth
                        />
                      </div>

                      <div>
                        <p className="text-[#7408a6]">Marka Logosu</p>
                        <ImagePicker imageType="Logo" />
                      </div>

                      {modalType != 'add' && singleBrand ? (
                        <RevisionInfo info={singleBrand.$revisionInfo} />
                      ) : null}

                      <Button
                        flat
                        color="secondary"
                        className="w-full mb-3"
                        type="submit"
                      >
                        {insideModalType === 'addBrand' ? (
                          <p>MARKA EKLE</p>
                        ) : (
                          <p>MARKA DÜZENLE</p>
                        )}
                      </Button>
                    </Form>
                  </Formik>
                </div>
              </TabPanel>

              <TabPanel value={brandModalValue} index={1}>
                <>
                  YENİ ÜRÜNLER TABİ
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
                        reset()
                        setVisible2(true)
                        setInsideModalType('addProduct')
                      }}
                    >
                      Ürün Ekle
                    </Button>
                  </div>
                  {brandProducts && brandProducts.length > 0 ? (
                    <>
                      {' '}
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
                          <Table.Column>DNSN Kodu</Table.Column>
                          <Table.Column>
                            <div className="mx-1">Ürün Adı</div>
                          </Table.Column>
                          <Table.Column>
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
                          <Table.Column align="center">
                            Ek Hizmet Adedi
                          </Table.Column>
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
                          <Table.Column align="center">
                            Toplam Stok Adedi
                          </Table.Column>
                          <Table.Column align="center">Aksiyonlar</Table.Column>
                        </Table.Header>
                        <Table.Body>
                          {brandProducts.map((product) => (
                            <Table.Row key={product.CustomerId}>
                              <Table.Cell>
                                <div>
                                  {product.ProductCode ? (
                                    <p className="text-sm font-semibold text-[#7408a6] mr-2">
                                      {product.ProductCode}
                                    </p>
                                  ) : (
                                    <p className="text-xs font-semibold text-[#ff4800] mr-2">
                                      Ürün Tanımlanamadı.
                                    </p>
                                  )}
                                </div>
                              </Table.Cell>
                              <Table.Cell>
                                <div className="text-sm mr-2">
                                  {product.ProductName}
                                </div>
                              </Table.Cell>
                              <Table.Cell>
                                <div className="text-sm mr-2">
                                  {product.ProductSalesName}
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
                                <div className="text-center">
                                  <div
                                    className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                                  >
                                    <FiEdit2
                                      onClick={() => {
                                        setSingleProduct(product)
                                        if (product.ProductPhoto) {
                                          setPreviewMode(product.ProductPhoto)
                                        }
                                        setVisible2(true)
                                        setInsideModalType('editProduct')
                                      }}
                                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                    />
                                  </div>
                                </div>
                              </Table.Cell>
                            </Table.Row>
                          ))}
                        </Table.Body>
                        {products.length > 9 && (
                          <Table.Pagination
                            rounded
                            color="secondary"
                            align="center"
                            rowsPerPage={10}
                            onPageChange={(page) => console.log({ page })}
                          />
                        )}
                      </Table>{' '}
                    </>
                  ) : (
                    <div className="text-center p-6 border-dashed border-2 rounded-2xl border-[#7408a6] mt-3 ">
                      <p className="font-semibold text-lg text-center ">
                        Müşteriye ait herhangi bir ürün bulunamadı!
                      </p>
                    </div>
                  )}
                </>
              </TabPanel>

              <TabPanel value={brandModalValue} index={2}>
                <AdvertisementManager brandId={singleBrand?.BrandId} />
              </TabPanel>
              <TabPanel value={brandModalValue} index={3}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-[#7408a6] text-lg -mt-3">
                      MARKA SATIŞ MECRALARI
                    </p>
                    <span className="text-gray-400 text-[12px] mb-4">
                      <TbStarFilled size={11} className="text-[#7408a6] mr-1" />
                      Satış Mecraları markanızın sayfasında yer alacaktır.
                      Aşağıdaki kısımlar boş bırakıldığı takdirde DNSN Amazon,
                      Trendyol, Hepsiburada ve n11 siteleri üzerinde markanızın
                      ismiyle otomatik arama gerçekleştirir.
                    </span>
                  </div>
                  <Button
                    flat
                    color="secondary"
                    onClick={async () => {
                      try {
                        const { data } = await axios.post(
                          `https://m.dnsn.com.tr/brand/links/${singleBrand.BrandId}`,
                          {
                            AmazonLink: amazonLink,
                            TrendyolLink: trendyolLink,
                            N11Link: n11Link,
                            HepsiburadaLink: hepsiburadaLink,
                            AlternativeLinks: altLinkArr
                          },
                          {
                            headers: {
                              Authorization: `Bearer ${localStorage.getItem(
                                'apiToken-v2'
                              )}`
                            }
                          }
                        )
                        if (data.status === 'done') {
                          toast.success(
                            'Marka satış mecraları başarıyla kaydedildi!'
                          )
                        }
                      } catch (e) {
                        console.error(e)
                        toast.error(
                          'Lütfen satış bağlantılarını doğru girdiğinizden emin olun'
                        )
                      }
                    }}
                  >
                    <FiSave className="mr-2" size={22} />
                    Bağlantıları Kaydet
                  </Button>
                </div>
                <div className="sale-links">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/amazon-logo.png"
                          width={100}
                          height={100}
                          alt="amazon"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="Amazon Satış Bağlantısı"
                        placeholder="Amazon Satış Bağlantısı"
                        value={amazonLink}
                        onChange={(e) => setAmazonLink(e.target.value)}
                        fullWidth
                      />
                    </div>
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/trendyol-logo.png"
                          width={100}
                          height={100}
                          alt="trendyol"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="Trendyol Satış Bağlantısı"
                        placeholder="Trendyol Satış Bağlantısı"
                        value={trendyolLink}
                        onChange={(e) => setTrendyolLink(e.target.value)}
                        fullWidth
                      />
                    </div>
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/hepsiburada-logo.png"
                          width={100}
                          height={100}
                          alt="hepsiburada"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="Hepsiburada Satış Bağlantısı"
                        placeholder="Hepsiburada Satış Bağlantısı"
                        value={hepsiburadaLink}
                        onChange={(e) => setHepsiburadaLink(e.target.value)}
                        fullWidth
                      />
                    </div>
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/n11-logo.png"
                          width={100}
                          height={100}
                          alt="n11"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="n11 Satış Bağlantısı"
                        placeholder="n11 Satış Bağlantısı"
                        value={n11Link}
                        onChange={(e) => setN11Link(e.target.value)}
                        fullWidth
                      />
                    </div>
                  </div>
                  <div className="mt-1 w-full flex flex-col">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        const optionValue = altLink.trim()
                        if (
                          !optionValue ||
                          altLinkArr.includes(optionValue) ||
                          !platformName
                        ) {
                          return
                        }
                        setAltLinkArr((prevOptions) => [
                          ...prevOptions,
                          { PlatformName: platformName, Url: optionValue }
                        ])
                        setAltLink('')
                        setPlatformName('')
                      }}
                      className="flex items-center justify-between gap-3"
                    >
                      <Input
                        label="Platform Adı"
                        fullWidth
                        placeholder="Platform adını girin."
                        bordered
                        color="secondary"
                        value={platformName}
                        onChange={(e) => setPlatformName(e.target.value)}
                      />
                      <Input
                        label="Alternatif Satış Bağlantısı"
                        fullWidth
                        placeholder="Satış Bağlantısı girin."
                        bordered
                        color="secondary"
                        value={altLink}
                        onChange={(e) => setAltLink(e.target.value)}
                      />
                      <Button
                        className="p-2 mt-6"
                        auto
                        ghost
                        color="secondary"
                        type="submit"
                      >
                        <TbPlus size={22} />
                      </Button>
                    </form>

                    <div className="px-4 mt-3">
                      {altLinkArr.map((item) => (
                        <div
                          key={item.PlatformName}
                          className="flex justify-between"
                        >
                          <p className="text-sm font-semibold">
                            {limitString(item.PlatformName)}
                          </p>
                          <p className="text-sm">
                            {item.Url.substring(0, 20) + '...'}
                          </p>
                          <TbTrash
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() =>
                              setAltLinkArr((prevOptions) =>
                                prevOptions.filter(
                                  (option) => option.text !== item.text
                                )
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabPanel>
              <TabPanel value={brandModalValue} index={4}>
                <>
                  <div className="flex justify-between items-center">
                    <p className="text-[#7408a6] font-semibold">
                      Marka STK İşbirlikleri
                    </p>
                    <Button
                      icon={<PiHandshake size={20} fill="currentColor" />}
                      color="secondary"
                      flat
                      onClick={() => {
                        setVisible3(true)
                      }}
                    >
                      STK İşbirliği Ekle
                    </Button>
                  </div>

                  <Modal
                    width="800px"
                    closeButton
                    aria-labelledby="modal-title"
                    open={visible3}
                    onClose={closeHandler3}
                  >
                    <Modal.Header>
                      <p className="text-[#7408a6] font-semibold text-xl">
                        STK İşbirliği Ekle
                      </p>
                    </Modal.Header>
                    <Modal.Body>
                      <p className="text-[#7408a6] -mb-1 ml-1">STK</p>
                      <select
                        onChange={(e) => setCollabSTK(e.target.value)}
                        name="cars"
                        id="cars"
                        className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800 mt-2"
                      >
                        <option value={0} selected hidden>
                          STK Seçiniz
                        </option>

                        {STKs.map((stk) => (
                          <option key={stk.STKid} value={stk.STKid}>
                            <div className="flex flex-row gap-2">
                              {stk.STKShortName} - {stk.STKName}
                            </div>
                          </option>
                        ))}
                      </select>
                    </Modal.Body>
                    <Modal.Footer>
                      <Button
                        flat
                        color="secondary"
                        className="w-full -mt-2"
                        onClick={addBrandSTKCollab}
                      >
                        İŞBİRLİĞİ EKLE
                      </Button>
                    </Modal.Footer>
                  </Modal>

                  <Modal
                    closeButton
                    aria-labelledby="modal-title"
                    open={visible4}
                    onClose={closeHandler4}
                  >
                    <Modal.Header>
                      <p className="text-[#7408a6] font-semibold text-xl">
                        Marka STK İşbirliği Kaldır
                      </p>
                    </Modal.Header>
                    <Modal.Body>
                      <p className="text-center">
                        Bu işlem Markanın içerisinde bulunan Ürün STK
                        İşbirliklerine etki edebilir. Marka ile olan STK
                        İşbirliğini kaldırmak istediğinize emin misiniz?
                      </p>
                    </Modal.Body>
                    <Modal.Footer>
                      <Button
                        flat
                        color="secondary"
                        className="w-full -mt-2"
                        onClick={removeCollabSTK}
                      >
                        İŞBİRLİĞİ KALDIR
                      </Button>
                    </Modal.Footer>
                  </Modal>

                  {brandSTKs.length > 0 ? (
                    <>
                      <Table
                        lined
                        compact
                        shadow={false}
                        aria-label="Example table with static content"
                        css={{
                          height: 'auto',
                          minWidth: '100%'
                        }}
                      >
                        <Table.Header>
                          <Table.Column>STK Logo</Table.Column>
                          <Table.Column>STK Adı</Table.Column>
                          <Table.Column>STK Kısa Adı</Table.Column>
                          <Table.Column>STK Durumu</Table.Column>
                          <Table.Column align="center">Aksiyon</Table.Column>
                        </Table.Header>
                        <Table.Body>
                          {brandSTKs.map((stk) => (
                            <Table.Row key={stk.STKid}>
                              <Table.Cell>
                                <div className="flex items-center justify-center w-[50px] h-[50px]">
                                  <Image
                                    src={`https://api.dnsn.com.tr/FileManager/DNSN/STKPhotos/${stk.STKLogo}`}
                                    width={50}
                                    height={50}
                                    alt="ürün"
                                    className="object-contain"
                                  />
                                </div>
                              </Table.Cell>
                              <Table.Cell>{stk.STKName}</Table.Cell>
                              <Table.Cell>{stk.STKShortName}</Table.Cell>
                              <Table.Cell>
                                {stk.ProductId ? (
                                  <Badge color="success" variant="flat">
                                    Marka - Ürün
                                  </Badge>
                                ) : (
                                  <Badge color="secondary" variant="flat">
                                    Marka
                                  </Badge>
                                )}
                              </Table.Cell>
                              <Table.Cell>
                                <div className="flex items-center justify-center">
                                  <Tooltip content="Sil" color="secondary">
                                    <TbTrash
                                      onClick={() => {
                                        setVisible4(true)
                                        setDeleteCollabSTK(stk.CollaborationId)
                                      }}
                                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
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
                          rowsPerPage={5}
                          onPageChange={(page) => console.log({ page })}
                        />
                      </Table>
                    </>
                  ) : (
                    <div className="border-dashed border-2 mt-3 border-[#7408a6] rounded-2xl p-8">
                      <p className="text-center font-semibold">
                        Markaya ait herhangi bir STK İşbirliği bulunamadı!
                      </p>
                    </div>
                  )}
                </>
              </TabPanel>
              <TabPanel value={brandModalValue} index={5}>
                <Modal
                  width="500px"
                  closeButton
                  aria-labelledby="modal-title"
                  open={visible5}
                  onClose={closeHandler5}
                >
                  <Modal.Header>
                    <p className="text-[#7408a6] font-semibold text-xl">
                      {surveyQuestionAction === 'add'
                        ? 'Değerlendirme Sorusu Ekle'
                        : 'Değerlendirme Sorusunu Düzenle'}
                    </p>
                  </Modal.Header>
                  <Modal.Body>
                    <Input
                      className="mb-2"
                      bordered
                      label="Soru"
                      color="secondary"
                      placeholder="Soru belirleyin."
                      value={surveyQuestion}
                      onChange={(e) => setSurveyQuestion(e.target.value)}
                    />
                    <div>
                      <hr />
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                      <div className="mt-1 w-full flex flex-col">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            const optionValue = optionText.trim()
                            if (
                              !optionValue ||
                              brandSurveyOptions.includes(optionValue)
                            ) {
                              return
                            }
                            setBrandSurveyOptions((prevOptions) => [
                              ...prevOptions,
                              { text: optionValue }
                            ])
                            setOptionText('')
                          }}
                          className="flex items-center justify-between gap-3"
                        >
                          <Input
                            label="Seçenek"
                            fullWidth
                            placeholder="Seçenek girin."
                            bordered
                            color="secondary"
                            value={optionText}
                            onChange={(e) => setOptionText(e.target.value)}
                          />
                          <Button
                            className="p-2 mt-6"
                            auto
                            ghost
                            color="secondary"
                            type="submit"
                          >
                            <TbPlus size={22} />
                          </Button>
                        </form>

                        <div className="px-4 mt-3">
                          {brandSurveyOptions.map((item) => (
                            <div
                              key={item.text}
                              className="flex justify-between"
                            >
                              <p className="text-sm">{item.text}</p>
                              <TbTrash
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                onClick={() =>
                                  setBrandSurveyOptions((prevOptions) =>
                                    prevOptions.filter(
                                      (option) => option.text !== item.text
                                    )
                                  )
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col">
                        <p className="text-[#7408a6] font-semibold mr-2 text-xs my-2 whitespace-nowrap">
                          Soru Durumu:
                        </p>
                        <div className="flex items-center justify-center">
                          <Switch
                            color="secondary"
                            checked={questionActivity}
                            onChange={() => {
                              console.log(questionActivity)
                              setQuestionActivity(!questionActivity)
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button
                      flat
                      color="secondary"
                      className="w-full -mt-2"
                      onClick={
                        surveyQuestionAction === 'add'
                          ? addBrandSurveyQuestion
                          : editSurveyQuestion
                      }
                    >
                      {surveyQuestionAction === 'add'
                        ? 'SORUYU EKLE'
                        : 'SORUYU DÜZENLE'}
                    </Button>
                  </Modal.Footer>
                </Modal>

                <Modal
                  closeButton
                  aria-labelledby="modal-title"
                  open={visible4}
                  onClose={closeHandler4}
                >
                  <Modal.Header>
                    <p className="text-[#7408a6] font-semibold text-xl">
                      Değerlendirme Sorusu Kaldır
                    </p>
                  </Modal.Header>
                  <Modal.Body>
                    <p className="text-center">
                      Markaya eklenen Değerlendirme Sorusunu kaldırmak
                      istediğinize emin misiniz?
                    </p>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button
                      flat
                      color="secondary"
                      className="w-full -mt-2"
                      onClick={removeSurveyQuestion}
                    >
                      SORUYU KALDIR
                    </Button>
                  </Modal.Footer>
                </Modal>

                <div className="flex justify-between items-center">
                  <p className="text-[#7408a6] font-semibold">
                    Marka Değerlendirme Soruları
                  </p>
                  <Button
                    color="secondary"
                    flat
                    onClick={() => {
                      setSurveyQuestionAction('add')
                      setVisible5(true)
                    }}
                  >
                    <TbQuestionMark size={20} />
                    Değerlendirme Sorusu Ekle
                  </Button>
                </div>
                {brandSurveyQues.length > 0 ? (
                  <>
                    <Table
                      shadow={false}
                      css={{
                        height: 'auto',
                        minWidth: '100%'
                      }}
                    >
                      <Table.Header>
                        <Table.Column>Değerlendirme Sorusu</Table.Column>
                        <Table.Column>Soru Durumu</Table.Column>
                        <Table.Column align="center">Aksiyon</Table.Column>
                      </Table.Header>
                      <Table.Body>
                        {brandSurveyQues.map((sq) => (
                          <Table.Row key={sq.SurveyQuestionId}>
                            <Table.Cell>{sq.Question}</Table.Cell>
                            <Table.Cell>
                              {sq.IsActive === true ? (
                                <Badge color="success" variant="flat">
                                  Aktif
                                </Badge>
                              ) : (
                                <Badge color="error" variant="flat">
                                  Pasif
                                </Badge>
                              )}
                            </Table.Cell>
                            <Table.Cell>
                              <div className="flex flex-row gap-5 items-center justify-center">
                                <Tooltip content="Düzenle" color="secondary">
                                  <FiEdit2
                                    onClick={() => {
                                      setSurveyQuestionAction('edit')
                                      setVisible5(true)
                                      setDeleteSurveyQuestion(
                                        sq.SurveyQuestionId
                                      )
                                      setQuestionActivity(sq.IsActive)
                                      setSurveyQuestion(sq.Question)
                                      setBrandSurveyOptions(sq.Options)
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                  />
                                </Tooltip>

                                <Tooltip content="Sil" color="secondary">
                                  <TbTrash
                                    onClick={() => {
                                      setVisible4(true)
                                      setDeleteSurveyQuestion(
                                        sq.SurveyQuestionId
                                      )
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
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
                        rowsPerPage={5}
                        onPageChange={(page) => console.log({ page })}
                      />
                    </Table>
                  </>
                ) : (
                  <div className="border-dashed border-2 mt-3 border-[#7408a6] rounded-2xl p-8">
                    <p className="text-center font-semibold">
                      Markaya ait herhangi bir Değerlendirme Sorusu bulunamadı!
                    </p>
                  </div>
                )}
              </TabPanel>
            </>
          )}

          {(insideModalType === 'addLocation' ||
            insideModalType === 'editLocation') && (
            <>
              <p className="mb-4 -mt-2 text-[#7408a6] text-lg font-semibold">
                {insideModalType === 'addLocation'
                  ? 'Lokasyon Ekle'
                  : 'Lokasyon Düzenle'}
              </p>
              <Formik
                initialValues={
                  singleLocation
                    ? {
                        CustomerId: singleLocation.CustomerId,
                        Name: singleLocation.Name,
                        Address: singleLocation.Address,
                        CityId: singleLocation.CityId,
                        TownId: singleLocation.TownId,
                        Phone: singleLocation.Phone,
                        GeoCode: '',
                        Active: singleLocation.Active,
                        ContactId: singleLocation.ContactId,
                        DistrictId: singleLocation.DistrictId,
                        StreetId: singleLocation.StreetId,
                        AddressNo: singleLocation.AddressNo
                      }
                    : {
                        CustomerId: singleCustomer.CustomerId,
                        Name: '',
                        Address: '',
                        CityId: 0,
                        TownId: 0,
                        Phone: '',
                        GeoCode: '',
                        Active: 1,
                        ContactId: 0,
                        DistrictId: 0,
                        StreetId: 0,
                        AddressNo: ''
                      }
                }
                onSubmit={async (values, { setSubmitting }) => {
                  try {
                    setSubmitting(true)

                    const submitConifguration = {
                      addLocation: {
                        endpoint: `AddLocation/${singleCustomer.CustomerId}`,
                        method: 'post'
                      },
                      editLocation: {
                        endpoint: `UpdateLocation/${singleLocation?.LocationId}`,
                        method: 'put'
                      }
                    }
                    const { method, endpoint } =
                      submitConifguration[insideModalType]

                    const { data } = await axios[method](
                      `https://dene-sene.net/api/${endpoint}`,
                      {
                        ...values,
                        ContactId: Number(values.ContactId),
                        Active: values.Active === 'true'
                      },
                      {
                        headers: {
                          Authorization: `Bearer ${localStorage.getItem(
                            'apiToken-v2'
                          )}`
                        }
                      }
                    )

                    await getCustomerLocations()

                    toast.success(data.message)
                    closeHandler2()
                  } catch (e) {
                    console.error(e)
                    toast.error(UNEXPECTED_ERR)
                  } finally {
                    setSubmitting(false)
                  }
                }}
              >
                <Form>
                  <div className="grid grid-cols-4 gap-4">
                    <Field
                      name="Name"
                      required={true}
                      bordered
                      label="Lokasyon Adı"
                      placeholder="Lokasyon Adı"
                      color="secondary"
                      as={Input}
                    />
                    <Field
                      required={true}
                      bordered
                      name="AddressNo"
                      label="Adres Numarası"
                      placeholder="Adres Numarası"
                      color="secondary"
                      as={Input}
                    />
                    <Field
                      required={true}
                      name="Address"
                      label="Adres Açıklaması"
                      placeholder="Adres Açıklaması"
                      color="secondary"
                      as={Input}
                      bordered
                    />
                    <div>
                      <p className="text-[#7828c8] text-sm mb-[6px]">
                        Lokasyon Durumu
                      </p>
                      <Field
                        name="Active"
                        as="select"
                        required={true}
                        className="py-2 px-3 border-2 w-full border-[#00000026] hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                      >
                        <option key={true} value={'true'}>
                          Aktif
                        </option>
                        <option key={false} value={'false'}>
                          Pasif
                        </option>
                      </Field>
                    </div>
                  </div>

                  <div className="my-4 grid grid-cols-2 gap-4">
                    <div className="w-full">
                      <p className="text-[#7828c8] text-sm mb-[8px]">
                        Lokasyon İlgili Kişi
                      </p>
                      <Field
                        name="ContactId"
                        as="select"
                        required={true}
                        className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                      >
                        <option value={0} selected hidden>
                          Seçiniz
                        </option>
                        {contacts.map((contact) => (
                          <option
                            key={contact.ContactId}
                            value={contact.ContactId}
                          >
                            {contact.ContactName} / {contact.MobileNumber} /{' '}
                            {contact.Email}
                          </option>
                        ))}
                      </Field>
                    </div>

                    <div>
                      <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                        Telefon Numarası
                      </p>
                      <Field
                        name="Phone"
                        as={InputMask}
                        mask="(999) 999-9999"
                        className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="w-full">
                      <p className="text-[#7828c8] text-sm h-[24.5px] mb-1 ml-2">
                        İl
                      </p>
                      <Select
                        name="CityId"
                        valueId="CityId"
                        valueLabelId="CityName"
                        apiUrl="City"
                        setter={setLocCityId}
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
                        apiUrl={`getTownsByCity/${locCityId}`}
                        setter={setLocTownId}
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
                        apiUrl={`GetDistrictsByTown/${locTownId}`}
                        setter={setLocDistrictId}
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
                        apiUrl={`GetStreetsByDistrict/${locDistrictId}`}
                        setter={setLocStreetId}
                      />
                    </div>
                  </div>

                  <Button
                    color="secondary"
                    className="mt-6 mb-3 w-full"
                    type="submit"
                    flat
                  >
                    {insideModalType === 'addLocation' ? (
                      <p>LOKASYON EKLE</p>
                    ) : (
                      <p>LOKASYON DÜZENLE</p>
                    )}
                  </Button>
                </Form>
              </Formik>
            </>
          )}

          {(insideModalType === 'addPersonel' ||
            insideModalType === 'editPersonel') && (
            <>
              <p className="mb-4 -mt-2 text-center text-[#7408a6] text-xl font-semibold">
                {insideModalType === 'addPersonel'
                  ? 'Yetkili Ekle'
                  : 'Yetkili Düzenle'}
              </p>
              <Formik
                initialValues={
                  singlePersonel
                    ? {
                        CustomerId: singlePersonel.CustomerId,
                        UserCode: singlePersonel.UserCode,
                        Name: singlePersonel.Name,
                        Password: singlePersonel.Password,
                        PasswordChangeDate: singlePersonel.PasswordChangeDate,
                        Email: singlePersonel.Email,
                        MobilePhone: singlePersonel.MobilePhone,
                        RoleId: singlePersonel.RoleId,
                        GroupIds: singlePersonel.GroupIds,
                        InternalNumber: singlePersonel.InternalNumber,
                        JobTitle: singlePersonel.JobTitle,
                        Active: singlePersonel.Active ? 'true' : 'false',
                        isMain: singlePersonel.isMain ? 'true' : 'false'
                      }
                    : {
                        CustomerId: 0,
                        UserCode: '',
                        Name: '',
                        Password: '',
                        PasswordChangeDate: null,
                        Email: '',
                        MobilePhone: '',
                        RoleId: null,
                        GroupIds: null,
                        InternalNumber: '',
                        JobTitle: '',
                        Active: 'true',
                        isMain: 'true'
                      }
                }
                onSubmit={async (values, { setSubmitting }) => {
                  try {
                    setSubmitting(true)

                    const submitConifguration = {
                      addPersonel: {
                        endpoint: `AddCustomerPersonel/${singleCustomer.CustomerId}`,
                        method: 'post'
                      },
                      editPersonel: {
                        endpoint: `UpdateCustomerPersonel/${singlePersonel?.UserId}`,
                        method: 'put'
                      }
                    }
                    const { method, endpoint } =
                      submitConifguration[insideModalType]

                    const { data } = await axios[method](
                      `https://dene-sene.net/api/${endpoint}`,
                      {
                        ...values,
                        ContactId: Number(values.ContactId),
                        Active: values.Active === 'true',
                        isMain: values.isMain === 'true'
                      },
                      {
                        headers: {
                          Authorization: `Bearer ${localStorage.getItem(
                            'apiToken-v2'
                          )}`
                        }
                      }
                    )

                    await getCustomerPersonels()

                    toast.success(data.message)
                    closeHandler2()
                  } catch (e) {
                    console.error(e)
                    toast.error(UNEXPECTED_ERR)
                  } finally {
                    setSubmitting(false)
                  }
                }}
              >
                <Form>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center justify-center gap-2 border-[1px] border-[#ff4800] border-solid p-6 rounded-2xl">
                      <p className="text-[#ff4800] font-bold text-lg mb-3 w-full">
                        C.DNSN Bilgileri
                      </p>
                      <div className="grid grid-rows-1 gap-6 w-full">
                        <Field
                          name="UserCode"
                          required={true}
                          bordered
                          label="C.DNSN Kullanıcı Adı"
                          placeholder="C.DNSN Kullanıcı Adı"
                          color="warning"
                          as={Input}
                        />
                        <Field
                          name="Password"
                          type="password"
                          required={true}
                          bordered
                          label="C.DNSN Şifresi"
                          placeholder="C.DNSN Şifresi"
                          color="warning"
                          as={Input}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 border-[1px] border-[#7408A6] border-solid p-6 rounded-2xl">
                      <p className="text-[#7408A6] font-bold text-lg mb-3">
                        Çalışan Bilgileri
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <Field
                          name="Name"
                          required={true}
                          bordered
                          label="Yetkili Adı"
                          placeholder="Yetkili Adı"
                          color="secondary"
                          as={Input}
                        />
                        <div>
                          <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                            Direkt Numarası
                          </p>
                          <Field
                            name="MobilePhone"
                            as={InputMask}
                            mask="(999) 999-9999"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                          />
                        </div>
                        <div>
                          <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                            Dahili Numarası
                          </p>
                          <Field
                            name="InternalNumber"
                            as={InputMask}
                            mask="(999) 999-9999"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                          />
                        </div>
                        <div>
                          <p className="text-[#7828c8] h-[24.5px] text-sm mb-1 ml-2">
                            Cep Telefon Numarası
                          </p>
                          <Field
                            as={InputMask}
                            mask="(999) 999-9999"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                          />
                        </div>
                        <Field
                          name="Email"
                          required={true}
                          bordered
                          label="E-Posta Adresi"
                          placeholder="E-Posta Adresi"
                          color="secondary"
                          as={Input}
                        />
                        <Field
                          name="JobTitle"
                          required={true}
                          bordered
                          label="İş Unvanı"
                          placeholder="İş Unvanı"
                          color="secondary"
                          as={Input}
                        />
                        <div>
                          <p className="text-[#7828c8] text-sm mb-[6px]">
                            Çalışma Durumu
                          </p>
                          <Field
                            name="Active"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 w-full border-[#00000026] hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                          >
                            <option key={true} value={'true'}>
                              Aktif
                            </option>
                            <option key={false} value={'false'}>
                              Pasif
                            </option>
                          </Field>
                        </div>
                        <div>
                          <p className="text-[#7828c8] text-sm mb-[6px]">
                            C.DNSN Hesap Durumu
                          </p>
                          <Field
                            name="isMain"
                            as="select"
                            required={true}
                            className="py-2 px-3 border-2 w-full border-[#00000026] hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                          >
                            <option key={true} value={'true'}>
                              Ana Hesap
                            </option>
                            <option key={false} value={'false'}>
                              Hesap Yetkilisi
                            </option>
                          </Field>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button
                    color="secondary"
                    className="mt-6 mb-3 w-full"
                    type="submit"
                    flat
                  >
                    {insideModalType === 'addPersonel' ? (
                      <p>YETKİLİ EKLE</p>
                    ) : (
                      <p>YETKİLİ DÜZENLE</p>
                    )}
                  </Button>
                </Form>
              </Formik>
            </>
          )}

          {insideModalType === 'brandProducts' && (
            <>
              {brandProducts.length > 0 ? (
                <div>
                  <Table
                    lined
                    compact
                    shadow={false}
                    aria-label="Example table with static content"
                    css={{
                      height: 'auto',
                      minWidth: '100%'
                    }}
                  >
                    <Table.Header>
                      <Table.Column>Ürün Fotoğrafı</Table.Column>
                      <Table.Column>Ürün Adı</Table.Column>
                      <Table.Column>Ürün Kısa Adı</Table.Column>
                      <Table.Column>Ürün Açıklaması</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {brandProducts.map((product) => (
                        <Table.Row key="1">
                          <Table.Cell>
                            <div className="flex items-center justify-center w-[50px] h-[50px]">
                              <Image
                                src={`https://api.dnsn.com.tr/FileManager/DNSN/ProductPhotos/${product.ProductPhoto}`}
                                width={50}
                                height={50}
                                alt="ürün"
                                className="object-contain"
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell>{product.ProductName}</Table.Cell>
                          <Table.Cell>{product.ProductSalesName}</Table.Cell>
                          <Table.Cell>
                            {product?.ProductDetails?.length > 0 ? (
                              <p className="text-sm">
                                {product?.ProductDetail?.slice(0, 30) + '...'}
                              </p>
                            ) : (
                              <p className="text-sm">Açıklama bulunamadı.</p>
                            )}
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                </div>
              ) : (
                <div className="w-full p-4 border-2 border-dashed rounded-2xl border-[#7408a6]">
                  Markaya ait herhangi bir ürün bulunamadı!
                </div>
              )}
            </>
          )}

          {(insideModalType === 'addProduct' ||
            insideModalType === 'editProduct') && (
            <>
              <TabPanel value={productModalValue} index={0}>
                <div>
                  <p className="text-[#7408a6] font-semibold text-center text-xl mb-2">
                    {insideModalType === 'addProduct' ? (
                      <p className="text-[#7408a6] font-semibold text-center text-xl mb-2">
                        Yeni Ürün Ekle
                      </p>
                    ) : (
                      <p className="text-[#7408a6] font-semibold text-center text-xl mb-2">
                        Ürünü Düzenle
                      </p>
                    )}
                  </p>
                  <Formik
                    initialValues={
                      singleProduct
                        ? {
                            SectorId: singleProduct.SectorId,
                            ContactId: singleProduct.ContactId,
                            StatusId: singleProduct.StatusId,
                            ProductName: singleProduct.ProductName,
                            ProductSalesName: singleProduct.ProductSalesName,
                            ProductDetail: singleProduct.ProductDetail,
                            WebAddress: singleProduct.WebAddress,
                            FacebookUrl: singleProduct.FacebookUrl,
                            InstagramUrl: singleProduct.InstagramUrl,
                            LinkedInUrl: singleProduct.LinkedInUrl,
                            XUrl: singleProduct.XUrl,
                            YoutubeUrl: singleProduct.YoutubeUrl,
                            Phone: singleProduct.Phone,
                            Color: singleProduct.Color,
                            OriginalPrice: singleProduct.OriginalPrice
                          }
                        : {
                            SectorId: 0,
                            ContactId: 0,
                            StatusId: 0,
                            ProductName: '',
                            ProductSalesName: '',
                            ProductDetail: '',
                            WebAddress: '',
                            FacebookUrl: '',
                            InstagramUrl: '',
                            LinkedInUrl: '',
                            XUrl: '',
                            YoutubeUrl: '',
                            Phone: '',
                            Color: '#000',
                            OriginalPrice: ''
                          }
                    }
                    onSubmit={async (values, { setSubmitting }) => {
                      try {
                        setSubmitting(true)

                        const submitConifguration = {
                          addProduct: {
                            endpoint: '/product',
                            method: 'post'
                          },
                          editProduct: {
                            endpoint: `/product/${singleProduct?.ProductId}`,
                            method: 'put'
                          }
                        }
                        const { method, endpoint } =
                          submitConifguration[insideModalType]

                        const { data } = await axios[method](
                          `https://m.dnsn.com.tr${endpoint}`,
                          {
                            ...values,
                            StatusId: Number(values.StatusId),
                            ContactId: Number(values.ContactId),
                            BrandId: Number(singleBrand.BrandId),
                            SectorId:
                              values.SectorId == 0
                                ? null
                                : Number(values.SectorId),
                            ProductGroupId: 2
                          },
                          {
                            headers: {
                              Authorization: `Bearer ${localStorage.getItem(
                                'apiToken-v2'
                              )}`
                            }
                          }
                        )

                        if (
                          !isDataAvailable &&
                          insideModalType === 'addProduct'
                        ) {
                          toast.error('Lütfen ürün resmi yükleyiniz.')
                          setSubmitting(false)
                          return
                        }

                        if (isDataAvailable) {
                          const ProductPhoto = await postImage(
                            `/UploadProductPhoto?id=${
                              insideModalType === 'addProduct'
                                ? data.id
                                : singleProduct.ProductId
                            }`
                          )

                          await axios.put(
                            `https://m.dnsn.com.tr/product/${
                              insideModalType === 'addProduct'
                                ? data.id
                                : singleProduct.ProductId
                            }/product-photo`,
                            { photoUrl: ProductPhoto }
                          )

                          if (ProductPhoto === false) {
                            toast.error(UNEXPECTED_ERR)
                            setSubmitting(false)
                            return
                          }
                        }

                        toast.success(data.message)
                        getCustomerBrands()
                        getCustomerProducts(singleCustomer.CustomerId)
                        closeHandler2()
                      } catch (e) {
                        console.error(e)
                        toast.error(UNEXPECTED_ERR)
                      } finally {
                        setSubmitting(false)
                      }
                    }}
                  >
                    <Form>
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-4 gap-x-4 gap-y-2">
                          <Field
                            name="ProductName"
                            required={true}
                            bordered
                            label="Ürün Raf Satış Adı"
                            placeholder="Ürün Raf Satış Adı"
                            color="secondary"
                            as={Input}
                          />

                          <Field
                            name="ProductSalesName"
                            bordered
                            label="Ürün Kısa Adı"
                            placeholder="Ürün Kısa Adı"
                            color="secondary"
                            as={Input}
                          />
                          <Field
                            name="OriginalPrice"
                            bordered
                            type="number"
                            label="Orijinal Fiyatı"
                            placeholder="Ürünün orijinal fiyatı"
                            color="secondary"
                            as={Input}
                          />

                          <div className="w-full">
                            <p className="text-[#7828c8] text-sm mb-[6px]">
                              Ürün İlgili Kişi
                            </p>
                            <Field
                              name="ContactId"
                              as="select"
                              required={true}
                              className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                            >
                              <option value={0} selected hidden>
                                Seçiniz
                              </option>
                              {contacts.map((contact) => (
                                <option
                                  key={contact.ContactId}
                                  value={contact.ContactId}
                                >
                                  {contact.ContactName} / {contact.MobileNumber}{' '}
                                  / {contact.Email}
                                </option>
                              ))}
                            </Field>
                          </div>
                        </div>

                        <div className="relative border-[1px] border-solid border-[#7828c8] rounded-3xl p-4 mt-2">
                          <p className="absolute -top-3 text-sm left-3 text-[#7828c8] px-4 bg-white dark:bg-[#16181A]">
                            Ürün Sosyal Medya Bağlantıları
                          </p>
                          <div className=" grid grid-cols-3 gap-4">
                            <Field
                              name="WebAddress"
                              required={true}
                              bordered
                              label="Ürün Web Sitesi"
                              placeholder="Ürün Web Sitesi"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbWorld size={24} />}
                            />
                            <Field
                              name="FacebookUrl"
                              bordered
                              label="Facebook URL"
                              placeholder="Facebook URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandFacebook size={24} />}
                            />
                            <Field
                              name="InstagramUrl"
                              bordered
                              label="Instagram URL"
                              placeholder="Instagram URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandInstagram size={24} />}
                            />
                            <Field
                              name="YoutubeUrl"
                              bordered
                              label="YouTube URL"
                              placeholder="YouTube URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandYoutube size={24} />}
                            />

                            <Field
                              name="XUrl"
                              bordered
                              label="X URL"
                              placeholder="X URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandX size={24} />}
                            />
                            <Field
                              name="LinkedInUrl"
                              bordered
                              label="LinkedIn URL"
                              placeholder="LinkedIn URL"
                              color="secondary"
                              as={Input}
                              labelLeft={<TbBrandLinkedin size={24} />}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mt-3">
                        <div>
                          <p className="text-[#7828c8] h-[24.5px] text-sm">
                            Ürün Müşteri Hattı
                          </p>
                          <Field
                            name="Phone"
                            as={InputMask}
                            mask="(999) 999-9999"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-[14px] text-gray-800"
                          />
                        </div>

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1">
                            Ürün Durumu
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
                            <option key={1} value={1}>
                              Aktif
                            </option>
                            <option key={2} value={2}>
                              Pasif
                            </option>
                            <option key={3} value={3}>
                              Kayıp
                            </option>
                          </Field>
                        </div>

                        <div className="w-full">
                          <p className="text-[#7828c8] text-sm mb-1">
                            Ürün Sektörü
                          </p>
                          <Field
                            name="SectorId"
                            as="select"
                            className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
                          >
                            <option value={0} selected hidden>
                              Seçiniz
                            </option>
                            {sectors.map((sec) => (
                              <option key={sec.Id} value={sec.Id}>
                                {sec.Name}
                              </option>
                            ))}
                          </Field>
                        </div>
                      </div>

                      <Text>Ürün Rengi</Text>
                      <Field type="color" name="Color" />

                      <div className="flex items-center w-full my-3">
                        <Field
                          name="ProductDetail"
                          required={true}
                          bordered
                          label="Ürün Hakkında"
                          placeholder="Ürün Hakkında"
                          color="secondary"
                          as={Textarea}
                          fullWidth
                        />
                      </div>

                      <div>
                        <p className="text-[#7408a6]">Ürün Fotoğrafı</p>
                        <ImagePicker />
                      </div>

                      {modalType != 'add' && singleProduct ? (
                        <RevisionInfo info={singleProduct.$revisionInfo} />
                      ) : null}

                      <Button
                        color="secondary"
                        className="w-full -mb-5"
                        type="submit"
                        flat
                      >
                        {insideModalType === 'addProduct' ? (
                          <p>ÜRÜN EKLE</p>
                        ) : (
                          <p>ÜRÜN DÜZENLE</p>
                        )}
                      </Button>
                    </Form>
                  </Formik>
                </div>
              </TabPanel>
              <TabPanel value={productModalValue} index={1}>
                {singleProduct ? (
                  <ProductCategory productId={singleProduct.ProductId} />
                ) : (
                  'Önce ürün seçiniz.'
                )}
              </TabPanel>
              <TabPanel value={productModalValue} index={2}>
                <AdvertisementManager
                  brandId={singleProduct?.ProductId}
                  isProduct
                />
              </TabPanel>
              <TabPanel value={productModalValue} index={3}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-[#7408a6] text-lg -mt-3">
                      ÜRÜN SATIŞ MECRALARI
                    </p>
                    <span className="text-gray-400 text-[12px] mb-4">
                      <TbStarFilled size={11} className="text-[#7408a6] mr-1" />
                      Satış Mecraları ürününüzün sayfasında yer alacaktır.
                      Aşağıdaki kısımlar boş bırakıldığı takdirde DNSN Amazon,
                      Trendyol, Hepsiburada ve n11 siteleri üzerinde ürününüzün
                      ismiyle otomatik arama gerçekleştirir.
                    </span>
                  </div>
                  <Button
                    flat
                    color="secondary"
                    onClick={async () => {
                      try {
                        const { data } = await axios.post(
                          `https://m.dnsn.com.tr/product/links/${singleProduct.ProductId}`,
                          {
                            AmazonLink: amazonLink,
                            TrendyolLink: trendyolLink,
                            N11Link: n11Link,
                            HepsiburadaLink: hepsiburadaLink,
                            AlternativeLinks: altLinkArr
                          },
                          {
                            headers: {
                              Authorization: `Bearer ${localStorage.getItem(
                                'apiToken-v2'
                              )}`
                            }
                          }
                        )
                        if (data.status === 'done') {
                          toast.success(
                            'Marka satış mecraları başarıyla kaydedildi!'
                          )
                        }
                      } catch (e) {
                        toast.error(
                          'Lütfen satış bağlantılarını doğru girdiğinizden emin olun'
                        )
                      }
                    }}
                  >
                    <FiSave className="mr-2" size={22} />
                    Bağlantıları Kaydet
                  </Button>
                </div>
                <div className="sale-links">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/amazon-logo.png"
                          width={100}
                          height={100}
                          alt="amazon"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="Amazon Satış Bağlantısı"
                        placeholder="Amazon Satış Bağlantısı"
                        value={amazonLink}
                        onChange={(e) => setAmazonLink(e.target.value)}
                        fullWidth
                      />
                    </div>
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/trendyol-logo.png"
                          width={100}
                          height={100}
                          alt="trendyol"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="Trendyol Satış Bağlantısı"
                        placeholder="Trendyol Satış Bağlantısı"
                        value={trendyolLink}
                        onChange={(e) => setTrendyolLink(e.target.value)}
                        fullWidth
                      />
                    </div>
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/hepsiburada-logo.png"
                          width={100}
                          height={100}
                          alt="hepsiburada"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="Hepsiburada Satış Bağlantısı"
                        placeholder="Hepsiburada Satış Bağlantısı"
                        value={hepsiburadaLink}
                        onChange={(e) => setHepsiburadaLink(e.target.value)}
                        fullWidth
                      />
                    </div>
                    <div className="flex flex-row gap-6">
                      <div className="w-[100px] h-[100px]">
                        <Image
                          src="/images/n11-logo.png"
                          width={100}
                          height={100}
                          alt="n11"
                          className="object-contain"
                        />
                      </div>
                      <Input
                        bordered
                        color="secondary"
                        label="n11 Satış Bağlantısı"
                        placeholder="n11 Satış Bağlantısı"
                        value={n11Link}
                        onChange={(e) => setN11Link(e.target.value)}
                        fullWidth
                      />
                    </div>
                  </div>
                  <div className="mt-1 w-full flex flex-col">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        const optionValue = altLink.trim()
                        console.log(optionValue, altLink)
                        if (
                          !optionValue ||
                          altLinkArr.includes(optionValue) ||
                          !platformName
                        ) {
                          return
                        }
                        setAltLinkArr((prevOptions) => [
                          ...prevOptions,
                          { PlatformName: platformName, Url: optionValue }
                        ])
                        setAltLink('')
                        setPlatformName('')
                      }}
                      className="flex items-center justify-between gap-3"
                    >
                      <Input
                        label="Platform Adı"
                        fullWidth
                        placeholder="Platform adını girin."
                        bordered
                        color="secondary"
                        value={platformName}
                        onChange={(e) => setPlatformName(e.target.value)}
                      />
                      <Input
                        label="Alternatif Satış Bağlantısı"
                        fullWidth
                        placeholder="Satış Bağlantısı girin."
                        bordered
                        color="secondary"
                        value={altLink}
                        onChange={(e) => setAltLink(e.target.value)}
                      />
                      <Button
                        className="p-2 mt-6"
                        auto
                        ghost
                        color="secondary"
                        type="submit"
                      >
                        <TbPlus size={22} />
                      </Button>
                    </form>

                    <div className="px-4 mt-3">
                      {altLinkArr.map((item) => (
                        <div
                          key={item.PlatformName}
                          className="flex justify-between"
                        >
                          <p className="text-sm font-semibold">
                            {limitString(item.PlatformName)}
                          </p>
                          <p className="text-sm">
                            {item.Url.substring(0, 20) + '...'}
                          </p>
                          <TbTrash
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() =>
                              setAltLinkArr((prevOptions) =>
                                prevOptions.filter(
                                  (option) => option.text !== item.text
                                )
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabPanel>
              <TabPanel value={productModalValue} index={4}>
                <>
                  <div className="flex justify-between items-center">
                    <p className="text-[#7408a6] font-semibold">
                      Ürün STK İşbirlikleri
                    </p>
                    <Button
                      icon={<PiHandshake size={20} fill="currentColor" />}
                      color="secondary"
                      flat
                      onClick={() => {
                        setVisible3(true)
                      }}
                    >
                      STK İşbirliği Ekle
                    </Button>
                  </div>
                  <Modal
                    width="800px"
                    closeButton
                    aria-labelledby="modal-title"
                    open={visible3}
                    onClose={closeHandler3}
                  >
                    <Modal.Header>
                      <p className="text-[#7408a6] font-semibold text-xl">
                        STK İşbirliği Ekle
                      </p>
                    </Modal.Header>
                    <Modal.Body>
                      <p className="text-[#7408a6] -mb-1 ml-1">STK</p>
                      <select
                        onChange={(e) => setCollabSTK(e.target.value)}
                        name="cars"
                        id="cars"
                        className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800 mt-2"
                      >
                        <option value={0} selected hidden>
                          STK Seçiniz
                        </option>

                        {STKs.map((stk) => (
                          <option key={stk.STKid} value={stk.STKid}>
                            <div className="flex flex-row gap-2">
                              {stk.STKShortName} - {stk.STKName}
                            </div>
                          </option>
                        ))}
                      </select>
                    </Modal.Body>
                    <Modal.Footer>
                      <Button
                        flat
                        color="secondary"
                        className="w-full -mt-2"
                        onClick={addProductSTKCollab}
                      >
                        İŞBİRLİĞİ EKLE
                      </Button>
                    </Modal.Footer>
                  </Modal>

                  <Modal
                    closeButton
                    aria-labelledby="modal-title"
                    open={visible4}
                    onClose={closeHandler4}
                  >
                    <Modal.Header>
                      <p className="text-[#7408a6] font-semibold text-xl">
                        Ürün STK İşbirliği Kaldır
                      </p>
                    </Modal.Header>
                    <Modal.Body>
                      <p className="text-center">
                        Ürün ile olan STK İşbirliğini kaldırmak istediğinize
                        emin misiniz?
                      </p>
                    </Modal.Body>
                    <Modal.Footer>
                      <Button
                        flat
                        color="secondary"
                        className="w-full -mt-2"
                        onClick={removeCollabSTK}
                      >
                        İŞBİRLİĞİ KALDIR
                      </Button>
                    </Modal.Footer>
                  </Modal>

                  {productSTKs.length > 0 ? (
                    <>
                      <Table
                        lined
                        compact
                        shadow={false}
                        aria-label="Example table with static content"
                        css={{
                          height: 'auto',
                          minWidth: '100%'
                        }}
                      >
                        <Table.Header>
                          <Table.Column>STK Logo</Table.Column>
                          <Table.Column>STK Adı</Table.Column>
                          <Table.Column>STK Kısa Adı</Table.Column>
                          <Table.Column align="center">Aksiyon</Table.Column>
                        </Table.Header>
                        <Table.Body>
                          {productSTKs.map((stk) => (
                            <Table.Row key={stk.STKid}>
                              <Table.Cell>
                                <div className="flex items-center justify-center w-[50px] h-[50px]">
                                  <Image
                                    src={`https://api.dnsn.com.tr/FileManager/DNSN/STKPhotos/${stk.STKLogo}`}
                                    width={50}
                                    height={50}
                                    alt="ürün"
                                    className="object-contain"
                                  />
                                </div>
                              </Table.Cell>
                              <Table.Cell>{stk.STKName}</Table.Cell>
                              <Table.Cell>{stk.STKShortName}</Table.Cell>
                              <Table.Cell>
                                <div className="flex items-center justify-center">
                                  <Tooltip content="Sil" color="secondary">
                                    <TbTrash
                                      onClick={() => {
                                        setVisible4(true)
                                        setDeleteCollabSTK(stk.CollaborationId)
                                      }}
                                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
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
                          rowsPerPage={5}
                          onPageChange={(page) => console.log({ page })}
                        />
                      </Table>
                    </>
                  ) : (
                    <div className="border-dashed border-2 mt-3 border-[#7408a6] rounded-2xl p-8">
                      <p className="text-center font-semibold">
                        Ürüne ait herhangi bir STK İşbirliği bulunamadı!
                      </p>
                    </div>
                  )}
                </>
              </TabPanel>
              <TabPanel value={productModalValue} index={5}>
                {promotionProps ? (
                  <>
                    <p className="w-full text-center font-semibold text-xl mb-6 text-[#7408a6]">
                      Deneme Ürün Özellikleri
                    </p>
                    <Formik
                      initialValues={{
                        PackagingMaterialId: promotionProps
                          ? promotionProps.PackagingMaterialId
                          : 0,
                        WrappageFormId: promotionProps
                          ? promotionProps.WrappageFormId
                          : 0,
                        ProductWeight: promotionProps
                          ? promotionProps.ProductWeight
                          : 0,
                        ProductHeight: promotionProps
                          ? promotionProps.ProductHeight
                          : 0,
                        ProductWidth: promotionProps
                          ? promotionProps.ProductWidth
                          : 0,
                        ProductLength: promotionProps
                          ? promotionProps.ProductLength
                          : 0
                      }}
                      onSubmit={async (values) => {
                        let ProductPhotoUrl
                        if (!promotionImage && !promotionProps) {
                          toast.error('Lütfen bir resim yükleyin!')
                          return
                        }

                        if (promotionProps) {
                          ProductPhotoUrl = promotionProps.ProductPhotoUrl
                        }

                        if (promotionImage) {
                          ProductPhotoUrl = await handleImageSubmit(
                            promotionImage
                          )
                        }

                        const requestBody = {
                          ...values,
                          ProductPhotoUrl,
                          PackagingMaterialId: Number(
                            values.PackagingMaterialId
                          ),
                          WrappageFormId: Number(values.WrappageFormId)
                        }

                        await axios.put(
                          `https://m.dnsn.com.tr/product/promotion/props/${singleProduct.ProductId}`,
                          requestBody
                        )
                        toast.success('Değişiklikler başarıyla kaydedildi!')
                      }}
                    >
                      {({ values }) => (
                        <Form>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="w-full">
                              <p className="text-[#7828c8] text-sm mb-1">
                                Ürün Ambalaj Malzemesi
                              </p>
                              <Field
                                name="PackagingMaterialId"
                                as="select"
                                required={true}
                                className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
                              >
                                <option key={0} value={0} selected hidden>
                                  Seçiniz
                                </option>
                                {triedOps &&
                                  triedOps.PACKAGING_MATERIAL.map(
                                    (pmaterial) => (
                                      <option
                                        key={pmaterial.MaterialId}
                                        value={pmaterial.MaterialId}
                                      >
                                        {pmaterial.PackagingMaterial}
                                      </option>
                                    )
                                  )}
                              </Field>
                            </div>

                            <div className="w-full">
                              <p className="text-[#7828c8] text-sm mb-1">
                                Ürün Ambalaj Formu
                              </p>
                              <Field
                                name="WrappageFormId"
                                as="select"
                                required={true}
                                className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-500"
                              >
                                <option key={0} value={0} selected hidden>
                                  Seçiniz
                                </option>
                                {triedOps &&
                                  triedOps.WRAPPAGE_FORMS.map((wform) => (
                                    <option
                                      key={wform.WrappageFormId}
                                      value={wform.WrappageFormId}
                                    >
                                      {wform.WrappageForm}
                                    </option>
                                  ))}
                              </Field>
                            </div>

                            <div className="flex items-center justify-center">
                              <p className="text-[#7408a6] font-semibold text-xl">
                                Desi :
                              </p>
                              <p className="ml-2 font-semibold text-xl">
                                {(
                                  (values.ProductWidth *
                                    values.ProductHeight *
                                    values.ProductLength) /
                                  3000
                                ).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-4 gap-4 mt-3 mb-4">
                            <Field
                              name="ProductWeight"
                              required={true}
                              bordered
                              label="Ürün Ağırlığı"
                              placeholder="Ürün Ağırlığı"
                              type="number"
                              color="secondary"
                              as={Input}
                            />

                            <Field
                              name="ProductLength"
                              required={true}
                              bordered
                              label="Ürün Uzunluğu"
                              placeholder="Ürün Uzunluğu"
                              type="number"
                              color="secondary"
                              as={Input}
                            />

                            <Field
                              name="ProductWidth"
                              required={true}
                              bordered
                              label="Ürün Genişliği"
                              placeholder="Ürün Genişliği"
                              type="number"
                              color="secondary"
                              as={Input}
                            />

                            <Field
                              name="ProductHeight"
                              required={true}
                              bordered
                              label="Ürün Yüksekliği"
                              placeholder="Ürün Yüksekliği"
                              type="number"
                              color="secondary"
                              as={Input}
                            />
                          </div>

                          <input
                            type="file"
                            onChange={handleFileChange}
                            accept=".png, .jpg, .jpeg"
                          />

                          {(promotionImageSrc || promotionProps) && (
                            <Image
                              src={
                                promotionImageSrc.length > 0
                                  ? promotionImageSrc
                                  : promotionProps.ProductPhotoUrl
                              }
                              width={300}
                              height={300}
                              alt="img_preview"
                            />
                          )}

                          <Button
                            color="secondary"
                            className="mt-6 -mb-5 w-full"
                            type="submit"
                            flat
                          >
                            KAYDET
                          </Button>
                        </Form>
                      )}
                    </Formik>
                  </>
                ) : (
                  <Text>Lütfen bekleyin..</Text>
                )}
              </TabPanel>
              <TabPanel value={productModalValue} index={6}>
                <Modal
                  width="500px"
                  closeButton
                  aria-labelledby="modal-title"
                  open={visible5}
                  onClose={closeHandler5}
                >
                  <Modal.Header>
                    <p className="text-[#7408a6] font-semibold text-xl">
                      {surveyQuestionAction === 'add'
                        ? 'Değerlendirme Sorusu Ekle'
                        : 'Değerlendirme Sorusunu Düzenle'}
                    </p>
                  </Modal.Header>
                  <Modal.Body>
                    <Input
                      className="mb-2"
                      bordered
                      label="Soru"
                      color="secondary"
                      placeholder="Soru belirleyin."
                      value={surveyQuestion}
                      onChange={(e) => setSurveyQuestion(e.target.value)}
                    />
                    <div>
                      <hr />
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                      <div className="mt-1 w-full flex flex-col">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            const optionValue = optionText.trim()
                            if (
                              !optionValue ||
                              brandSurveyOptions.includes(optionValue)
                            ) {
                              return
                            }
                            setBrandSurveyOptions((prevOptions) => [
                              ...prevOptions,
                              { text: optionValue }
                            ])
                            setOptionText('')
                          }}
                          className="flex items-center justify-between gap-3"
                        >
                          <Input
                            label="Seçenek"
                            fullWidth
                            placeholder="Seçenek girin."
                            bordered
                            color="secondary"
                            value={optionText}
                            onChange={(e) => setOptionText(e.target.value)}
                          />
                          <Button
                            className="p-2 mt-6"
                            auto
                            ghost
                            color="secondary"
                            type="submit"
                          >
                            <TbPlus size={22} />
                          </Button>
                        </form>

                        <div className="px-4 mt-3">
                          {brandSurveyOptions.map((item) => (
                            <div
                              key={item.text}
                              className="flex justify-between"
                            >
                              <p className="text-sm">{item.text}</p>
                              <TbTrash
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                onClick={() =>
                                  setBrandSurveyOptions((prevOptions) =>
                                    prevOptions.filter(
                                      (option) => option.text !== item.text
                                    )
                                  )
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col">
                        <p className="text-[#7408a6] font-semibold mr-2 text-xs my-2 whitespace-nowrap">
                          Soru Durumu:
                        </p>
                        <div className="flex items-center justify-center">
                          <Switch
                            color="secondary"
                            checked={questionActivity}
                            onChange={() => {
                              console.log(questionActivity)
                              setQuestionActivity(!questionActivity)
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button
                      flat
                      color="secondary"
                      className="w-full -mt-2"
                      onClick={
                        surveyQuestionAction === 'add'
                          ? addProductSurveyQuestion
                          : editSurveyQuestion
                      }
                    >
                      {surveyQuestionAction === 'add'
                        ? 'SORUYU EKLE'
                        : 'SORUYU DÜZENLE'}
                    </Button>
                  </Modal.Footer>
                </Modal>
                <Modal
                  closeButton
                  aria-labelledby="modal-title"
                  open={visible4}
                  onClose={closeHandler4}
                >
                  <Modal.Header>
                    <p className="text-[#7408a6] font-semibold text-xl">
                      Değerlendirme Sorusu Kaldır
                    </p>
                  </Modal.Header>
                  <Modal.Body>
                    <p className="text-center">
                      Ürüne eklenen Değerlendirme Sorusunu kaldırmak
                      istediğinize emin misiniz?
                    </p>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button
                      flat
                      color="secondary"
                      className="w-full -mt-2"
                      onClick={removeSurveyQuestion}
                    >
                      SORUYU KALDIR
                    </Button>
                  </Modal.Footer>
                </Modal>
                <div className="flex justify-between items-center">
                  <p className="text-[#7408a6] font-semibold">
                    Ürün Değerlendirme Soruları
                  </p>
                  <Button
                    color="secondary"
                    flat
                    onClick={() => {
                      setSurveyQuestionAction('add')
                      setVisible5(true)
                    }}
                  >
                    <TbQuestionMark size={20} />
                    Değerlendirme Sorusu Ekle
                  </Button>
                </div>
                {productSurveyQues.length > 0 ? (
                  <>
                    <Table
                      shadow={false}
                      css={{
                        height: 'auto',
                        minWidth: '100%'
                      }}
                    >
                      <Table.Header>
                        <Table.Column>Değerlendirme Sorusu</Table.Column>
                        <Table.Column>Soru Durumu</Table.Column>
                        <Table.Column align="center">Aksiyon</Table.Column>
                      </Table.Header>
                      <Table.Body>
                        {productSurveyQues.map((sq) => (
                          <Table.Row key={sq.SurveyQuestionId}>
                            <Table.Cell>{sq.Question}</Table.Cell>
                            <Table.Cell>
                              {sq.IsActive === true ? (
                                <Badge color="success" variant="flat">
                                  Aktif
                                </Badge>
                              ) : (
                                <Badge color="error" variant="flat">
                                  Pasif
                                </Badge>
                              )}
                            </Table.Cell>
                            <Table.Cell>
                              <div className="flex flex-row gap-5 items-center justify-center">
                                <Tooltip content="Düzenle" color="secondary">
                                  <FiEdit2
                                    onClick={() => {
                                      setSurveyQuestionAction('edit')
                                      setVisible5(true)
                                      setDeleteSurveyQuestion(
                                        sq.SurveyQuestionId
                                      )
                                      setQuestionActivity(sq.IsActive)
                                      setSurveyQuestion(sq.Question)
                                      setBrandSurveyOptions(sq.Options)
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                  />
                                </Tooltip>

                                <Tooltip content="Sil" color="secondary">
                                  <TbTrash
                                    onClick={() => {
                                      setVisible4(true)
                                      setDeleteSurveyQuestion(
                                        sq.SurveyQuestionId
                                      )
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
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
                        rowsPerPage={5}
                        onPageChange={(page) => console.log({ page })}
                      />
                    </Table>
                  </>
                ) : (
                  <div className="border-dashed border-2 mt-3 border-[#7408a6] rounded-2xl p-8">
                    <p className="text-center font-semibold">
                      Ürüne ait herhangi bir Değerlendirme Sorusu bulunamadı!
                    </p>
                  </div>
                )}
              </TabPanel>
            </>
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
                <Tab
                  label="Kurumsal Bilgiler"
                  onClick={() => {
                    if (singleCustomer.Base64Logo) {
                      setPreviewMode(singleCustomer.Base64Logo)
                    }
                  }}
                />
                <Tab
                  label="Yetkililer"
                  disabled={editCustomerId === null}
                  onClick={() => getCustomerPersonels()}
                />
                <Tab
                  label="Marka Bilgileri"
                  disabled={editCustomerId === null}
                  onClick={() => getCustomerBrands()}
                />
                <Tab
                  label="Lokasyon Bilgileri"
                  disabled={editCustomerId === null}
                  onClick={() => getCustomerLocations()}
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
                validationSchema={customerValidationSchema}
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
                        Base64Logo: isDataAvailable
                          ? base64url
                          : singleCustomer.Base64Logo
                      },
                      {
                        headers: {
                          Authorization: `Bearer ${localStorage.getItem(
                            'apiToken-v2'
                          )}`
                        }
                      }
                    )

                    toast.success(data.message)
                    window.location.reload()
                  } catch (e) {
                    console.error(e)
                  } finally {
                    setSubmitting(false)
                  }
                }}
              >
                {({ isSubmitting, values }) => (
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
                        <div className="relative">
                          <Field
                            required={true}
                            bordered
                            name="AddressNumber"
                            label="Adres Numarası"
                            placeholder="Adres Numarası"
                            color="secondary"
                            as={Input}
                          />
                          <p className="absolute text-[10px] font-semibold text-gray-400">
                            - Blok No, Apartman No vb. giriniz.
                          </p>
                        </div>
                        <div className="relative">
                          <Field
                            required={true}
                            name="AddressPart"
                            label="Adres Açıklaması"
                            placeholder="Adres Açıklaması"
                            color="secondary"
                            as={Input}
                            bordered
                          />
                          <p className="absolute text-[10px] font-semibold text-gray-400">
                            - Bina Adı vb. tamamlayıcı bilgileri giriniz.
                          </p>
                        </div>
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
                          <small className="text-red-500">
                            <ErrorMessage name="Phone1" />
                          </small>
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
                    <ImagePicker imageType="Logo" />

                    {modalType !== 'add' && (
                      <div className="grid grid-cols-2 gap-3 items-start">
                        <div className="grid grid-cols-2 gap-3 items-start text-[#7408a6]">
                          <p>
                            <div>
                              <p className="text-center font-semibold border-b border-solid rounded-xl border-[#7408a6]">
                                Potansiyel Müşteri Kayıt
                              </p>
                              <p className="text-center py-2">
                                {singleCustomer?.PotentialCustomerRecordDate ? (
                                  <p className="text-center py-2">
                                    {new Date(
                                      singleCustomer.PotentialCustomerRecordDate
                                    ).toLocaleString('tr-TR')}
                                  </p>
                                ) : (
                                  'Potansiyel Müşteri Sicil kaydına ulaşılamıyor.'
                                )}
                              </p>
                            </div>
                          </p>
                          <p>
                            <div>
                              <p className="text-center font-semibold border-b border-solid rounded-xl border-[#7408a6]">
                                Aday Müşteri Kayıt
                              </p>
                              <p className="text-center py-2">
                                {singleCustomer?.CandidateCustomerDate ? (
                                  <p className="text-center py-2">
                                    {new Date(
                                      singleCustomer.CandidateCustomerDate
                                    ).toLocaleString('tr-TR')}
                                  </p>
                                ) : (
                                  'Henüz Aday Müşteri Sicil Girişi yapılmadı.'
                                )}
                              </p>
                            </div>
                          </p>
                        </div>
                        {modalType != 'add' && singleCustomer ? (
                          <RevisionInfo info={singleCustomer.$revisionInfo} />
                        ) : null}
                      </div>
                    )}

                    <Button
                      color="secondary"
                      className="mt-3 -mb-5"
                      type="submit"
                      disabled={isSubmitting}
                      flat
                    >
                      {modalType === 'add' ? (
                        <p>MÜŞTERİ EKLE</p>
                      ) : (
                        <p>MÜŞTERİYİ DÜZENLE</p>
                      )}
                    </Button>
                  </Form>
                )}
              </Formik>
            </TabPanel>

            <TabPanel value={value} index={2}>
              <div className="flex items-center justify-between">
                {singleCustomer.CustomerCode ? (
                  <>
                    <div className="text-[#7408a6]">
                      <b>{singleCustomer.CustomerCode}</b> /{' '}
                      {singleCustomer.CustomerName} /{' '}
                      {singleCustomer.CustomerShortName}
                    </div>
                  </>
                ) : (
                  <p className="text-[#ff4800] font-semibold">
                    Henüz Müşteri oluşturulmadı.
                  </p>
                )}
                <Button
                  icon={<BsShop size={20} fill="currentColor" />}
                  color="secondary"
                  flat
                  onClick={() => {
                    setInsideModalType('addBrand')
                    setVisible2(true)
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
                  <Table.Column align="center">Marka Durumu</Table.Column>
                  <Table.Column align="center">Stok Durumu</Table.Column>
                  <Table.Column align="center">Aksiyonlar</Table.Column>
                </Table.Header>
                <Table.Body>
                  {brands.map((brand) => (
                    <Table.Row key={brand.Id}>
                      <Table.Cell>
                        <div className="text-sm text-center font-semibold text-[#7408a6]">
                          {brand.BrandCode
                            ? brand.BrandCode
                            : 'Henüz Oluşturulmadı.'}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.ContactName}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.BrandName}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.CustomerRepresentativeName}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.SalesRepresentativeName}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        {brand.StatusId === 1 && (
                          <div className="text-sm text-center">
                            <Badge color="success" variant="flat">
                              Çalışıyor
                            </Badge>
                          </div>
                        )}
                        {brand.StatusId === 2 && (
                          <div className="text-sm text-center">
                            <Badge color="error" variant="flat">
                              Çalışmıyor
                            </Badge>
                          </div>
                        )}
                        {brand.StatusId === 3 && (
                          <div className="text-sm text-center">
                            <Badge color="warning" variant="flat">
                              Pasif
                            </Badge>
                          </div>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-sm text-center">
                          {brand.Stock ? brand.Stock : 0}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          <div
                            className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip content="Ürünler" color="secondary">
                              <TbShoppingBag
                                onClick={() => {
                                  setInsideModalType('brandProducts')
                                  getBrandProducts(brand.BrandId)
                                  setVisible2(true)
                                }}
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-purple-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>

                            <Tooltip content="Düzenle" color="primary">
                              <FiEdit2
                                onClick={() => {
                                  setSingleBrand(brand)
                                  if (brand.BrandPhoto) {
                                    setPreviewMode(brand.BrandPhoto)
                                  }
                                  setInsideModalType('editBrand')
                                  setVisible2(true)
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
                {brands.length > 10 && (
                  <Table.Pagination
                    rounded
                    color="secondary"
                    align="center"
                    rowsPerPage={10}
                    onPageChange={(page) => console.log({ page })}
                  />
                )}
              </Table>
            </TabPanel>

            <TabPanel value={value} index={1}>
              <Modal
                closeButton
                aria-labelledby="modal-title"
                open={visible6}
                onClose={closeHandler6}
              >
                <Modal.Header>
                  {deleteModalType === 'deletePersonel' ? (
                    <p className="text-[#7408a6] text-lg font-semibold">
                      Yetkili Kaldır
                    </p>
                  ) : (
                    <p className="text-[#7408a6] text-lg font-semibold">
                      Lokasyon Kaldır
                    </p>
                  )}
                </Modal.Header>
                <Modal.Body>
                  {deleteModalType === 'deletePersonel' ? (
                    <p className="font-semibold">
                      DNSN Sistemine eklediğiniz yetkiliyi kaldırmak
                      istediğinizden emin misiniz?
                    </p>
                  ) : (
                    <p className="font-semibold">
                      DNSN Sistemine eklediğiniz lokasyonu kaldırmak
                      istediğinizden emin misiniz?
                    </p>
                  )}
                </Modal.Body>
                <Modal.Footer>
                  {deleteModalType === 'deletePersonel' ? (
                    <Button flat color="secondary" onClick={deleteCustomerUser}>
                      YETKİLİYİ KALDIR
                    </Button>
                  ) : (
                    <Button flat color="secondary">
                      LOKASYONU KALDIR
                    </Button>
                  )}
                </Modal.Footer>
              </Modal>
              <div className="flex items-center justify-between">
                <div className="text-[#7408a6]">
                  <b>{singleCustomer.CustomerCode}</b> /{' '}
                  {singleCustomer.CustomerName} /{' '}
                  {singleCustomer.CustomerShortName}
                </div>
                <Button
                  icon={<TbUserPlus size={20} />}
                  color="secondary"
                  flat
                  onClick={() => {
                    reset()
                    setVisible2(true)
                    setInsideModalType('addPersonel')
                  }}
                >
                  Yetkili Ekle
                </Button>
              </div>
              {personels.length > 0 ? (
                <>
                  <Table
                    className="mt-3"
                    aria-label="Example table with static content"
                    css={{
                      height: 'auto',
                      minWidth: '100%'
                    }}
                  >
                    <Table.Header>
                      <Table.Column>Kullanıcı Adı</Table.Column>
                      <Table.Column>Yetkili İsmi</Table.Column>
                      <Table.Column>E-Posta Adresi</Table.Column>
                      <Table.Column>Telefon Numarası</Table.Column>
                      <Table.Column>Dahili Numarası</Table.Column>
                      <Table.Column>Durum</Table.Column>
                      <Table.Column align="center">Hesap Tipi</Table.Column>
                      <Table.Column align="center">Aksiyonlar</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {personels.map((personel, i) => (
                        <Table.Row key={i}>
                          <Table.Cell>
                            <div className="text-[#7408a6] font-semibold">
                              {personel.UserCode}
                            </div>
                          </Table.Cell>
                          <Table.Cell>{personel.Name}</Table.Cell>
                          <Table.Cell>{personel.Email}</Table.Cell>
                          <Table.Cell>{personel.MobilePhone}</Table.Cell>
                          <Table.Cell>{personel.InternalNumber}</Table.Cell>
                          <Table.Cell>
                            {personel.Active === true ? (
                              <div className="text-sm">
                                <Badge color="success" variant="flat">
                                  Aktif
                                </Badge>
                              </div>
                            ) : (
                              <div className="text-sm">
                                <Badge color="error" variant="flat">
                                  Pasif
                                </Badge>
                              </div>
                            )}
                          </Table.Cell>
                          <Table.Cell>
                            {personel.isMain === true ? (
                              <div className="text-sm flex items-center justify-center">
                                <Badge color="warning" variant="flat">
                                  Ana Hesap
                                </Badge>
                              </div>
                            ) : (
                              <div className="text-sm flex items-center justify-center">
                                <Badge color="secondary" variant="flat">
                                  Yetkili Hesap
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
                                      reset()
                                      setVisible2(true)
                                      setSinglePersonel(personel)
                                      setInsideModalType('editPersonel')
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                  />
                                </Tooltip>
                                <Tooltip content="Sil" color="secondary">
                                  <TbTrash
                                    onClick={() => {
                                      reset()
                                      setVisible6(true)
                                      setSinglePersonel(personel)
                                      setDeleteModalType('deletePersonel')
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                  />
                                </Tooltip>
                              </div>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                </>
              ) : (
                <div className="text-center p-6 border-dashed border-2 rounded-2xl border-[#7408a6] mt-3">
                  <p className="font-semibold text-lg ">
                    Müşteriye ait herhangi bir yetkili bulunamadı!
                  </p>
                </div>
              )}
            </TabPanel>

            <TabPanel value={value} index={3}>
              <Modal
                closeButton
                aria-labelledby="modal-title"
                open={visible6}
                onClose={closeHandler6}
              >
                <Modal.Header>
                  {deleteModalType === 'deletePersonel' ? (
                    <p className="text-[#7408a6] text-lg font-semibold">
                      Yetkili Kaldır
                    </p>
                  ) : (
                    <p className="text-[#7408a6] text-lg font-semibold">
                      Lokasyon Kaldır
                    </p>
                  )}
                </Modal.Header>
                <Modal.Body>
                  {deleteModalType === 'deletePersonel' ? (
                    <p className="font-semibold">
                      DNSN Sistemine eklediğiniz yetkiliyi kaldırmak
                      istediğinizden emin misiniz?
                    </p>
                  ) : (
                    <p className="font-semibold">
                      DNSN Sistemine eklediğiniz lokasyonu kaldırmak
                      istediğinizden emin misiniz?
                    </p>
                  )}
                </Modal.Body>
                <Modal.Footer>
                  {deleteModalType === 'deletePersonel' ? (
                    <Button flat color="secondary" onClick={deleteCustomerUser}>
                      YETKİLİYİ KALDIR
                    </Button>
                  ) : (
                    <Button flat color="secondary" onClick={deleteLocation}>
                      LOKASYONU KALDIR
                    </Button>
                  )}
                </Modal.Footer>
              </Modal>
              <div className="flex items-center justify-between">
                <div className="text-[#7408a6]">
                  <b>{singleCustomer.CustomerCode}</b> /{' '}
                  {singleCustomer.CustomerName} /{' '}
                  {singleCustomer.CustomerShortName}
                </div>
                <Button
                  icon={<TbUserPlus size={20} />}
                  color="secondary"
                  flat
                  onClick={() => {
                    reset()
                    setVisible2(true)
                    setInsideModalType('addLocation')
                  }}
                >
                  Lokasyon Ekle
                </Button>
              </div>
              {locations.length > 0 ? (
                <>
                  <Table
                    className="mt-3"
                    aria-label="Example table with static content"
                    css={{
                      height: 'auto',
                      minWidth: '100%'
                    }}
                  >
                    <Table.Header>
                      <Table.Column>Lokasyon Adı</Table.Column>
                      <Table.Column>Adres Açıklaması</Table.Column>
                      <Table.Column>Telefon Numarası</Table.Column>
                      <Table.Column>Durum</Table.Column>
                      <Table.Column align="center">Aksiyonlar</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {locations.map((location, i) => (
                        <Table.Row key={i}>
                          <Table.Cell>{location.Name}</Table.Cell>
                          <Table.Cell>{location.Address}</Table.Cell>
                          <Table.Cell>{location.Phone}</Table.Cell>
                          <Table.Cell>
                            {location.Active === true ? (
                              <div className="text-sm">
                                <Badge color="success" variant="flat">
                                  Aktif
                                </Badge>
                              </div>
                            ) : (
                              <div className="text-sm">
                                <Badge color="error" variant="flat">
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
                                      reset()
                                      setLocCityId(location.CityId)
                                      setLocTownId(location.TownId)
                                      setLocDistrictId(location.DistrictId)
                                      setLocStreetId(location.StreetId)
                                      setSingleLocation(location)
                                      setVisible2(true)
                                      setInsideModalType('editLocation')
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                                  />
                                </Tooltip>

                                <Tooltip content="Sil" color="secondary">
                                  <TbTrash
                                    onClick={() => {
                                      reset()
                                      setSingleLocation(location)
                                      setVisible6(true)
                                      setDeleteModalType('deleteLocation')
                                    }}
                                    className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                  />
                                </Tooltip>
                              </div>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                </>
              ) : (
                <div className="text-center p-6 border-dashed border-2 rounded-2xl border-[#7408a6] mt-3">
                  <p className="font-semibold text-lg">
                    Müşteriye ait herhangi bir lokasyon bulunamadı!
                  </p>
                </div>
              )}
            </TabPanel>

            <TabPanel value={value} index={4}>
              <StockCards customerId={singleCustomer.CustomerId} />
            </TabPanel>

            <TabPanel value={value} index={5}></TabPanel>

            <TabPanel value={value} index={6}></TabPanel>

            <TabPanel value={value} index={7}></TabPanel>
          </Modal.Body>
        </Modal>

        <CustomerTable
          onRowEdit={(item) => {
            if (item.Base64Logo) {
              setPreviewMode(item.Base64Logo)
            }
            setCityId(item.CityId)
            setTownId(item.TownId)
            setDistrictId(item.DistrictId)
            setStreetId(item.StreetId)
            setVisible(true)
            setModalType('edit')
            setSingleCustomer(item)
            getCustomerContacts(item.CustomerId)
            setEditCustomerId(item.CustomerId)
          }}
        />
      </Container>
    </>
  )
}

export default CustomerManagement
