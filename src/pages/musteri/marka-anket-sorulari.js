import * as React from 'react'
import Container from '@/components/layout/content'
import { Button, Loading, Table, Text, Modal } from '@nextui-org/react'
import Head from 'next/head'
import { toast } from 'react-toastify'
import { fetcher } from '@/utils'
import axios from 'axios'
import { MdOutlineArrowDropDown, MdOutlineArrowRight } from 'react-icons/md'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { RiEyeLine } from 'react-icons/ri'
import { IoIosAddCircleOutline } from 'react-icons/io'
import { TbEdit, TbTrashX } from 'react-icons/tb'

const ListItem = ({ itemId, data }) => {
  const [open, setOpen] = React.useState(false)
  const [visible, setVisible] = React.useState(false)
  const [selectedSurveyId, setSelectedSurveyId] = React.useState(null)
  const [questions, setQuestions] = React.useState([])
  const [animationParent] = useAutoAnimate()
  const [selectedQuestion, setSelectedQuestion] = React.useState(null)
  const [options, setOptions] = React.useState([])

  const Icon = open ? MdOutlineArrowDropDown : MdOutlineArrowRight

  const handlePress = () => {
    setOpen((bool) => !bool)
  }

  const handleClick = React.useCallback((survey) => {
    setSelectedSurveyId(survey.ItemId)
    setQuestions(
      data.filter((i) => i.ItemItemId === survey.ItemId && i.RecordType === 2)
    )
    setVisible(true)
  }, [])

  const closeHandler = React.useCallback(() => {
    setVisible(false)
    setSelectedSurveyId(null)
    setQuestions([])
    setSelectedQuestion(null)
    setOptions([])
  }, [])

  const item = data.find((i) => i.ItemId === itemId)

  const surveyData = data.filter((i) => i.ItemItemId === item.ItemId)

  const selectedSurvey = data.find((i) => i.ItemId === selectedSurveyId)

  const handleQuestionSelection = React.useCallback((question) => {
    const options = data.filter(
      (i) => i.ItemItemId === question.ItemId && i.RecordType === 3
    )
    setSelectedQuestion(question)
    setOptions(options)
  }, [])

  const handleDeleteQuestion = React.useCallback(async () => {
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_NODE_API_URL}/InterestQuestion/${selectedQuestion.InterestQuestionId}`
      )
      setQuestions(
        questions.filter(
          (i) => i.InterestQuestionId !== selectedQuestion.InterestQuestionId
        )
      )
      toast.success('Soru Başarıyla Silindi!')
    } catch (error) {
      console.error(error)
    }
  }, [selectedQuestion])

  return (
    <React.Fragment>
      <Modal
        width="90vw"
        open={visible}
        onClose={closeHandler}
        css={{ mw: '1200px', mx: 'auto' }}
        closeButton
        blur
      >
        <Modal.Body>
          <div className="flex justify-between items-center py-4 mb-3">
            <div className="flex flex-col">
              <Text h3 className="mb-3">
                Anket Soruları/Seçenekleri
              </Text>
              <span className="text-sm">
                Anket Başlığı:{' '}
                <span className="font-semibold text-[#7408a6]">
                  {selectedSurvey?.ItemName}
                </span>
              </span>
            </div>

            <Button
              color="secondary"
              size="md"
              icon={<IoIosAddCircleOutline size={24} />}
              onClick={() => setVisible(true)}
            >
              Yeni Soru Ekle
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-5 pb-3">
            <div>
              <Text h5 className="mb-3">
                Anket Soruları
              </Text>
              {questions.length === 0 ? (
                <>Anket sorusu bulunamadı.</>
              ) : (
                <ul className="flex flex-col gap-2 m-0">
                  {questions.map((question, i) => (
                    <li
                      key={i}
                      onClick={() => handleQuestionSelection(question)}
                      className="border border-solid border-black/30 dark:border-white/30 py-2 px-4 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors tracking-tight font-medium text-sm"
                      style={
                        selectedQuestion !== null &&
                        selectedQuestion.ItemId === question.ItemId
                          ? {
                              background: '#7408a6',
                              color: '#fff',
                              borderColor: '#f6cefc'
                            }
                          : {}
                      }
                    >
                      {i + 1}. {question.ItemName}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <Text h5 className="mb-2">
                Soru Seçenekleri
              </Text>
              {selectedQuestion === null ? (
                <Text>Seçenekleri görmek için lütfen soru seçin.</Text>
              ) : (
                <React.Fragment>
                  <div className="grid grid-cols-2 gap-2 mb-2 mt-3">
                    <Button color="warning" size="sm" flat>
                      Soruyu Düzenle
                    </Button>
                    <Button
                      color="error"
                      size="sm"
                      onPress={handleDeleteQuestion}
                      flat
                    >
                      Soruyu Sil
                    </Button>
                  </div>

                  {options.length === 0 ? (
                    <>Soruya Ait Seçenek Bulunamadı.</>
                  ) : (
                    options.map((option, i) => (
                      <div
                        key={i}
                        style={{ borderBottom: '1px solid rgba(0,0,0,.1)' }}
                        className="py-1 flex items-center justify-between"
                      >
                        <span>{option.ItemName}</span>
                        <div className="inline-flex items-center gap-1">
                          <button className="text-yellow-500 inline-flex items-center justify-center bg-transparent border-none">
                            <TbEdit />
                          </button>
                          <button className="text-red-500 inline-flex items-center justify-center bg-transparent border-none">
                            <TbTrashX />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </React.Fragment>
              )}
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <div className="block border border-solid border-gray-200 dark:border-white/10 dark:hover:border-white/20 rounded-xl shadow-md transition-all hover:shadow-xl p-4">
        <header className="flex items-center justify-between">
          <Text h4 css={{ mb: 0, dflex: 'center' }}>
            <div
              onClick={handlePress}
              className="inline-flex rounded-full mr-3 cursor-pointer transition-colors hover:bg-black/10 dark:hover:bg-white/10"
            >
              <Icon size={24} />
            </div>
            {item.ItemName}
          </Text>

          <Button size="xs" color="secondary" onPress={handlePress}>
            Anketleri {open ? 'Gizle' : 'Göster'}
          </Button>
        </header>

        <div ref={animationParent}>
          {open && (
            <React.Fragment>
              {surveyData.length === 0 ? (
                <>Hiç soru yok!</>
              ) : (
                <Table
                  css={{ height: 'auto' }}
                  color="secondary"
                  className="h-0"
                >
                  <Table.Header>
                    <Table.Column>Anket Başlık Adı</Table.Column>
                    <Table.Column align="center">Aksiyonlar</Table.Column>
                  </Table.Header>

                  <Table.Body>
                    {surveyData.map((survey, i) => (
                      <Table.Row key={i}>
                        <Table.Cell>{survey.ItemName}</Table.Cell>
                        <Table.Cell>
                          <div className="flex items-center justify-center cursor-default">
                            <Button
                              size="sm"
                              color="gradient"
                              icon={<RiEyeLine size={18} />}
                              onClick={() => handleClick(survey)}
                            >
                              Anketi Gör
                            </Button>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              )}
            </React.Fragment>
          )}
        </div>
      </div>
    </React.Fragment>
  )
}

export default function BrandSurveyQuestions() {
  const [data, setData] = React.useState([])
  const [isLoading, setIsLoading] = React.useState(true)

  const getAndSetData = React.useCallback(async (signal = undefined) => {
    setIsLoading(true)
    try {
      const { data } = await fetcher.get(
        '/InterestQuestion/GetBrandPreServeyQuestionTree',
        { signal }
      )
      setData(data)
    } catch (error) {
      if (!axios.isCancel(error)) {
        toast.error('Veri Yüklenemedi.')
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const controller = new AbortController()

    getAndSetData(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  const getItems = React.useCallback(() => {
    return data.filter((i) => i.RecordType === 1 && i.ItemItemId === 0)
  }, [data])

  const items = getItems()

  return (
    <Container title="Marka Ön Anket Soruları">
      <Head>
        <title>Marka Ön Anketleri | DNSN Admin Paneli</title>
      </Head>

      {isLoading ? (
        <div className="flex items-center justify-center h-[400px]">
          <Loading color="secondary">Yükleniyor..</Loading>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.length === 0 ? (
            <div className="flex items-center justify-center h-[400px] bg-gray-100 border border-solid border-gray-200 dark:bg-black/20 dark:border-white/10 rounded-xl">
              <Text h4>Veri Yok.</Text>
            </div>
          ) : (
            items.map((item, index) => (
              <ListItem key={index} data={data} itemId={item.ItemId} />
            ))
          )}
        </div>
      )}
    </Container>
  )
}
