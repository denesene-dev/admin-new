import * as React from 'react'
import axios from 'axios'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Input, Modal, Table, Tooltip } from '@nextui-org/react'
import { RiSurveyLine } from 'react-icons/ri'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import {
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select
} from '@mui/material'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { hideSidebar } from '@/components/modals/helpers'
import { apiUrl, checkCookie, findAuthToken, manipulateURL } from '@/utils'
import { toast } from 'react-toastify'
import { useImageStore } from '@/store'
import ImagePicker from '@/components/custom/ImagePicker'
import Link from 'next/link'

export const getServerSideProps = async (ctx) => {
  await checkCookie(ctx);
  return { props: {} }; 
}

String.prototype.textLimit = function (maxLen = 24) {
  const val = this.trim()
  const len = val.length

  if (len === 0) {
    return 'Belirtilmedi'
  }

  if (len - 3 > maxLen) {
    return val.slice(0, maxLen) + '...'
  }

  return this
}

const checkString = (val) => {
  if (val === null || typeof val === 'undefined') return 'Belirtilmedi.'

  if (typeof val === 'string') return val.textLimit()

  return val
}

export default function MarkaAnketleri() {
  const [surveys, setSurveys] = React.useState([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [visible, setVisible] = React.useState(false)
  const [customers, setCustomers] = React.useState([])
  const [brands, setBrands] = React.useState([])
  const [selectedCustomer, setSelectedCustomer] = React.useState(null)
  const [selectedBrand, setSelectedBrand] = React.useState(null)
  const [isError, setIsError] = React.useState(false)
  const [brandHeaderName, setBrandHeaderName] = React.useState('')
  const [screenHeaderName, setScreenHeaderName] = React.useState('')
  const [totalScore, setTotalScore] = React.useState('')
  const [submissionType, setSubmissionType] = React.useState(null)
  const [surveyId, setSurveyId] = React.useState('')
  const [token] = findAuthToken()

  const { isDataAvailable, postImage, setPreviewMode, reset } = useImageStore()

  const handler = () => {
    setVisible(true)
    setSubmissionType('new_survey')
  }

  const closeHandler = () => {
    setVisible(false)
    setBrands([])
    setSelectedCustomer(null)
    setSelectedBrand(null)
    setIsError(false)
    setBrandHeaderName('')
    setScreenHeaderName('')
    setTotalScore('')
    setSubmissionType(null)
    setSurveyId('')
    reset()
  }

  const sendRequest = React.useCallback(async (signal) => {
    const { data } = await axios.get(
      apiUrl('/GetServeyQuestionHeaders?InterestTypeId=3'),
      { signal }
    )

    setSurveys(data)
    setIsLoading(false)
  }, [])

  React.useEffect(() => {
    const controller = new AbortController()

    sendRequest(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  React.useLayoutEffect(() => {
    hideSidebar(visible)

    if (visible === true && customers.length === 0) {
      axios.get(apiUrl('/Customer')).then(({ data }) => setCustomers(data))
    }
  }, [visible])

  const handleChange = React.useCallback(
    async (ev) => {
      const selectedCustomerId = ev.target.value

      setSelectedCustomer(selectedCustomerId)
      setSelectedBrand(null)

      const { data } = await axios.get(
        apiUrl(`/GetBrandsViaCustomers?customerId=${selectedCustomerId}`)
      )

      setBrands(data)

      setIsError(data.length === 0)
    },
    [selectedCustomer]
  )

  const handleSubmit = React.useCallback(
    async (ev) => {
      ev.preventDefault()

      if (
        !brandHeaderName.trim() ||
        selectedCustomer === null ||
        selectedBrand === null
      ) {
        toast.error('Lütfen gerekli alanları doldurunuz!')
        return
      }

      if (totalScore.trim().length > 0 && +totalScore < 0) {
        toast.error('Toplam puan kısmı pozitif rakamlara izin verir.')
        return
      }

      const submission = {
        new_survey: {
          url: apiUrl('/Interest/'),
          method: 'post'
        },
        edit_survey: {
          url: apiUrl('/Interest/' + surveyId),
          method: 'put'
        }
      }

      const { url, method } = submission[submissionType]

      try {
        const payload = {
          BrandId: selectedBrand,
          HeaderName: screenHeaderName,
          Id: surveyId,
          InterestTypeId: 3,
          Name: brandHeaderName,
          TotalScore: totalScore
        }

        const { data } = await axios[method](url, payload, {
          headers: { Authorization: `Bearer ${token}` }
        })

        let useSurveyId = submissionType === 'new_survey' ? data.Id : surveyId

        if (typeof useSurveyId === 'undefined' && isDataAvailable) {
          toast.error(
            'Anket resmi yüklenirken bir hata oluştu, lütfen tekrar yüklemeyi deneyiniz.'
          )
        } else {
          if (
            isDataAvailable &&
            !(await postImage('/PostInterestImage/' + useSurveyId))
          ) {
            toast.error('Seçtiğiniz resim ilgili ankete eklenemedi.')
          }
        }

        if (submissionType === 'new_survey') {
          toast.success('Ön Anket Başarıyla Oluşturuldu.')
        }

        if (submissionType === 'edit_survey') {
          toast.success('Ön Anket Başarıyla Düzenlendi.')
        }
      } catch (error) {
        toast.error(error.message)
      } finally {
        sendRequest()
        closeHandler()
      }
    },
    [
      brandHeaderName,
      selectedCustomer,
      selectedBrand,
      screenHeaderName,
      totalScore,
      isDataAvailable,
      submissionType
    ]
  )

  const deleteSurvey = React.useCallback(
    async (survey) => {
      const { status } = await axios.delete(apiUrl('/Interest/' + survey.Id), {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (status === 200) {
        await sendRequest()
        toast.success('Ön Anket Başarıyla Silindi.')
      } else {
        toast.error(
          'Ön anket silinirken bir hata oluştu, lütfen daha sonra tekrar deneyiniz.'
        )
      }
    },
    [token]
  )

  const handleEdit = React.useCallback(
    async (survey) => {
      const { data } = await axios.get(
        apiUrl('/GetServeyQuestionHeader?InterestTypeId=3&id=' + survey.Id),
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      if (Array.isArray(data) && data.length === 0) {
        toast.error('Ön Anket Bulunamadı.')
        return
      }

      const surveyData = data[0]

      if (!customers.length) {
        const { data: customerData } = await axios.get(apiUrl('/Customer'))
        setCustomers(customerData)
      }

      const { data: brands } = await axios.get(
        apiUrl('/GetBrandsViaCustomers?customerId=' + surveyData.CustomerId)
      )

      setBrands(brands)
      setSelectedCustomer(survey.CustomerId)
      setSelectedBrand(surveyData.BrandId)
      setTotalScore(String(surveyData.TotalScore))
      setScreenHeaderName(surveyData.ScreenTitle)
      setBrandHeaderName(surveyData.Name)
      setSubmissionType('edit_survey')
      setSurveyId(surveyData.Id)
      setVisible(true)

      const photo = manipulateURL(surveyData.ScreeImageUrl)

      if (photo !== null && photo.length > 0) {
        setPreviewMode(photo)
      }
    },
    [token, customers]
  )

  return (
    <React.Fragment>
      <Head>
        <title>Marka Ön Anketleri</title>
      </Head>

      <Modal closeButton open={visible} onClose={closeHandler} width={448}>
        <Modal.Body>
          <h1 className="text-purple-900 font-semibold tracking-wide text-xl px-2 text-center mt-4 my-5 py-2">
            Ön Anket Ekle
          </h1>

          <form className="grid gap-3" onSubmit={handleSubmit}>
            {customers.length > 0 && (
              <FormControl fullWidth error={isError}>
                <InputLabel id="select-customers" color="secondary">
                  Müşteriler*
                </InputLabel>
                <Select
                  labelId="select-customers"
                  value={selectedCustomer}
                  label="Müşteriler*"
                  color="secondary"
                  onChange={handleChange}
                >
                  {customers.map((customerInfo, index) => (
                    <MenuItem value={customerInfo.CustomerId} key={index}>
                      {customerInfo.CustomerName}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {isError &&
                    'Seçtiğiniz müşteriye ait herhangi bir marka bulunamadı. Lütfen başka bir müşteri seçin veya seçtiğiniz müşterinin Marka eklediğine emin olun.'}
                </FormHelperText>
              </FormControl>
            )}

            {brands.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="select-brands" color="secondary">
                  Markalar*
                </InputLabel>
                <Select
                  labelId="select-brands"
                  value={selectedBrand}
                  label="Markalar*"
                  color="secondary"
                  onChange={(event) => setSelectedBrand(event.target.value)}
                >
                  {brands.map((brandInfo, index) => (
                    <MenuItem value={brandInfo.Id} key={index}>{brandInfo.Name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <Input
              color="secondary"
              label="Marka Başlık Adı*"
              placeholder="Buraya yazın.."
              bordered
              value={brandHeaderName}
              onChange={(ev) => setBrandHeaderName(ev.target.value)}
            />
            <Input
              color="secondary"
              label="Ekran Başlık Adı"
              placeholder="Buraya yazın.."
              bordered
              value={screenHeaderName}
              onChange={(ev) => setScreenHeaderName(ev.target.value)}
            />
            <Input
              type="number"
              min={0}
              color="secondary"
              label="Toplam Puan"
              placeholder="Buraya yazın.."
              bordered
              value={totalScore}
              onChange={(ev) => setTotalScore(ev.target.value)}
            />
            <ImagePicker />
            <Button
              className="w-full mt-4 mb-2"
              type="submit"
              flat
              color="secondary"
            >
              Ekle
            </Button>
          </form>
        </Modal.Body>
      </Modal>

      <Container
        title={'Marka Ön Anketleri'}
        endContent={
          <Button
            icon={<RiSurveyLine size={24} fill="currentColor" />}
            color="secondary"
            onPress={handler}
            flat
          >
            Anket Ekle
          </Button>
        }
      >
        {isLoading ? (
          <div className="py-20 px-10 flex items-center justify-center">
            <CircularProgress color="secondary" />
            <span className="ml-4 text-lg tracking-tighter text-slate-600 font-medium">
              Lütfen Bekleyin..
            </span>
          </div>
        ) : (
          <React.Fragment>
            {surveys.length === 0 ? (
              <div className="border-2 border-dashed border-[#7408a6] text-center font-semibold rounded-3xl py-12">
                Herhangi bir markaya eklenmiş, herhangi bir anket bulunamadı!
              </div>
            ) : (
              <Table css={{ height: 'auto', minWidth: '100%' }}>
                <Table.Header>
                  <Table.Column>Müşteri Adı</Table.Column>
                  <Table.Column align="center">Marka Adı</Table.Column>
                  <Table.Column align="center">Marka Başlık Adı</Table.Column>
                  <Table.Column align="center">Toplam Puan</Table.Column>
                  <Table.Column align="center">Fotoğraf</Table.Column>
                  <Table.Column align="center">Aksiyonlar</Table.Column>
                </Table.Header>
                <Table.Body>
                  {surveys.map((survey, index) => (
                    <Table.Row key={index}>
                      <Table.Cell>{survey.CustomerName}</Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {checkString(survey.BrandName)}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {checkString(survey.ScreenTitle)}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {checkString(survey.TotalScore)}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          <Link
                            href={
                              survey.ScreeImageUrl !== null &&
                              survey.ScreeImageUrl.length > 0
                                ? manipulateURL(survey.ScreeImageUrl)
                                : '/images/logobutton.svg'
                            }
                            target="_blank"
                          >
                            <Image
                              src={
                                survey.ScreeImageUrl !== null &&
                                survey.ScreeImageUrl.length > 0
                                  ? manipulateURL(survey.ScreeImageUrl)
                                  : '/images/logobutton.svg'
                              }
                              alt="Survey Image"
                              className="object-cover rounded-xl shadow-lg"
                              width={90}
                              height={90}
                            />
                          </Link>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          <div
                            className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip
                              content="Düzenle"
                              color="success"
                              onClick={() => handleEdit(survey)}
                            >
                              <FiEdit2
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                            <Tooltip
                              content="Sil"
                              color="error"
                              onClick={() => deleteSurvey(survey)}
                            >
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
            )}
          </React.Fragment>
        )}
      </Container>
    </React.Fragment>
  )
}
