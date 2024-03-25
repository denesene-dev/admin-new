import { Fragment, useCallback, useEffect, useState } from 'react'
import ContentLayout from '@/components/layout/content'
import { toast } from 'react-toastify'
import { apiUrl } from '@/utils'
import Head from 'next/head'
import axios, { isCancel } from 'axios'
import { Button, Input, Loading, Modal, Table, Text } from '@nextui-org/react'
import { quillFormats, quillModules } from './dnsn-kurumsal-yonetimi'
import { FiEdit2 } from 'react-icons/fi'
import { IoMdArrowBack, IoMdTrash } from 'react-icons/io'
import dynamic from 'next/dynamic'
import 'react-quill/dist/quill.snow.css'

const QuillEditor = dynamic(() => import('react-quill'), { ssr: false })

const Page = () => {
  const [groupQuestions, setGroupQuestions] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [visible, setVisible] = useState(false)
  const [question, setQuestion] = useState({})
  const [content, setContent] = useState('')
  const [groups, setGroups] = useState([])
  const [title, setTitle] = useState('')

  const getGroups = useCallback(async (abortSignal) => {
    setIsLoading(true)
    try {
      const { data } = await axios.get(apiUrl('GetFaqGroups'), {
        signal: abortSignal
      })
      setGroups(data.sort((a, b) => a.OrderNo - b.OrderNo))
      setIsLoading(false)
    } catch (error) {
      if (!isCancel(error)) {
        toast.error(
          'Soru grupları getirilirken bir sorun oluştu, lütfen daha sonra tekrar deneyin.'
        )
      }
    }
  }, [])

  const getGroupQuestions = useCallback(async (selectedGroupId) => {
    setIsLoading(true)
    try {
      const cache = JSON.parse(sessionStorage.getItem('faqs')) ?? {}
      if (Object.keys(cache).includes(selectedGroupId.toString())) {
        setGroupQuestions(cache[selectedGroupId])
        setIsLoading(false)
        return
      }

      const { data } = await axios.get(
        apiUrl(`GetWebsiteFaqGroupQuestions/${selectedGroupId}`)
      )
      setGroupQuestions(data)
      setIsLoading(false)

      sessionStorage.faqs = JSON.stringify({
        ...cache,
        [selectedGroupId]: data
      })
    } catch (error) {
      console.error(error)
      if (!isCancel(error)) {
        toast.error(
          'Soru grubu getirilirken bir sorun oluştu, lütfen daha sonra tekrar deneyin.'
        )
      }
    }
  }, [])

  const closeHandler = () => {
    setVisible(false)
    setTitle('')
    setContent('')
  }

  const openHandler = (question) => {
    setVisible(true)
    setQuestion(question)
    setTitle(question.Question)
    setContent(question.QuestionsExplanation)
  }

  const findCachedGroupId = useCallback((id) => {
    const cachedData = structuredClone(JSON.parse(sessionStorage.faqs) ?? {})

    const [groupId] = Object.entries(cachedData).find(([, questions]) =>
      questions.some((q) => q.FrequentlyAskedQuestionId === id)
    )
    return groupId
  }, [])

  const parseCache = () =>
    structuredClone(JSON.parse(sessionStorage.faqs) ?? {})

  const handleSave = useCallback(async () => {
    setIsLoading(true)
    try {
      const questionBody = {
        ...question,
        Question: title,
        QuestionsExplanation: content
      }
      await axios.post(apiUrl('UpdateFaqQuestion'), questionBody)
      const groupId = findCachedGroupId(question.FrequentlyAskedQuestionId)
      const cachedData = parseCache()

      const otherQuestions = cachedData[groupId].filter(
        (q) =>
          q.FrequentlyAskedQuestionId !== question.FrequentlyAskedQuestionId
      )

      delete cachedData[groupId]
      const updatedQuestions = [questionBody, ...otherQuestions]
      cachedData[groupId] = updatedQuestions
      sessionStorage.faqs = JSON.stringify(cachedData)

      setGroupQuestions(updatedQuestions)
      setIsLoading(false)
      setVisible(false)
    } catch (error) {
      console.error(error)
      toast.error(
        'Beklenmedik bir hata oluştu, lütfen daha sonra tekrar deneyin.'
      )
    }
  }, [question, title, content])

  const handleDeleteQuestion = useCallback(async (question) => {
    const isConfirmed = confirm(`
    "${question.Question}"
    Soruyu silmek istediğinize emin misiniz?`)

    if (isConfirmed) {
      try {
        await axios.post(
          apiUrl(`DeleteFaqQuestion/${question.FrequentlyAskedQuestionId}`)
        )
        toast.success('Soru başarıyla silindi!')
        const cachedData = parseCache()
        const groupId = findCachedGroupId(question.FrequentlyAskedQuestionId)
        const updatedQuestions = cachedData[groupId].filter(
          (q) =>
            q.FrequentlyAskedQuestionId !== question.FrequentlyAskedQuestionId
        )
        delete cachedData[groupId]
        cachedData[groupId] = updatedQuestions

        sessionStorage.faqs = JSON.stringify(cachedData)
      } catch (error) {
        console.error(error)
        toast.error('Soru silinemedi, lütfen daha sonra tekrar deneyin.')
      }
    }
  }, [])

  useEffect(() => {
    const abortController = new AbortController()
    getGroups(abortController.signal)

    return () => {
      abortController.abort()
    }
  }, [])

  if (isLoading) {
    return (
      <div className="grid place-items-center py-20">
        <Loading color="secondary">Yükleniyor..</Loading>
      </div>
    )
  }

  return (
    <Fragment>
      <Head>
        <title>Sık Sorulan Sorular - Admin</title>
      </Head>

      <Modal
        onClose={closeHandler}
        open={visible}
        width="800px"
        animated={false}
        closeButton
        blur
      >
        <Modal.Header>
          <Text size={18}>Soruyu Düzenle</Text>
        </Modal.Header>
        <Modal.Body>
          <Input
            placeholder="Soru Başlığı"
            label="Soru"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Text className="font-medium" h6>
            Soru İçeriği:
          </Text>
          <QuillEditor
            modules={quillModules}
            formats={quillFormats}
            value={content}
            onChange={(newValue) => setContent(newValue)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button color="error" onPress={closeHandler} auto flat>
            Kapat
          </Button>
          <Button color="secondary" onPress={handleSave}>
            Değişiklikleri Kaydet
          </Button>
        </Modal.Footer>
      </Modal>

      {!isLoading && groups.length && (
        <ContentLayout
          title="Sık Sorulan Sorular"
          endContent={
            groupQuestions.length ? (
              <>
                <Button
                  onPress={() => setGroupQuestions([])}
                  icon={<IoMdArrowBack />}
                  color="secondary"
                  size="sm"
                  rounded
                  flat
                >
                  Geri Dön
                </Button>
              </>
            ) : undefined
          }
        >
          {groupQuestions.length ? (
            <Table
              bordered
              shadow={false}
              color="secondary"
              css={{
                height: 'auto',
                minWidth: '100%'
              }}
            >
              <Table.Header>
                <Table.Column>#</Table.Column>
                <Table.Column>Soru</Table.Column>
                <Table.Column>Aksiyonlar</Table.Column>
              </Table.Header>
              <Table.Body>
                {groupQuestions.map((question) => (
                  <Table.Row key={question.FrequentlyAskedQuestionId}>
                    <Table.Cell>
                      {question.FrequentlyAskedQuestionId}
                    </Table.Cell>
                    <Table.Cell>{question.Question}</Table.Cell>
                    <Table.Cell>
                      <div className="flex gap-2">
                        <Button
                          icon={<FiEdit2 />}
                          onPress={() => openHandler(question)}
                          flat
                        />
                        <Button
                          icon={<IoMdTrash />}
                          color="error"
                          onPress={() => handleDeleteQuestion(question)}
                          flat
                        />
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
              <Table.Pagination
                rowsPerPage={10}
                align="center"
                noMargin
                shadow
              />
            </Table>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 py-10 transition-opacity duration-500">
              {groups.map((group) => (
                <div
                  key={group.FrequentlyAskedQuestionGroupId}
                  className="bordered px-2 py-3 rounded-xl font-semibold select-none cursor-pointer transition-shadow hover:shadow-md text-center text-purple-800 tracking-tighter hover:border-purple-500"
                  onClick={() => {
                    getGroupQuestions(group.FrequentlyAskedQuestionGroupId)
                  }}
                >
                  {group.FrequentlyAskedQuestionGroupName}
                </div>
              ))}
            </div>
          )}
        </ContentLayout>
      )}
    </Fragment>
  )
}

export default Page
