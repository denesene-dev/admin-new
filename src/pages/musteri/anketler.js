import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Badge,
  Button,
  Input,
  Modal,
  Radio,
  Table,
  Tooltip
} from '@nextui-org/react'

import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { useEffect, useState } from 'react'
import { TbArrowBack, TbLayoutGridAdd, TbListDetails } from 'react-icons/tb'
import { FiEdit2 } from 'react-icons/fi'
import { MdOutlineDelete } from 'react-icons/md'
import s from '@/styles/table.module.css'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import axios from 'axios'
import { toast } from 'react-toastify'
import { PiSealQuestionBold } from 'react-icons/pi'
import { DotLottiePlayer } from '@dotlottie/react-player'

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)
  return { props: {} }
}

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1 // Months are zero-based, so we add 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const Surveys = () => {
  const t = 'Anketler'
  const pageTitle = title(t)
  const [surveyHeader, setSurveyHeader] = useState('')
  const [surveys, setSurveys] = useState(null)
  const [desi, setDesi] = useState(null)
  const [brands, setBrands] = useState(null)
  const [products, setProducts] = useState(null)
  const [questions, setQuestions] = useState([])
  const [customerId, setCustomerId] = useState(null)
  const [brandId, setBrandId] = useState(null)
  const [productId, setProductId] = useState(null)
  const [visible, setVisible] = useState(false)
  const [visible2, setVisible2] = useState(false)
  const [surveyType, setSurveyType] = useState('')
  const [modalType, setModalType] = useState('questions')

  function displayCreationDate(d) {
    const date = new Date(d)
    return date.toLocaleString('tr-TR')
  }

  const closeHandler = () => {
    setVisible(false)
    setVisible2(false)
    setQuestions(null)
  }
  const closeHandler2 = () => {
    setVisible2(false)
    setQuestions(null)
  }

  const getSurveys = async () => {
    try {
      const { data } = await axios.get(
        'https://m.dnsn.com.tr/isurvey/table-data',
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      setSurveys(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  const getSurveyQuestions = async (surveyId) => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/isurvey/${surveyId}/questions`,
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      setQuestions(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  const handleSurveySubmit = async (e) => {
    try {
      await axios.post(
        `https://m.dnsn.com.tr/isurvey`,
        {
          survey_type_enum: Number(surveyType),
          heading: surveyHeader,
          linked_product_id: productId,
          customer_id: customerId
        },
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      toast.success('Anket başarıyla oluşturuldu!')
      setVisible(false)
      getSurveys()
    } catch (err) {
      console.error(err)
      toast.error('Anket kaydedilemedi!')
    }
  }

  const fetchData = async () => {
    try {
      const { data } = await axios.get('https://m.dnsn.com.tr/customer', {
        headers: {
          Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
        }
      })
      setDesi(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  const fetchBrandData = async (customerId) => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/customer/${customerId}/brands`,
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      setBrands(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  const fetchProductData = async (brandId) => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/brand/${brandId}/products`,
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      setProducts(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  https: useEffect(() => {
    fetchData()
    getSurveys()
  }, [])

  const [token] = findAuthToken()

  return (
    <>
      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible}
        onClose={closeHandler}
      >
        <Modal.Header className="text-xl text-[#7408a6] font-semibold">
          Anket Oluştur
        </Modal.Header>

        <Modal.Body>
          <div className="flex flex-col gap-4">
            {desi && desi.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="desi-range" color="secondary">
                  Müşteri
                </InputLabel>
                <Select
                  color="secondary"
                  labelId="desi-range"
                  value={customerId}
                  label="Müşteri"
                  onChange={(event) => {
                    setCustomerId(+event.target.value)
                    fetchBrandData(+event.target.value)
                  }}
                >
                  {desi.map((de, i) => (
                    <MenuItem value={de.CustomerId} key={i}>
                      {de.CustomerName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {customerId && brands && desi.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="desi-range" color="secondary">
                  Marka
                </InputLabel>
                <Select
                  color="secondary"
                  labelId="desi-range"
                  value={brandId}
                  label="Marka"
                  onChange={(event) => {
                    setBrandId(+event.target.value)
                    fetchProductData(+event.target.value)
                  }}
                >
                  {brands.map((de, i) => (
                    <MenuItem value={de.BrandId} key={i}>
                      {de.BrandName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {brandId && products && desi.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="desi-range" color="secondary">
                  Ürün
                </InputLabel>
                <Select
                  color="secondary"
                  labelId="desi-range"
                  value={productId}
                  label="Marka"
                  onChange={(event) => {
                    setProductId(+event.target.value)
                  }}
                >
                  {products.map((de, i) => (
                    <MenuItem value={de.ProductId} key={i}>
                      {de.ProductName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <Input
              bordered
              defaultValue={surveyHeader}
              color="secondary"
              placeholder="Anket Başlığı giriniz."
              label="Anket Başlığı"
              onChange={(e) => setSurveyHeader(e.target.value)}
            />
            <Radio.Group
              orientation="horizontal"
              color="secondary"
              label="Anket Tipi"
              value={surveyType}
              onChange={setSurveyType}
            >
              <Radio value="1" size="sm">
                Ön Anket
              </Radio>
              <Radio value="2" size="sm">
                Ürün Anket
              </Radio>
            </Radio.Group>
          </div>
          <Button color="secondary" flat onClick={() => handleSurveySubmit()}>
            KAYDET
          </Button>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        width="1400px"
        closeButton
        aria-labelledby="modal-title"
        open={visible2}
        onClose={closeHandler2}
      >
        {modalType === 'questions' && (
          <>
            <div className="flex items-center justify-between px-12 mt-6">
              <p className="font-semibold text-lg text-[#7408a6]">
                Anket Önizleme Ekranı
              </p>
              <Button
                flat
                color="secondary"
                icon={<TbLayoutGridAdd size={22} />}
                onClick={() => setModalType('addQuestion')}
              >
                Soru Ekle
              </Button>
            </div>
            {questions != null || questions != [] || questions != {} ? (
              <div className="mt-4 grid grid-cols-2 gap-4 mb-4 w-full">
                <div>theres question</div>
              </div>
            ) : (
              <div className="mt-4 flex items-center justify-center text-center mb-4 w-full px-12">
                <div className="border-2 border-solid border-[#7408a6] rounded-2xl text-center w-full p-6 flex items-center justify-center">
                  <DotLottiePlayer
                    className="w-[150px]"
                    src="/lottie/nosurveyque.lottie"
                    autoplay
                    loop
                  ></DotLottiePlayer>
                  <p className="text-lg font-semibold">
                    Bu ankete herhangi bir soru eklenmedi!
                  </p>
                </div>
              </div>
            )}
          </>
        )}
        {modalType === 'addQuestion' && (
          <div>
            <div className="items-center justify-start">
              <Button
                onClick={() => setModalType('questions')}
                light
                color="secondary"
                className="hover:underline"
              >
                <TbArrowBack size={21} /> {'  '}Geri
              </Button>
            </div>
            <div className="grid grid-cols-2 w-full items-center justify-center gap-6 px-8">
              <div className="border-2 border-solid border-[#7408a6] rounded-2xl p-6">
                SORU ALANI
              </div>
              <div className="border-2 border-dashed border-[#7408a6] rounded-2xl p-6">
                SEÇENEK ALANI
              </div>
            </div>
          </div>
        )}

        <Modal.Footer></Modal.Footer>
      </Modal>

      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <>
            <Button
              icon={<TbListDetails size={24} fill="currentColor" />}
              color="secondary"
              flat
              onClick={() => setVisible(true)}
            >
              Anket Oluştur
            </Button>
          </>
        }
      >
        <Table
          aria-label="Example table with static content"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column>Müşteri</Table.Column>
            <Table.Column align="center">Anket Adı</Table.Column>
            <Table.Column align="center">Marka</Table.Column>
            <Table.Column align="center">Ürün</Table.Column>
            <Table.Column align="center">Anket Tipi</Table.Column>
            <Table.Column align="center">Oluşturma Tarihi</Table.Column>
            <Table.Column align="center">Oluşturan</Table.Column>
            <Table.Column align="center">Platform</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {surveys &&
              surveys.map((survey) => (
                <Table.Row key={survey.survey_id}>
                  <Table.Cell>
                    <div className="font-semibold text-[#7408a6]">
                      {survey.customer_name}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{survey.heading}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{survey.brand_name}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{survey.product_name}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {survey.survey_type === 'Ön Anket' ? (
                        <Badge isSquared color="success" variant="bordered">
                          {survey.survey_type}
                        </Badge>
                      ) : (
                        <Badge isSquared color="error" variant="bordered">
                          {survey.survey_type}
                        </Badge>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {displayCreationDate(survey.created_at)}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{survey.creatorFullName}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {survey.userType === 'admin' ? (
                        <Badge color="secondary" variant="flat">
                          a.dnsn
                        </Badge>
                      ) : (
                        <Badge color="warning" variant="flat">
                          c.dnsn
                        </Badge>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Sorular" color="secondary">
                        <PiSealQuestionBold
                          onClick={() => {
                            getSurveyQuestions(survey.survey_id)
                            setVisible2(true)
                          }}
                          className={`cursor-pointer text-lg inline-block transition-all text-slate-400 hover:text-purple-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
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

export default Surveys
