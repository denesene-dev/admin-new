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

  const brandNameRef = React.useRef(null)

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

  const { brands, brandSurveys } = React.useMemo(() => {
    return new QuestionTree(data)
  }, [data])

  const setBrandName = React.useCallback((name) => {
    if (brandNameRef.current && brandNameRef.current !== null) {
      brandNameRef.current.textContent = name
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

  console.log(currentStep)

  return (
    <React.Fragment>
      <Head>
        <title>Kutu Anketleri</title>
      </Head>

      <Container
        title={`Kutu Anketleri (${currentStep + 1} / 3)`}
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
                <Button
                  icon={<MdArrowBackIosNew />}
                  size="xs"
                  color="error"
                  onPress={() => {
                    setCurrentStep(0)
                    setTimeout(() => {
                      setSurveys([])
                    }, 250)
                  }}
                  flat
                >
                  Geri
                </Button>

                <Text h6 className="mb-0 font-normal text-lg tracking-normal">
                  <span ref={brandNameRef}>Damla</span> markasına ait anketler
                  listeleniyor.
                </Text>
              </div>
            </header>

            <p className="my-4 font-medium">
              Anketlere tıklayarak ilgili soruları görüntüleyebilir,
              düzenleyebilir veya silebilirsiniz.
            </p>

            <ul className="flex flex-col gap-4 m-0">
              {surveys.map((survey) => (
                <li
                  key={survey.ItemId}
                  onClick={() => setCurrentStep(2)}
                  className="shadow-xl border border-solid rounded-xl border-black/20 p-4 cursor-default hover:border-black/50 transition-colors"
                >
                  {survey.ItemName}
                </li>
              ))}
            </ul>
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
            <button onClick={() => setCurrentStep((prev) => --prev)}>
              prev
            </button>
            <p>questions</p>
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
