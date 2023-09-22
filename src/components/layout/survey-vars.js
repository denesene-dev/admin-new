import * as React from 'react'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import { Text, Radio, Button } from '@nextui-org/react'
import { TabPanel } from '../modals/boxdef'
import axios from 'axios'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { MdKeyboardArrowLeft } from 'react-icons/md'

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

export default function SurveyVars({ formState }) {
  const [value, setValue] = React.useState(0)
  const [interestID, setInterestID] = React.useState(null)
  const [personalQs, setPersonalQs] = React.useState([])
  const [interestQs, setInterestQs] = React.useState([])
  const [interests, setInterests] = React.useState([])
  const [surveyQs, setSurveyQs] = React.useState([])

  const { PreServeyId: surveyId } = formState

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  React.useEffect(() => {
    const endPoints = ['/GetInterestHeaders', '/GetPersonalInterestQuestions']

    const allFetches = endPoints.map((e) => getNodeApiData(e))

    Promise.all(allFetches).then(([headers, personalQuestions]) => {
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

      Promise.all(personalQues).then((_data) => {
        setPersonalQs(_data)
      })
      setInterests(headers)
    })
  }, [])

  React.useEffect(() => {
    if (surveyId !== null) {
      getNodeApiData(`/GetIntQsByInterestId/${surveyId}`).then((response) => {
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
        Promise.all(surveyQues).then((_data) => {
          setSurveyQs(_data)
        })
      })
    }
  }, [surveyId])

  React.useEffect(() => {
    if (interestID !== null) {
      getOptions(interestID.Id).then((res) => setInterestQs(res))
    }
  }, [interestID])

  return (
    <div id="survey-vars">
      <div className="overflow-x-auto">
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
              <div>
                <div className="mb-4 -mt-6">
                  <Text h3 className="text-[#7408a6]">
                    Kişisel Özellik Kriteri Seçimi
                  </Text>

                  <Text p className="text-sm">
                    Oluşturulacak filtreniz için aşağıdaki sorulara DNSN
                    Üyelerimizin vermeleri gereken cevapları seçebilirsiniz.
                  </Text>
                </div>

                <div className="flex flex-col gap-2 max-w-2xl">
                  {personalQs.map((qs, i) => {
                    if (qs.options?.length > 0) {
                      return (
                        <div key={i}>
                          <Text h5>{qs.Question}</Text>

                          <Radio.Group
                            orientation="vertical"
                            color="secondary"
                            size="sm"
                          >
                            {qs.options.map((option) => (
                              <Radio value={option.OptionText}>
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
                      <div className="mt-2 max-w-lg">
                        <div className="flex flex-col gap-2 max-w-2xl">
                          {interestQs.map((iqs, i) => {
                            if (iqs.options?.length > 0) {
                              return (
                                <div key={i}>
                                  <Text h5>{iqs.Question}</Text>

                                  <Radio.Group
                                    orientation="vertical"
                                    color="secondary"
                                    size="sm"
                                  >
                                    {iqs.options.map((option) => (
                                      <Radio value={option.OptionText}>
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

                <div className="flex flex-col gap-2 max-w-2xl">
                  {surveyQs.map((sqs, i) => {
                    if (sqs.options?.length > 0) {
                      return (
                        <div key={i}>
                          <Text h5>{sqs.Question}</Text>

                          <Radio.Group
                            orientation="vertical"
                            color="secondary"
                            size="sm"
                          >
                            {sqs.options.map((soption) => (
                              <Radio value={soption.OptionText}>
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
      <div></div>
    </div>
  )
}
