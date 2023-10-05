import * as React from 'react'
import Container from '@/components/layout/content'
import { Button, Loading, Table, Text, Tooltip, Modal } from '@nextui-org/react'
import Head from 'next/head'
import { toast } from 'react-toastify'
import { fetcher } from '@/utils'
import axios from 'axios'
import { MdOutlineArrowDropDown, MdOutlineArrowRight } from 'react-icons/md'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { RiSurveyLine } from 'react-icons/ri'
import { IoIosAddCircleOutline } from 'react-icons/io'

const ListItem = ({ itemId, data }) => {
  const [open, setOpen] = React.useState(false)
  const [visible, setVisible] = React.useState(false)
  const [selectedSurveyId, setSelectedSurveyId] = React.useState(null)
  const [questions, setQuestions] = React.useState([])
  const [animationParent] = useAutoAnimate()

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
  }, [])

  const item = data.find((i) => i.ItemId === itemId)

  const surveyData = data.filter((i) => i.ItemItemId === item.ItemId)

  const selectedSurvey = data.find((i) => i.ItemId === selectedSurveyId)

  return (
    <React.Fragment>
      <Modal
        width="90vw"
        open={visible}
        onClose={closeHandler}
        css={{ mw: '800px', mx: 'auto' }}
        closeButton
        blur
      >
        <Modal.Body>
          <div className="flex justify-between items-center py-4 mb-3">
            <div className="flex flex-col">
              <Text h3 className="leading-3">
                Anket Soruları/Seçenekleri
              </Text>
              <span className="text-sm">
                Anket Başlığı: {selectedSurvey?.ItemName}
              </span>
            </div>

            <Button
              color="secondary"
              size="sm"
              icon={<IoIosAddCircleOutline />}
              className="text-xs"
            >
              Yeni Soru Ekle
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-5 pb-3">
            <div>
              <Text h5>Anket Soruları</Text>
              {questions.length === 0 ? (
                <>Anket sorusu bulunamadı.</>
              ) : (
                <ul className="flex flex-col gap-2 m-0">
                  {questions.map((question, i) => (
                    <li
                      key={i}
                      className="border border-solid border-black/30 dark:border-white/30 py-2 px-4 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors tracking-tight font-medium text-sm"
                    >
                      {i + 1}. {question.ItemName}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <Text h5>Soru Seçenekleri</Text>
              <Text>Seçenekleri görmek için lütfen soru seçin.</Text>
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
            Soruları {open ? 'Gizle' : 'Göster'}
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
                            <Tooltip
                              color="secondary"
                              content="Soru/Seçenek Girişi Yap"
                              className="cursor-pointer"
                              onClick={() => handleClick(survey)}
                            >
                              <RiSurveyLine
                                size={18}
                                className="text-purple-950 dark:text-purple-200"
                              />
                            </Tooltip>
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
