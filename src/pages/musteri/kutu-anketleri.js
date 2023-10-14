import * as React from 'react'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Loading, Text } from '@nextui-org/react'
import { MdAddCircleOutline, MdArrowBackIosNew } from 'react-icons/md'
import { toast } from 'react-toastify'
import { checkCookie, fetcher } from '@/utils'
import axios from 'axios'
import QuestionTree from '@/classes/question-tree'

export default function KutuAnketleri() {
  const [data, setData] = React.useState([])
  const [isDataLoading, setIsDataLoading] = React.useState(true)
  const [currentStep, setCurrentStep] = React.useState(0)
  const [surveys, setSurveys] = React.useState([])
  const [questions, setQuestions] = React.useState([])

  const brandNameRef = React.useRef(null)

  const surveyNameRef = React.useRef(null)

  const dataFetch = React.useCallback(async (signal = undefined) => {
    try {
      if (!isDataLoading) setIsDataLoading(true)
      const { data } = await fetcher.get(
        '/InterestQuestion/GetBrandProductServeyQuestionTree',
        { signal }
      )
      if (Array.isArray(data) && data.length > 0) setData(data)
    } catch (error) {
      if (!axios.isCancel(error)) toast.error('Bir sorun oluştu!')
    } finally {
      setIsDataLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const fetchController = new AbortController()

    dataFetch(fetchController.signal)
    return () => {
      fetchController.abort()
    }
  }, [])

  const { brands, brandSurveys, surveyQuestions } = React.useMemo(() => {
    return new QuestionTree(data)
  }, [data])

  const setBrandName = React.useCallback((name) => {
    if (brandNameRef.current && brandNameRef.current !== null) {
      brandNameRef.current.textContent = name
    }
  }, [])

  const setSurveyName = React.useCallback((name) => {
    if (surveyNameRef.current && surveyNameRef.current !== null) {
      surveyNameRef.current.textContent = name
    }
  }, [])

  const handleBrandSelection = React.useCallback(
    (clickedBrandRow) => {
      const srvys = brandSurveys(data, clickedBrandRow)
      setSurveys(srvys)
      setBrandName(clickedBrandRow.ItemName)
      setCurrentStep(1)
    },
    [data]
  )

  const handleSurveySelection = React.useCallback(
    (clickedSurveyRow) => {
      const ques = surveyQuestions(data, clickedSurveyRow)
      setQuestions(ques)
      setSurveyName(clickedSurveyRow.ItemName)
      setCurrentStep(2)
    },
    [data]
  )

  const BackButton = ({ teleportTo, onAnimationEnd, label }) => (
    <Button
      icon={<MdArrowBackIosNew />}
      color="error"
      onPress={() => {
        setCurrentStep(teleportTo)
        setTimeout(() => {
          onAnimationEnd()
        }, 250)
      }}
      flat
    >
      {label} Dön
    </Button>
  )

  return (
    <React.Fragment>
      <Head>
        <title>Kutu Anketleri</title>
      </Head>

      <Container
        title="Kutu Anketleri"
        endContent={
          <Button
            color="secondary"
            icon={<MdAddCircleOutline size={18} />}
            flat
          >
            Ekle
          </Button>
        }
      >
        <div className="relative w-full h-full">
          <div
            style={{
              translate: currentStep === 0 ? '0' : `-${currentStep * 100}%`,
              transition: '.25s translate ease-in-out'
            }}
            className="absolute top-0 left-0 w-full"
          >
            {isDataLoading ? (
              <div className="info-container">
                <Loading color="secondary">Lütfen Bekleyin..</Loading>
              </div>
            ) : (
              <>
                {!brands.length ? (
                  <div className="info-container">
                    <p className="font-semibold text-purple-950 text-lg max-w-lg px-2">
                      Herhangi bir markaya ait anket bulunamadı!
                    </p>
                  </div>
                ) : (
                  <main className="mx-4">
                    <Text className="mb-4 font-medium text-slate-700">
                      Markalara ait anketler aşağıda listelenmektedir. (
                      {brands.length} tane)
                    </Text>

                    <section className="grid grid-cols-5 gap-4">
                      {brands.map((brand) => (
                        <button
                          key={brand.ItemId}
                          onClick={() => handleBrandSelection(brand)}
                          className="center-all h-[140px] bg-purple-200 hover:bg-purple-400 transition-colors rounded-lg border-purple-800"
                        >
                          <h4 className="text-purple-950 tracking-wider font-bold mb-0">
                            {brand.ItemName.toLocaleUpperCase('tr-TR')}
                          </h4>
                        </button>
                      ))}
                    </section>
                  </main>
                )}
              </>
            )}

            <footer className="px-4 py-8 text-slate-400 font-bold text-xs text-center">
              1. Adım (Markalar)
            </footer>
          </div>

          <div
            style={{
              translate:
                currentStep === 1
                  ? '0'
                  : currentStep === 0
                  ? '100vw'
                  : `-${(currentStep - 1) * 100}vw`,
              transition: '.25s translate ease-in-out'
            }}
            className="absolute top-0 left-0 w-full"
          >
            <header className="mb-4">
              <div className="inline-flex items-center gap-3">
                <BackButton
                  label="Markalara"
                  teleportTo={0}
                  onAnimationEnd={() => setSurveys([])}
                />

                <Text h6 className="mb-0 font-normal text-lg tracking-normal">
                  &apos;
                  <strong>
                    <span ref={brandNameRef} />
                  </strong>
                  &apos; markasına ait anketler listeleniyor.
                </Text>
              </div>
            </header>

            <ul className="flex flex-col gap-4 m-0">
              {surveys.map((survey) => (
                <li
                  key={survey.ItemId}
                  onClick={() => handleSurveySelection(survey)}
                  className="list-view"
                >
                  {survey.ItemName}
                </li>
              ))}
            </ul>

            <footer className="px-4 py-8 text-slate-400 font-bold text-xs text-center">
              2. Adım (Anketler)
            </footer>
          </div>

          <div
            style={{
              translate:
                currentStep < 2
                  ? (currentStep === 0 ? 100 : currentStep * 100) + 'vw'
                  : `-${currentStep - 2}vw`,
              transition: '.25s translate ease-in-out'
            }}
            className="absolute top-0 left-0 w-full"
          >
            <header className="mb-4">
              <div className="inline-flex items-center gap-3">
                <BackButton
                  label="Anketlere"
                  teleportTo={1}
                  onAnimationEnd={() => setQuestions([])}
                />

                <Text h6 className="mb-0 font-normal text-lg tracking-normal">
                  &apos;
                  <strong>
                    <span ref={surveyNameRef} />
                  </strong>
                  &apos; anketine ait sorular listeleniyor.
                </Text>
              </div>
            </header>

            <ul className="flex flex-col gap-4 m-0">
              {questions.map((question) => (
                <li key={question.ItemId} className="list-view">
                  {question.ItemName}
                </li>
              ))}
            </ul>

            <footer className="px-4 py-8 text-slate-400 font-bold text-xs text-center">
              3. Adım (Sorular)
            </footer>
          </div>
        </div>
      </Container>
    </React.Fragment>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  return { props: {} }
}
