import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Modal,
  Progress,
  Radio,
  Table,
  Textarea,
  Tooltip
} from '@nextui-org/react'

import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { useEffect, useState } from 'react'
import {
  TbArrowBack,
  TbEditCircle,
  TbLayoutGridAdd,
  TbListDetails,
  TbPlus,
  TbTrash,
  TbSwipe
} from 'react-icons/tb'
import { FiEdit, FiEdit2 } from 'react-icons/fi'
import { MdOutlineDelete } from 'react-icons/md'
import s from '@/styles/table.module.css'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import axios from 'axios'
import { toast } from 'react-toastify'
import { PiSealQuestionBold } from 'react-icons/pi'
import { DotLottiePlayer } from '@dotlottie/react-player'
import { SiNuke } from 'react-icons/si'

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
  const [options, setOptions] = useState([])
  const [question, setQuestion] = useState('')
  const [optionText, setOptionText] = useState('')
  const [optionScore, setOptionScore] = useState(0)
  const [optionType, setOptionType] = useState('')
  const [customerId, setCustomerId] = useState(null)
  const [brandId, setBrandId] = useState(null)
  const [productId, setProductId] = useState(null)
  const [surveyId, setSurveyId] = useState(null)
  const [questionId, setQuestionId] = useState(null)
  const [visible, setVisible] = useState(false)
  const [visible2, setVisible2] = useState(false)
  const [visible3, setVisible3] = useState(false)
  const [visible4, setVisible4] = useState(false)
  const [surveyType, setSurveyType] = useState('')
  const [modalType, setModalType] = useState('questions')
  const [surveyModalType, setSurveyModalType] = useState('add')
  const [questionPointType, setQuestionPointType] = useState('question')
  const [point, setPoint] = useState(100)

  function displayCreationDate(d) {
    const date = new Date(d)
    return date.toLocaleString('tr-TR')
  }

  const addOption = () => {
    const newOption = { text: optionText, score: optionScore }
    setOptions([...options, newOption])
    console.log(options)
    setOptionText('')
    setOptionScore(0)
  }

  const removeOption = (index) => {
    const newItems = options.filter((_, i) => i !== index)
    console.log(newItems)
    setOptions(newItems)
  }

  const closeHandler = () => {
    setVisible(false)
    setVisible2(false)
    setVisible3(false)
    setBrandId(null)
    setProductId(null)
    setSurveyId(null)
    setSurveyType('3')
    setSurveyHeader(null)
    setCustomerId(null)
    setQuestions(null)
    setSurveyModalType('add')
  }

  const closeHandler2 = () => {
    setModalType('questions')
    setQuestion('')
    setQuestionPointType('question')
    setOptionType('')
    setOptions([])
    setQuestions(null)
    setVisible2(false)
    setVisible3(false)
  }

  const closeHandler3 = () => {
    setVisible3(false)
  }
  const closeHandler4 = () => {
    setVisible4(false)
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

  const handleSurveyUpdate = async () => {
    try {
      await axios.put(
        `https://m.dnsn.com.tr/isurvey/${surveyId}`,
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
      toast.success('Anket başarıyla düzenlendi!')
      setVisible(false)
      getSurveys()
    } catch (err) {
      toast.error('Anket düzenlenemedi!')
    }
  }

  const handleSurveyDelete = async () => {
    try {
      await axios.delete(`https://m.dnsn.com.tr/isurvey/${surveyId}`, {
        headers: {
          Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
        }
      })
      toast.success('Anket başarıyla kaldırıldı!')
      setSurveyId(null)
      setVisible3(false)
      getSurveys()
    } catch (err) {
      toast.error('Anket silinemedi!')
    }
  }

  const addQuestion = async () => {
    try {
      await axios.post(
        `https://m.dnsn.com.tr/isurvey/${surveyId}/question`,
        {
          question_text: question,
          options_arr: options,
          question_point: questionPointType === 'question' ? 100 : null,
          component_type: optionType
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      toast.success('Soru başarıyla eklendi!')
      setModalType('questions')
      setQuestion('')
      setQuestionPointType('question')
      setOptionType('')
      setOptions([])
      getSurveyQuestions(surveyId)
    } catch (err) {
      console.log(err)
      toast.error('Soru eklenemedi!')
    }
  }

  const handleQuestionDelete = async () => {
    try {
      await axios.delete(
        `https://m.dnsn.com.tr/isurvey/question/${questionId}`,
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      toast.success('Soru başarıyla kaldırıldı!')
      setQuestionId(null)
      setVisible4(false)
      getSurveyQuestions(surveyId)
    } catch (err) {
      toast.error('Soru silinemedi!')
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
          {surveyModalType === 'add' ? 'Anket Oluştur' : 'Anketi Düzenle'}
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
                  disabled={surveyModalType === 'edit'}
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
                  disabled={surveyModalType === 'edit'}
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
                  disabled={surveyModalType === 'edit'}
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
            {surveyModalType === 'edit' && (
              <p className="font-semibold text-gray-500 text-xs">
                Anket sorularının cevapları DNSN Analiz Sistemimiz tarafından
                inceleneceğinden her anket yalnız bir ürün için kullanılabilir.
                Aynı anketi farklı ürünlerinizde kullanamazsınız.
              </p>
            )}

            <Input
              bordered
              value={surveyHeader}
              color="secondary"
              placeholder="Anket Başlığı giriniz."
              label="Anket Başlığı"
              onChange={(e) => setSurveyHeader(e.target.value)}
            />
            <Radio.Group
              orientation="horizontal"
              color="secondary"
              label="Anket Tipi"
              value={surveyType.toString()}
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
          <Button
            color="secondary"
            flat
            onClick={() => {
              surveyModalType === 'add'
                ? handleSurveySubmit()
                : handleSurveyUpdate()
            }}
          >
            {surveyModalType === 'add' ? 'KAYDET' : 'GÜNCELLE'}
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
                Anket Ön İzleme Ekranı
              </p>
              <div className="flex items-center justify-between gap-4">
                {questions && questions.length === 5 && (
                  <p className="font-semibold text-sm text-gray-500">
                    Her ankete en fazla 5 soru ekleyebilirsiniz.
                  </p>
                )}
                <Button
                  flat
                  color="secondary"
                  icon={<TbLayoutGridAdd size={22} />}
                  onClick={() => setModalType('addQuestion')}
                  disabled={questions && questions.length === 5}
                >
                  Soru Ekle
                </Button>
              </div>
            </div>

            {questions && questions.length > 0 ? (
              <div className="grid grid-cols-2 gap-6 px-4 mt-3">
                {questions.map((question) => (
                  <div
                    key={question.question_id}
                    className="p-8 border-[1px] border-solid shadow-lg mt-3 bg-white rounded-2xl border-gray-200 relative"
                  >
                    <TbEditCircle
                      className={`absolute top-5 right-14 cursor-pointer inline-block transition-all text-slate-900 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                      size={22}
                      onClick={() => {
                        setQuestionId(question.question_id)
                        setOptions(question.options_arr)
                        setQuestion(question.question_text)
                        setQuestionPointType(
                          question.question_point === null
                            ? 'option'
                            : 'question'
                        )
                        setOptionType(question.component_type)
                        setModalType('editQuestion')
                      }}
                    />
                    <TbTrash
                      onClick={() => {
                        setQuestionId(question.question_id)
                        setVisible4(true)
                      }}
                      size={22}
                      className={`absolute top-5 right-7 cursor-pointer inline-block transition-all text-slate-900 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                    />
                    <p className="font-semibold text-start mt-4 ">
                      <TbSwipe /> {question.question_text}
                    </p>
                    {question.component_type === 'CHECKBOX' && (
                      <div key={question.component_type} className="pb-8 mt-3">
                        <Checkbox.Group color="secondary">
                          {question.options_arr.map((option, index) => (
                            <Checkbox key={index} size="sm" value={index}>
                              {option.text}
                            </Checkbox>
                          ))}
                        </Checkbox.Group>
                      </div>
                    )}
                    {question.component_type === 'RADIO_BUTTON' && (
                      <div key={question.component_type} className="pb-8 mt-3">
                        <Radio.Group color="secondary">
                          {question.options_arr.map((option, index) => (
                            <Radio key={index} size="sm" value={index}>
                              {option.text}
                            </Radio>
                          ))}
                        </Radio.Group>
                      </div>
                    )}
                    <div className="absolute top-5 left-5">
                      {question.question_point === null ? (
                        <Badge color="primary" size="sm">
                          Seçenekten
                        </Badge>
                      ) : (
                        <Badge color="success" size="sm">
                          Sorudan
                        </Badge>
                      )}
                    </div>

                    <div className="absolute bottom-5 left-5">
                      {question.userType === 'admin' ? (
                        <Badge color="secondary" variant="flat" size="sm">
                          a.dnsn
                        </Badge>
                      ) : (
                        <Badge color="warning" variant="flat" size="sm">
                          c.dnsn
                        </Badge>
                      )}
                    </div>

                    <div className="absolute bottom-5 right-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-[#7408a6]">
                          {question.creatorFullName}
                        </p>
                        <p className="text-xs text-[#7408a6]">
                          {displayCreationDate(question.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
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
        {(modalType === 'addQuestion' || modalType === 'editQuestion') && (
          <div>
            <div className="items-center justify-start">
              <Button
                onClick={() => {
                  setModalType('questions')
                  setQuestion('')
                  setQuestionPointType('question')
                  setOptionType('')
                  setOptions([])
                }}
                light
                color="secondary"
                className="hover:underline"
              >
                <TbArrowBack size={21} /> {'  '}Geri
              </Button>
            </div>
            <div className="grid grid-cols-2 w-full gap-6 px-8">
              <div className="border-2 border-solid min-h-[250px] border-[#7408a6] rounded-2xl p-6 w-full flex">
                <div className="w-full h-full flex flex-col gap-3">
                  <Textarea
                    label="Soru"
                    placeholder="Soru giriniz."
                    bordered
                    color="secondary"
                    fullWidth
                    minRows={2}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                  />
                  <div>
                    <p className="text-[#7408a6]">Seçenek Tipi</p>
                    <select
                      required={true}
                      value={optionType}
                      onChange={(e) => setOptionType(e.target.value)}
                      className="py-2 px-3 border-2 border-[#00000026] w-full hover:border-[#7828c8] transition-all rounded-xl text-gray-800"
                    >
                      <option value={0} selected hidden>
                        Seçiniz
                      </option>
                      <option value={'RADIO_BUTTON'}>
                        Tek Cevaplı Çoktan Seçmeli
                      </option>
                      <option value={'CHECKBOX'}>
                        Çok Cevaplı Çoktan Seçmeli
                      </option>
                      <option value={'BUTTON'}>
                        Tek Cevaplı Çoktan Seçmeli
                      </option>
                    </select>
                  </div>

                  <div>
                    <p className="text-[#7408a6]">Puan Tipi</p>
                    <Radio.Group
                      defaultValue="question"
                      color="secondary"
                      size="sm"
                      orientation="horizontal"
                      value={questionPointType}
                      onChange={setQuestionPointType}
                    >
                      <Radio value="question">Sorudan</Radio>
                      <Radio value="option">Seçenekten</Radio>
                    </Radio.Group>
                  </div>

                  <div className="relative">
                    <div className="absolute right-0 -top-10">
                      {questionPointType === 'question' ? (
                        <p className="text-gray-500 font-semibold">
                          Her soru cevabı 100 puandır.
                        </p>
                      ) : (
                        <Badge
                          color={
                            questionPointType != 'question' &&
                            options.reduce(
                              (total, item) => total + Number(item.score),
                              0
                            ) != 100
                              ? 'error'
                              : 'success'
                          }
                        >
                          {options.reduce(
                            (total, item) => total + Number(item.score),
                            0
                          )}
                          /100
                        </Badge>
                      )}
                    </div>
                    <Progress
                      color={
                        questionPointType != 'question' &&
                        options.reduce(
                          (total, item) => total + Number(item.score),
                          0
                        ) != 100
                          ? 'error'
                          : 'secondary'
                      }
                      striped
                      value={
                        questionPointType === 'question'
                          ? 100
                          : options.reduce(
                              (total, item) => total + Number(item.score),
                              0
                            )
                      }
                    />
                  </div>

                  <p className="text-red-500 font-semibold text-sm">
                    {questionPointType != 'question' &&
                      options.reduce(
                        (total, item) => total + Number(item.score),
                        0
                      ) != 100 &&
                      'Lütfen girdiğiniz seçeneklerin toplam puanının 100 olduğundan emin olun.'}
                  </p>

                  <div className="flex flex-row gap-4 w-full">
                    <Input
                      label="Seçenek"
                      placeholder="Seçenek Yazısı"
                      color="secondary"
                      bordered
                      fullWidth
                      value={optionText}
                      onChange={(e) => setOptionText(e.target.value)}
                    />
                    <Input
                      label="Puan"
                      placeholder="Seçenek Puanı"
                      color="secondary"
                      type="number"
                      bordered
                      value={optionScore}
                      onChange={(e) => setOptionScore(e.target.value)}
                    />

                    <div className="max-w-[20px] max-h-[20px]">
                      <Button
                        disabled={optionText === '' || options.length === 5}
                        auto
                        color="secondary"
                        size="xs"
                        flat
                        onClick={addOption}
                      >
                        <TbPlus fill="currentColor" size={20} />
                      </Button>
                    </div>
                  </div>

                  {options.length > 0 && (
                    <>
                      <p className="w-full text-start font-semibold text-[#7408a6]">
                        Seçenekler
                      </p>
                      {options.map((option, index) => (
                        <div key={index} className="-mt-2">
                          <div className="flex flex-row">
                            <span className="flex flex-row gap-1 text-start font-semibold">
                              <span>Seçenek</span>
                              <span>{index + 1}</span>
                            </span>
                            <div className="w-full">{option.text}</div>
                            <div className="w-full">{option.score}</div>
                            <Button
                              auto
                              color="error"
                              size="xs"
                              flat
                              onClick={() => {
                                removeOption(index)
                                if (modalType === 'editQuestion') {
                                  try {
                                    axios.delete(
                                      `https://m.dnsn.com.tr/isurvey/${questionId}/${option.id}`,
                                      {
                                        headers: {
                                          Authorization:
                                            'Bearer ' +
                                            localStorage.getItem('apiToken-v2')
                                        }
                                      }
                                    )
                                    toast.success('Seçenek başarıyla silindi!')
                                  } catch (error) {
                                    console.error(error)
                                    toast.error('Seçenek silinemedi.')
                                  }
                                }
                              }}
                            >
                              <TbTrash size={20} />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  <Button
                    fullWidth
                    flat
                    color="secondary"
                    disabled={
                      options.length < 2 || question === '' || optionType === ''
                    }
                    onClick={() => addQuestion()}
                  >
                    KAYDET
                  </Button>
                </div>
              </div>
              <div className="border-2 border-dashed min-h-[250px] border-[#7408a6] rounded-2xl p-6">
                <div className="w-full h-full flex flex-col">
                  <p className="font-semibold text-[#7408a6] text-center text-lg">
                    DNSN WEB ÖN İZLEMESİ
                  </p>
                  {options.length < 2 && (
                    <p className="font-semibold text-start mt-2 text-lg">
                      <TbSwipe /> Sorunuz burada ön izlenecektir.
                    </p>
                  )}

                  {optionType != '' && options.length > 1 ? (
                    <div className="p-8 border-[1px] border-solid shadow-lg mt-3 bg-white rounded-2xl border-gray-200">
                      <p className="font-semibold text-start mt-2 text-lg">
                        <TbSwipe /> {question}
                      </p>
                      {optionType === 'CHECKBOX' && (
                        <div>
                          <Checkbox.Group color="secondary">
                            {options.map((option, index) => (
                              <Checkbox key={index} value={index}>
                                {option.text}
                              </Checkbox>
                            ))}
                          </Checkbox.Group>
                        </div>
                      )}
                      {optionType === 'RADIO_BUTTON' && (
                        <div>
                          <Radio.Group color="secondary">
                            {options.map((option, index) => (
                              <Radio key={index} value={index}>
                                {option.text}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center font-semibold">
                      <DotLottiePlayer
                        className="w-[350px]"
                        src="/lottie/workinprogress.lottie"
                        autoplay
                        loop
                      ></DotLottiePlayer>
                      Sorunuza Yeteri Kadar Seçenek Eklediğinizde Ön İzleme
                      Yapabilirsiniz. Sorunuza En Az İki(2) Seçenek
                      Eklemelisiniz.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        width="400px"
        closeButton
        aria-labelledby="modal-title"
        open={visible3}
        onClose={closeHandler3}
      >
        <Modal.Header>
          <p className="text-[#7408a6] font-semibold">Anket Kaldır</p>
        </Modal.Header>
        <Modal.Body>
          Seçili anketi kaldırmak istediğinizden emin misiniz?
        </Modal.Body>

        <Modal.Footer>
          <Button shadow color="error" onClick={() => handleSurveyDelete()}>
            Eminem
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        width="400px"
        closeButton
        aria-labelledby="modal-title"
        open={visible4}
        onClose={closeHandler4}
      >
        <Modal.Header>
          <p className="text-[#7408a6] font-semibold">Soru Kaldır</p>
        </Modal.Header>
        <Modal.Body>
          Seçili anket sorusunu kaldırmak istediğinizden emin misiniz?
        </Modal.Body>

        <Modal.Footer>
          <Button shadow color="error" onClick={() => handleQuestionDelete()}>
            Eminem
          </Button>
        </Modal.Footer>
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
          bordered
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
                            setSurveyId(survey.survey_id)
                            setVisible2(true)
                          }}
                          className={`cursor-pointer text-lg inline-block transition-all text-slate-400 hover:text-purple-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setSurveyModalType('edit')
                            setSurveyId(survey.survey_id)
                            setCustomerId(survey.customer_id)
                            fetchBrandData(survey.customer_id)
                            setBrandId(survey.brand_id)
                            fetchProductData(survey.brand_id)
                            setProductId(survey.product_id)
                            setSurveyType(survey.survey_type_enum)
                            setSurveyHeader(survey.heading)
                            setVisible(true)
                          }}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setSurveyId(survey.survey_id)
                            setVisible3(true)
                          }}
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
