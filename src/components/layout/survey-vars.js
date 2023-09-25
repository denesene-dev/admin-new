import * as React from 'react'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import { Text, Radio, Button, Loading } from '@nextui-org/react'
import { TabPanel } from '../modals/boxdef'
import axios from 'axios'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { MdKeyboardArrowLeft } from 'react-icons/md'
import { FiSave } from 'react-icons/fi'
import { toast } from 'react-toastify'

String.prototype.limitText = function (maxLen = 100) {
  if (this.length > maxLen + 3) {
    return this.substring(0, maxLen) + '...'
  }
  return this
}

const getNodeApiData = async (ep) => {
  const { data } = await axios.get('https://dene-sene.net/api/criteria' + ep)
  return data
}

const getOptions = async (interestId) => {
  const data = await getNodeApiData(`/GetIntQsByInterestId/${interestId}`)

  return Promise.all(
    data.map(async (question) => {
      try {
        let options = []

        const { InterestQuestionId } = question
        if (typeof InterestQuestionId !== 'undefined') {
          options = await getNodeApiData(
            `/GetOptByIntQId/${InterestQuestionId}`
          )
        }

        return { ...question, options }
      } catch (err) {
        console.error(err)
      }
    })
  )
}

export default function SurveyVars({ formState, boxId, type }) {
  const [value, setValue] = React.useState(0)
  const [interestID, setInterestID] = React.useState(null)
  const [personalQs, setPersonalQs] = React.useState([])
  const [interestQs, setInterestQs] = React.useState([])
  const [interests, setInterests] = React.useState([])
  const [surveyQs, setSurveyQs] = React.useState([])
  const [answeredQuestions, setAnsweredQuestions] = React.useState([])
  const [matchKey, setMatchKey] = React.useState(null)
  const [loading, setLoading] = React.useState(true)

  const { PreServeyId: surveyId } = formState

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const GET_QS_ANSWERED_BEFORE = React.useCallback(async () => {
    if (type.t === 'edit' && boxId > 0) {
      const response = await getNodeApiData(`/boxInterest/${boxId}`)

      if (typeof response.key !== 'undefined') {
        const editedResponse = response.result.map((object) => ({
          questionId: object.InterestQuestionID,
          value: object.OptionText,
          details: {
            questionText: object.Question,
            optionId: object.InterestQuestionOptionId
          }
        }))

        return { key: response.key, result: editedResponse }
      }
    }

    return null
  }, [type.t, boxId])

  React.useEffect(() => {
    console.log(answeredQuestions)
  }, [answeredQuestions])

  React.useEffect(() => {
    const waitForRequest = async (callbackFnc) => {
      await callbackFnc()

      const endPoints = ['/GetInterestHeaders', '/GetPersonalInterestQuestions']

      const allFetches = endPoints.map((e) => getNodeApiData(e))

      const [headers, personalQuestions] = await Promise.all(allFetches)

      const personalQues = personalQuestions.map(async (question) => {
        try {
          let options = []

          const { InterestQuestionId } = question
          if (typeof InterestQuestionId !== 'undefined') {
            options = await getNodeApiData(
              `/GetOptByIntQId/${InterestQuestionId}`
            )
          }

          return { ...question, options }
        } catch (err) {
          console.error(err)
        }
      })

      const _data = await Promise.all(personalQues)

      setPersonalQs(_data)
      setInterests(headers)

      if (surveyId !== null) {
        const response = await getNodeApiData(
          `/GetIntQsByInterestId/${surveyId}`
        )
        const surveyQues = response.map(async (question) => {
          try {
            let options = []

            const { InterestQuestionId } = question
            if (typeof InterestQuestionId !== 'undefined') {
              options = await getNodeApiData(
                `/GetOptByIntQId/${InterestQuestionId}`
              )
            }

            return { ...question, options }
          } catch (err) {
            console.error(err)
          }
        })
        const __data = await Promise.all(surveyQues)
        setSurveyQs(__data)
      }
    }

    waitForRequest(async () => {
      const data = await GET_QS_ANSWERED_BEFORE()
      if (data !== null) {
        setAnsweredQuestions(data.result)
        setMatchKey(data.key)
      }
    }).finally(() => setLoading(false))
  }, [surveyId, setAnsweredQuestions, setMatchKey, setLoading])

  React.useEffect(() => {
    if (interestID !== null) {
      getOptions(interestID.Id).then((res) => setInterestQs(res))
    }
  }, [interestID])

  const handleRadioChange = React.useCallback(
    (value, qObject) => {
      const qid = qObject.InterestQuestionId

      const index = answeredQuestions.findIndex((q) => q.questionId === qid)

      const add = {
        questionId: qid,
        value,
        details: {
          questionText: qObject.Question,
          optionId: qObject.options.find((opt) => opt.OptionText === value)
            ?.InterestQuestionOptionId
        }
      }

      if (index === -1) {
        setAnsweredQuestions((prevState) => [...prevState, add])
      } else {
        const old = answeredQuestions.filter((q) => q.questionId !== qid)

        setAnsweredQuestions([...old, add])
      }
    },
    [answeredQuestions, setAnsweredQuestions]
  )

  const getDefaultValue = React.useCallback(
    (id) => {
      console.log('id:', id)
      const find = answeredQuestions.find((q) => q.questionId === id)

      return find?.value
    },
    [answeredQuestions]
  )

  const postSurvetVars = React.useCallback(async () => {
    try {
      const payload = answeredQuestions.reduce((acc, val) => {
        acc.push({
          questionId: val.questionId,
          optionId: val.details.optionId
        })

        return acc
      }, [])

      if (matchKey !== null) {
        await axios.delete(
          `https://dene-sene.net/api/criteria/boxInterest/${matchKey}`
        )
      }

      const { status, data } = await axios.post(
        `https://dene-sene.net/api/criteria/boxInterest/${boxId}`,
        payload
      )

      if (status === 200) {
        const matchKey = data.key
        setMatchKey(matchKey)

        toast.success('Anket kriteriniz başarıyla eklenmiştir!')
      }
    } catch (error) {
      console.error(error)
      toast.error('Bir sorun oluştu!')
    }
  }, [answeredQuestions, matchKey, setMatchKey])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-20 w-full">
        <Loading type="spinner" color="secondary">
          Yükleniyor..
        </Loading>
      </div>
    )
  }

  return (
    <div id="survey-vars">
      <div className="overflow-auto">
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: 'background.paper',
            display: 'flex'
          }}
        >
          <Tabs
            orientation="vertical"
            variant="scrollable"
            value={value}
            textColor="secondary"
            indicatorColor="secondary"
            onChange={handleChange}
            aria-label="Vertical tabs example"
            sx={{ borderRight: 1, borderColor: 'divider' }}
          >
            <Tab label="KİŞİSEL ÖZELLİKLER" />
            <Tab label="İLGİ ALANLARI" />
            <Tab label="ÖN ANKET" />
          </Tabs>
          <TabPanel value={value} index={0}>
            {personalQs.length > 0 ? (
              <div className="max-h-[500px] overflow-y-auto">
                <div className="mb-4">
                  <Text h3 className="text-[#7408a6]">
                    Kişisel Özellik Kriteri Seçimi
                  </Text>

                  <Text p className="text-sm">
                    Oluşturulacak filtreniz için aşağıdaki sorulara DNSN
                    Üyelerimizin vermeleri gereken cevapları seçebilirsiniz.
                  </Text>
                </div>

                <div className="flex flex-col gap-2 max-w-xl">
                  {personalQs.map((qs, i) => {
                    if (qs.options?.length > 0) {
                      return (
                        <div key={i}>
                          <Text h5>
                            {i + 1}. {qs.Question}
                          </Text>

                          <Radio.Group
                            orientation="vertical"
                            color="secondary"
                            size="sm"
                            onChange={(val) => handleRadioChange(val, qs)}
                            defaultValue={getDefaultValue(
                              qs.InterestQuestionId
                            )}
                          >
                            {qs.options.map((option, idx) => (
                              <Radio key={idx} value={option.OptionText}>
                                {option.OptionText}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </div>
                      )
                    }
                  })}
                </div>
              </div>
            ) : (
              <Text h4>
                Kişisel Özellik soruları getirilirken bir hata ile karşılaştık!
              </Text>
            )}
          </TabPanel>
          <TabPanel value={value} index={1}>
            {interests.length > 0 ? (
              <>
                {interestID === null ? (
                  <>
                    <div className="flex items-center justify-center pl-3">
                      <div className="flex flex-wrap max-w-2xl gap-4">
                        {interests.map((interest, index) => (
                          <div
                            key={index}
                            onClick={() => setInterestID(interest)}
                            className="relative w-[120px] h-[80px] p-4 text-center inline-flex overflow-hidden items-center justify-center shadow-lg rounded-xl select-none cursor-pointer"
                          >
                            <span className="text-sm text-white font-semibold tracking-tight z-20">
                              {interest.Name}
                            </span>

                            <Image
                              src={interest.InterestImageUrl}
                              fill
                              className="object-cover"
                            />

                            <div
                              className={s['purple-overlay']}
                              style={{ zIndex: 10, marginLeft: 0 }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center text-center justify-center w-full -mt-8">
                      <Button
                        icon={<MdKeyboardArrowLeft />}
                        color="error"
                        flat
                        size="sm"
                        onClick={() => setInterestID(null)}
                      >
                        GERİ DÖN
                      </Button>
                      <div className="flex items-center text-center justify-center min-w-[400px]">
                        <Text h4 className="text-[#7408a6]">
                          {interestID.Name} İlgi Alanı Filtresi
                        </Text>
                      </div>
                    </div>

                    {interestQs.length > 0 ? (
                      <div className="mt-2 max-h-[500px] overflow-y-auto">
                        <div className="flex flex-col gap-2 max-w-2xl">
                          {interestQs.map((iqs, i) => {
                            if (iqs.options?.length > 0) {
                              return (
                                <div key={i}>
                                  <Text h5>
                                    {i + 1}. {iqs.Question}
                                  </Text>

                                  <Radio.Group
                                    orientation="vertical"
                                    color="secondary"
                                    size="sm"
                                    onChange={(val) =>
                                      handleRadioChange(val, iqs)
                                    }
                                    defaultValue={getDefaultValue(
                                      iqs.InterestQuestionId
                                    )}
                                  >
                                    {iqs.options.map((option, idx) => (
                                      <Radio
                                        value={option.OptionText}
                                        key={idx}
                                      >
                                        {option.OptionText}
                                      </Radio>
                                    ))}
                                  </Radio.Group>
                                </div>
                              )
                            }
                          })}
                        </div>
                      </div>
                    ) : (
                      <Text className="mt-4" h4>
                        Seçili İlgi Alanı ile alakalı herhangi bir soru
                        bulunamadı!
                      </Text>
                    )}
                  </>
                )}
              </>
            ) : (
              <Text h4>
                İlgi Alanları Başlıkları getirilirken bir hata ile karşılaştık!
              </Text>
            )}
          </TabPanel>
          <TabPanel value={value} index={2}>
            {surveyQs.length > 0 ? (
              <div>
                <div className="mb-4 -mt-6">
                  <Text h3 className="text-[#7408a6]">
                    Ön Anket Anket Seçimi
                  </Text>

                  <Text p className="text-sm">
                    Oluşturulacak filtreniz için aşağıdaki sorulara DNSN
                    Üyelerimizin vermeleri gereken cevapları seçebilirsiniz.
                  </Text>
                </div>

                <div className="flex flex-col gap-2 max-w-xl max-h-[500px] overflow-y-auto">
                  {surveyQs.map((sqs, i) => {
                    if (sqs.options?.length > 0) {
                      return (
                        <div key={i}>
                          <Text h5>
                            {i + 1}. {sqs.Question}
                          </Text>

                          <Radio.Group
                            orientation="vertical"
                            color="secondary"
                            size="sm"
                            onChange={(val) => handleRadioChange(val, sqs)}
                            defaultValue={getDefaultValue(
                              sqs.InterestQuestionId
                            )}
                          >
                            {sqs.options.map((soption, idx) => (
                              <Radio value={soption.OptionText} key={idx}>
                                {soption.OptionText}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </div>
                      )
                    }
                  })}
                </div>
              </div>
            ) : (
              <Text h4>
                Filtrelemek istediğini DNSN Kutu için herhangi bir Ön Anket
                seçimi yapılmamıştır!
              </Text>
            )}
          </TabPanel>
        </Box>
      </div>

      {/* # QUESTION_POOL */}
      <div>
        <Text h3>Soru Havuzu</Text>
        <div>
          {answeredQuestions.length > 0 ? (
            <>
              <p className="text-gray-500 text-sm mb-1">
                Aşağıda kutu eşleştirilmesinde kullanılması için soru-cevap
                bazlı kriter seçimleriniz listelenmektedir.
              </p>

              <ul className="overflow-y-auto overflow-x-hidden max-h-[400px]">
                {answeredQuestions.map((i, idx) => (
                  <li className="list-disc tracking-tighter" key={idx}>
                    <strong>
                      &quot;{i.details.questionText.limitText(50)}&quot;
                    </strong>{' '}
                    sorusuna{' '}
                    <span className="text-[#7408a6] font-bold">
                      {i.value.limitText(50)}
                    </span>{' '}
                    cevabını veren üyeler ile eşleştirilsin.
                  </li>
                ))}
              </ul>

              <Button
                icon={<FiSave size={20} />}
                color="secondary"
                className="w-full mt-4"
                onClick={postSurvetVars}
                flat
              >
                Kaydet
              </Button>
            </>
          ) : (
            <Text className="text-gray-600" p>
              Filtreleme için henüz soru seçimi yapmadınız..
            </Text>
          )}
        </div>
      </div>
    </div>
  )
}
