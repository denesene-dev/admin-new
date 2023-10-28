import { formatDate } from '@/pages/kutu/kutu-tanim'
import { apiUrl, dotnetFetcher, findAuthToken } from '@/utils'
import { Alert } from '@mui/material'
import { Button, Modal, Text, Table } from '@nextui-org/react'
import axios from 'axios'
import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BsPersonCheckFill } from 'react-icons/bs'
import { toast } from 'react-toastify'

const INITIAL_MODAL_STATE = {
  isVisible: false,
  header: '',
  actions: {
    no: () => {},
    yes: () => {}
  }
}

const dynamicText = [
  'Eşleşme Bekleniyor',
  'Eşleşme Yapıldı',
  'Eşleşme Uygulandı'
]

const TYPE_CONFIG = [
  {
    id: 'pre-match',
    get: 'Matching/GetMatchInfos',
    do: 'Matching/Match',
    apply: 'Matching/Apply',
    SUCCESS: 'Ön eşleştirme başarıyla tamamlandı!'
  },
  {
    id: 'final-match',
    get: 'Matching/GetFinalMatchingSummeries',
    do: 'Matching/FinalMatch',
    apply: 'Matching/FinalApply',
    SUCCESS: 'Final eşleştirmesi başarıyla tamamlandı!'
  }
]

const getStep = (per) => {
  let returnVal

  switch (per) {
    case 0:
      returnVal = 1
      break
    case 50:
      returnVal = 2
      break
    case 100:
      returnVal = 3
      break
    default:
      returnVal = 0
      break
  }

  return returnVal
}

const MatcingDetails = ({ matches }) => (
  <Table
    css={{
      height: 'auto',
      minWidth: '100%'
    }}
  >
    <Table.Header>
      <Table.Column>Kriter Açıklaması</Table.Column>
      <Table.Column align="center">Eşleşen Üye Sayısı</Table.Column>
    </Table.Header>
    <Table.Body>
      {matches?.BoxMatchingDetails.map((match) => (
        <Table.Row key={match?.DetailId}>
          <Table.Cell>{match?.Detail}</Table.Cell>
          <Table.Cell>
            <p className="text-center font-semibold text-[#7408a6]">
              {match?.NofMembers}
            </p>
          </Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
)

const BoxRequestsTable = ({ data }) => {
  const finalData = [
    `Başlangıç Tarihi: <b>${formatDate(data?.SelectionStartDate)}</b>`,
    `Bitiş Tarihi: <b>${formatDate(data?.SelectionEndDate)}</b>`,
    `Kalan Gün Sayısı: <b>${data?.RestOfSelectionDay}</b>`,
    `Toplam Kutu Adedi: <b>${data?.NofBoxes}</b>`,
    `Talep Edilen Üye Sayısı: <b>${data?.NofRequestedMembers}</b>`,
    `Talebi Reddedilen Üye Sayısı: <b>${data?.NofRejectedMembers}</b>`,
    `Teslim Edilen Kutu Adedi: <b>${data?.NofDeliveredBoxes}</b>`
  ]

  return (
    <div className="border-2 border-dashed border-[#7408a6] rounded-lg p-3 grid grid-cols-2 gap-3 mt-4">
      {finalData.map((i, idx) => (
        <div dangerouslySetInnerHTML={{ __html: i }} key={idx} />
      ))}
    </div>
  )
}

export default function BoxMatcing({ boxId, type }) {
  const [token] = findAuthToken()

  const [matches, setMatches] = useState(null)
  const [progressPercentage, setProgressPercantege] = useState(0)
  const [gap, setGap] = useState(0)
  const [modal, setModal] = useState(INITIAL_MODAL_STATE)
  const [isLoading, setIsLoading] = useState(false)

  const closeModal = () => {
    setModal(INITIAL_MODAL_STATE)
  }

  const findMatchObj = TYPE_CONFIG.find((m) => m.id === type)

  const currentStep = getStep(progressPercentage)
  const text = dynamicText[currentStep - 1]
  const isFinalMatchingScreen =
    type === 'final-match' && matches?.BoxMatchingDetails?.length > 0

  const progressRef = useRef(null)

  const getMatches = async () => {
    const { data } = await axios.get(apiUrl(`${findMatchObj.get}/${boxId}`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })

    setMatches(data)
  }

  const doBoxMatching = async () => {
    setIsLoading(true)
    try {
      const { data } = await axios.get(apiUrl(`${findMatchObj.do}/${boxId}`), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setMatches(data)
      toast.success('Kutu eşleştirilmesi başarıyla tamamlandı!')
    } catch (e) {
      // An error recieved
      toast.error('Kutu eşleştirilemedi: ' + e.message)
    } finally {
      setIsLoading(false)
      closeModal()
    }
  }

  const applyBoxMatching = async () => {
    setIsLoading(true)

    try {
      await axios.get(apiUrl(`${findMatchObj.apply}/${boxId}`), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      await getMatches()

      toast.success('Eşleştirme başarıyla uygulandı!')
    } catch (e) {
      // An error recieved
      toast.error('Eşleştirme uygulanamadı: ' + e.message)
    } finally {
      setIsLoading(false)
      closeModal()
    }
  }

  useEffect(() => {
    getMatches()
  }, [])

  useEffect(() => {
    if (matches !== null) {
      const { StatusId } = matches

      if (type === 'pre-match') {
        switch (StatusId) {
          case 1:
            setProgressPercantege(50)
            break
          case 2:
            setProgressPercantege(100)
            break
          default:
            setProgressPercantege(0)
        }
      }

      if (type === 'final-match') {
        if (StatusId === 4) setProgressPercantege(100)
      }
    }
  }, [matches])

  useEffect(() => {
    const calculateGap = () => {
      if (progressRef?.current !== null) {
        const PROGRESS_WIDTH = progressRef.current.offsetWidth

        if (currentStep === 2) {
          setGap(Math.floor(PROGRESS_WIDTH / currentStep) - 42)
        }

        if (currentStep === 3) {
          setGap(PROGRESS_WIDTH - 42)
        }
      }
    }

    window.addEventListener('resize', calculateGap)

    calculateGap()

    return () => {
      window.removeEventListener('resize', calculateGap)
    }
  }, [currentStep])

  if (matches && matches?.StatusId === null) {
    return (
      <div className="py-10 flex items-center justify-center flex-col gap-5">
        <div className="max-w-xl">
          <Alert severity="warning">Lütfen önce ön eşleştirme yapınız!</Alert>
          <p className="mt-4 py-2 text-lg text-gray-500">
            Final eşleştirmesi yapabilmeniz için ön eşleştirme işlemini
            tamamlamış olmanız gerekmektedir. Lütfen ilgili alana gidip
            eşleştirmeyi yaptığınızdan emin olunuz.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Modal closeButton blur open={modal.isVisible} onClose={closeModal}>
        <Modal.Header>
          <Text h4>{modal.header}</Text>
        </Modal.Header>
        <Modal.Body>
          <div
            className={`grid grid-cols-2 gap-4 transition-all relative ${
              isLoading ? 'opacity-40' : ''
            }`}
          >
            <Button
              flat
              color="error"
              auto
              onClick={modal.actions.no}
              className={isLoading ? 'pointer-events-none select-none' : ''}
            >
              Hayır
            </Button>
            <Button
              flat
              color="success"
              auto
              onClick={modal.actions.yes}
              className={isLoading ? 'pointer-events-none select-none' : ''}
            >
              Evet
            </Button>
          </div>
        </Modal.Body>
      </Modal>
      <div className="p-4">
        <section ref={progressRef}>
          <div
            className="mb-3 inline-block h-[42px]"
            style={{ marginLeft: `${gap}px` }}
          >
            {type === 'pre-match' && (
              <span
                className={`w-[42px] inline-flex font-bold text-lg mr-2 items-center justify-center text-white h-full rounded-full bg${
                  currentStep === 3 ? '-green-500' : '-[#7408a6]'
                }`}
              >
                {currentStep}
              </span>
            )}
          </div>
          <div className="relative h-[34px] w-full rounded-2xl bg-[#7408a6]/10 overflow-hidden border">
            <span
              className={`absolute top-0 left-0 h-full inline-block bg${
                currentStep === 3 ? '-green-500' : '-[#7408a6]'
              } rounded-2xl shadow-2xl transition-all`}
              style={{
                width: `${progressPercentage}%`
              }}
            />
          </div>
          <div className="py-2 px-4 font-semibold tracking-tight text-green-500">
            Durum: {text}
          </div>
        </section>

        {currentStep === 1 && (
          <div
            className={`relative p-3 mt-3 flex items-center justify-center gap-4 h-${
              isFinalMatchingScreen ? 'auto' : '[320px]'
            }`}
          >
            {type === 'pre-match' && (
              <Image
                src="/images/box-matching.jpg"
                width={250}
                height={250}
                alt="box_matching_asset"
              />
            )}
            <div
              className={`${isFinalMatchingScreen ? 'w-full' : 'max-w-xl'} p-2`}
            >
              {!isFinalMatchingScreen || type === 'pre-match' ? (
                <>
                  <h2 className="-tracking-[3px] text-slate-700">
                    Henüz eşitleme yapılmadı
                  </h2>
                  <p className="text-gray-400 leading-6 mb-4">
                    Aşağıdaki butona tıklayarak kutu eşleştirmesini
                    yapabilirsiniz. Eşleştirme yaptıktan sonra aşağıdaki tabloda
                    eşleştirme bilgileri listelenecektir.
                  </p>
                </>
              ) : null}

              {isFinalMatchingScreen ? (
                <div className="grid grid-cols-2 gap-4 pb-10">
                  <div>
                    <h3 className="text-center">Kutu Talep Durumu</h3>
                    <BoxRequestsTable data={matches} />
                  </div>
                  <div>
                    <h3 className="text-center">Son eşleştirilme detayları</h3>
                    <MatcingDetails matches={matches} />
                  </div>
                </div>
              ) : null}

              <div
                className={`flex gap-4 ${
                  isFinalMatchingScreen ? 'items-center justify-center' : ''
                }`}
              >
                <Button
                  auto
                  color="secondary"
                  rounded
                  flat
                  onPress={() => {
                    setModal({
                      isVisible: true,
                      header: 'Kutu eşleştirilsin mi?',
                      actions: {
                        no: closeModal,
                        yes: doBoxMatching
                      }
                    })
                  }}
                >
                  Kutuyu Eşleştir
                </Button>
                {type === 'final-match' && (
                  <Button
                    icon={<BsPersonCheckFill />}
                    color="success"
                    flat
                    rounded
                    onPress={() => {
                      setModal({
                        isVisible: true,
                        header:
                          'Bu işlemin geri dönüşü olmayacaktır. İstediğinize emin misiniz?',
                        actions: {
                          no: closeModal,
                          yes: async () => {
                            try {
                              await dotnetFetcher.post(
                                `/cargo/cargo-step/${boxId}`
                              )

                              await dotnetFetcher.post('/cargo/sms', {
                                boxId: boxId
                              })

                              alert('running here!')

                              await getMatches()
                            } catch (error) {
                              console.error("Couldn't apply cargo step")
                              toast.error('Eşleşme Uygulanamadı')
                            }
                          }
                        }
                      })
                    }}
                  >
                    Eşleşmeyi Uygula
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="p-4 mt-2">
            <div className="flex justify-between items-start mb-3 p-2">
              <div className="max-w-3xl">
                <h3 className="leading-6">Eşleştirme Sonucu</h3>
                <p className="leading-5 text-gray-400">
                  Kutu eşleştirmesi başarıyla yapıldı ve aşağıda eşleştirme
                  sonucu listelendi. Eşitlemeyi tamamlamak için eşleştirmeyi
                  uygulama butonuna tıklayın!
                </p>
              </div>
              <Button
                icon={<BsPersonCheckFill />}
                color="success"
                onPress={() => {
                  setModal({
                    isVisible: true,
                    header:
                      'Bu işlemin geri dönüşü olmayacaktır. İstediğinize emin misiniz?',
                    actions: {
                      no: closeModal,
                      yes: applyBoxMatching
                    }
                  })
                }}
              >
                Eşleşmeyi Uygula
              </Button>
            </div>
            <MatcingDetails matches={matches} />
          </div>
        )}

        {currentStep === 3 && (
          <div className="max-w-2xl mx-auto">
            <div className="p-4 mt-10 h-[320px] flex items-center justify-center gap-4">
              <Image
                src="/images/done.svg"
                width={120}
                height={120}
                alt="done"
              />
              <div>
                <h3 className="text-slate-700">{findMatchObj.SUCCESS}</h3>
                <p className="leading-6 text-gray-500">
                  Eşleştirme uygulandı, aşağıdali butona tıklayarak eşleştirilme
                  detaylarını görebilirsiniz.
                </p>
              </div>
            </div>
            <details>
              {matches?.BoxMatchingDetails?.length > 0 ? (
                <MatcingDetails matches={matches} />
              ) : (
                <p className="py-2 px-5 font-semibold tracking-tighter">
                  Herhangi bir detay bulunamadı..
                </p>
              )}
            </details>
          </div>
        )}
      </div>
    </>
  )
}
