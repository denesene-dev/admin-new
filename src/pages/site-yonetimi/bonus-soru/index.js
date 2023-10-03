import { useContext, useEffect, useState } from 'react'
import { apiUrl, checkCookie, findAuthToken, manipulateURL } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import axios from 'axios'
import { Button, Modal, Input, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { toast } from 'react-toastify'
import FlipCard from '@/components/custom/flip-card'
import { BonusContext } from '@/context/BonusContext'
import ImagePicker from '@/components/custom/ImagePicker'
import { useImageStore } from '@/store'

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)
  return { props: {} }
}

const inputProps = {
  flat: true,
  fullWidth: true,
  color: 'secondary',
  size: 'lg',
  status: 'secondary'
}

const BonusQuestionPage = () => {
  const router = useRouter()
  const [token] = findAuthToken()

  const [type, open, item] = useContext(BonusContext)

  const [modalType, setModalType] = type
  const [visible, setVisible] = open
  const [selectedItem, setSelectedItem] = item

  const [state, setState] = useState([])

  // form data
  const [Name, SetName] = useState('')
  const [HeaderName, SetHeaderName] = useState('')
  const [TotalScore, SetTotalScore] = useState('')
  const [loading, setLoading] = useState(false)

  const { isDataAvailable, postImage, setPreviewMode, reset } = useImageStore()

  const fetchBonusQuestions = async (signal = undefined) => {
    try {
      const { data } = await axios.get(
        process.env.NEXT_PUBLIC_API_URL +
          '/InterestQuestion/GetBonusQuestionTree',
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal
        }
      )

      const findHeaders = data?.filter((i) => i.RecordType == '1')

      if (data.length && findHeaders.length) setState(findHeaders)
    } catch (e) {
      if (axios.isCancel(e)) {
        return console.error('Request cancelled because component unmounted.')
      }

      console.error(e)
      toast.error('Bonus Sorular Getirilemedi.')
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    fetchBonusQuestions(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (modalType === 'edit' && Array.isArray(selectedItem)) {
      const { InterestImageUrl } = selectedItem[0]

      if (typeof InterestImageUrl === 'string' && InterestImageUrl.length > 0) {
        const photo = manipulateURL(InterestImageUrl)
        setPreviewMode(photo)
      }
    }
  }, [visible, modalType, selectedItem])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchBonusQuestionData() {
      try {
        const { data } = await axios.get(
          apiUrl(`Interest/${selectedItem?.InterestId}`),
          {
            headers: { Authorization: 'Bearer ' + token },
            signal: controller.signal
          }
        )

        const itemData = data[0]

        setSelectedItem(data)
        SetHeaderName(itemData?.HeaderName)
        SetName(itemData?.Name)
        SetTotalScore(itemData?.TotalScore)
      } catch (error) {
        toast.error('Bir hata oluştu!')
        console.error(error)
      }
    }

    if (modalType == 'edit' && Object.entries(selectedItem).length) {
      fetchBonusQuestionData()
    }

    return () => controller.abort()
  }, [modalType])

  useEffect(() => {
    const itemData = selectedItem[0]
    SetHeaderName(itemData?.HeaderName)
    SetName(itemData?.Name)
    SetTotalScore(itemData?.TotalScore)
  }, [selectedItem])

  const modalCloseHandler = () => {
    setVisible(false)
    setModalType('add_new_header')
    SetName('')
    SetHeaderName('')
    SetTotalScore('')
    reset()
  }

  const handleSubmit = async () => {
    setLoading(true)

    let method = modalType === 'add_new_header' ? 'post' : 'put'

    const messages = {
      add: {
        error: 'Yeni başlık eklenirken bir hata oluştu!',
        success: 'Yeni başlık başarıyla yüklendi.'
      },
      edit: {
        error: 'Başlık düzenlenirken bir hata oluştu!',
        success: 'Başlık başarıyla düzenlendi.'
      }
    }

    const $getMessage = (prop) =>
      messages[modalType === 'add_new_header' ? 'add' : 'edit'][prop]

    try {
      if (!Name || !HeaderName || !TotalScore) {
        throw new Error(
          'Lütfen tüm alanları eksiksiz doldurun ve tekrar gönderin.'
        )
      }

      if (modalType === 'add_new_header' && !isDataAvailable) {
        throw new Error('Lütfen bir resim seçin.')
      }

      let getId = selectedItem.length !== 0 ? selectedItem[0]?.Id : ''

      const formData = {
        Name,
        HeaderName,
        TotalScore,
        Id: getId,
        InterestTypeId: 5
      }

      const { status, data } = await axios[method](
        apiUrl(
          `Interest${
            modalType === 'edit' && String(getId).length > 0 ? '/' + getId : ''
          }`
        ),
        formData,
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )

      const { Id } = data

      if (modalType === 'add_new_header' && status == 201) {
        if (typeof Id === 'undefined' && isDataAvailable) {
          toast.error('Resim yüklenirken bir sorun oluştu.')
        } else {
          if (
            isDataAvailable &&
            !(await postImage('/PostInterestImage/' + Id))
          ) {
            toast.error('Seçtiğiniz resim ilgili bonus soruya eklenemedi.')
          }
        }
      } else if (modalType === 'edit' && status === 204) {
        if (Array.isArray(selectedItem) && selectedItem.length > 0) {
          const { Id: ID } = selectedItem[0]

          if (!ID && isDataAvailable) {
            toast.error('Bir sorun oluştu.')
          } else {
            if (
              isDataAvailable &&
              !(await postImage('/PostInterestImage/' + ID))
            ) {
              toast.error('Resim güncellenemedi.')
            }
          }
        }

        toast.success('Bonus sorut başarıyla güncellendi.')
      } else {
        alert()
        throw new Error($getMessage('error'))
      }

      SetName('')
      SetHeaderName('')
      SetTotalScore('')
      setVisible(false)
      fetchBonusQuestions()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Bonus Soru</title>
      </Head>
      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible}
        onClose={modalCloseHandler}
      >
        <Modal.Body
          className={`${
            loading ? 'pointer-events-none opacity-40 transition' : 'transition'
          }`}
        >
          <Text
            p
            className="text-lg font-semibold text-slate-800 dark:text-slate-300 tracking-wide text-center py-4"
          >
            {modalType === 'add_new_header'
              ? 'YENİ ANA BAŞLIK EKLE'
              : 'BONUS BAŞLIĞI DÜZENLE'}
          </Text>
          <Input
            {...inputProps}
            placeholder="Başlık Adı"
            value={Name}
            onChange={(e) => SetName(e.target.value)}
          />
          <Input
            {...inputProps}
            placeholder="Ekran Başlık Adı"
            value={HeaderName}
            onChange={(e) => SetHeaderName(e.target.value)}
          />
          <Input
            {...inputProps}
            placeholder="Toplam Puan"
            value={TotalScore}
            onChange={(e) => SetTotalScore(e.target.value)}
          />

          <ImagePicker />
        </Modal.Body>
        <Modal.Footer>
          <Button
            color="secondary"
            className="w-full mb-3"
            onClick={handleSubmit}
          >
            KAYDET
          </Button>
        </Modal.Footer>
      </Modal>
      <Container
        title="Bonus Soru"
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => {
              setVisible(true)
              setModalType('add_new_header')
            }}
          >
            Bonus Ekle
          </Button>
        }
      >
        {state.length > 0 ? (
          <section className="flex flex-wrap gap-y-4 gap-x-6 items-center justify-center w-full h-auto py-20">
            {state.map((item) => (
              <FlipCard
                data={item}
                key={item?.ItemId}
                updateGridFunction={fetchBonusQuestions}
              />
            ))}
          </section>
        ) : (
          <div className="flex flex-wrap gap-8 items-center justify-center w-full h-auto py-20">
            {Array(3)
              .fill()
              .map((i) => (
                <div
                  key={i}
                  style={{ border: '1px solid #888' }}
                  className="rounded-2xl w-[240px] h-[120px] bg-gray-100 dark:bg-gray-800 animate-bounce inline-flex items-center justify-center cursor-not-allowed"
                >
                  <span className="w-2/5 rounded-xl h-[16px] inline-block bg-gray-500 animate-pulse" />
                </div>
              ))}
          </div>
        )}
      </Container>
    </>
  )
}

export default BonusQuestionPage
