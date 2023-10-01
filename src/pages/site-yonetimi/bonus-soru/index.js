import { useContext, useEffect, useState } from 'react'
import { apiUrl, checkCookie, findAuthToken } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import axios from 'axios'
import { Button, Modal, Input, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { hideSidebar } from '@/components/modals/helpers'
import { toast } from 'react-toastify'
import FlipCard from '@/components/custom/flip-card'
import Image from 'next/image'
import { BonusContext } from '@/context/BonusContext'

export const getServerSideProps = async (ctx) => {
  await checkCookie(ctx);
  return { props: {} };
}

const inputProps = {
  clearable: true,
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
  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState(null)

  // form data
  const [Name, SetName] = useState('')
  const [HeaderName, SetHeaderName] = useState('')
  const [TotalScore, SetTotalScore] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchBonusQuestions = async () => {
      try {
        const { data } = await axios.get(
          process.env.NEXT_PUBLIC_API_URL +
            '/InterestQuestion/GetBonusQuestionTree',
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        )

        const findHeaders = data?.filter((i) => i.RecordType == '1')

        if (data.length && findHeaders.length) setState(findHeaders)
      } catch (e) {
        if (axios.isCancel(e)) {
          return console.error('Request cancelled because component unmounted.')
        }

        console.error(e)
        alert('an error has occurred, please check out console')
      }
    }

    fetchBonusQuestions()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    hideSidebar(visible)
  }, [visible])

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
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    const formData = new FormData()
    const fileReader = new FileReader()

    fileReader.onload = (event) => {
      const result = event.target.result
      setPreview(result)
    }

    fileReader.readAsBinaryString(file)

    formData.append('image', file)
    setBinaryData(formData)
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
      if (
        !Name ||
        !HeaderName ||
        !TotalScore ||
        (selectedItem.length == 0 && !preview)
      )
        throw new Error(
          'Lütfen tüm alanları eksiksiz doldurun ve tekrar gönderin!'
        )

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

      if (
        modalType == 'add_new_header' &&
        status == 201 &&
        typeof Id !== 'undefined'
      ) {
        const { status } = await axios.post(
          apiUrl('PostInterestImage/' + Id),
          binaryData,
          {
            headers: { Authorization: 'Bearer ' + token }
          }
        )

        if (status != 201) throw new Error('Resim yüklenemedi.')

        toast.success($getMessage('success'))

        setTimeout(() => {
          router.reload()
        }, 1000)
      } else if (modalType === 'edit' && status === 204) {
        toast.success('Başarıyla güncellendi!')
        setTimeout(() => {
          router.reload()
        }, 1000)
      } else {
        throw new Error($getMessage('error'))
      }
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
      SetName('')
      SetHeaderName('')
      SetTotalScore('')
      setBinaryData(null)
      setPreview(null)
      setVisible(false)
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
        <Modal.Header>
          <Text id="modal-title" size={18}>
            {modalType === 'add_new_header'
              ? 'YENİ ANA BAŞLIK EKLE'
              : 'BONUS BAŞLIĞI DÜZENLE'}
          </Text>
        </Modal.Header>
        <Modal.Body
          className={`${
            loading ? 'pointer-events-none opacity-40 transition' : 'transition'
          }`}
        >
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
          <div
            className="flex justify-center items-center w-full flex-col gap-3"
            style={{
              padding: binaryData !== null ? '0 1em' : '0',
              alignItems: binaryData !== null ? 'center' : 'flex-start'
            }}
          >
            <input type="file" onChange={handleFileChange} />
            {preview && (
              <div className="w-[275px] h-[225px] overflow-hidden rounded-2xl relative">
                <Image
                  src={`data:image/jpeg;base64,${btoa(preview)}`}
                  alt="Uploaded"
                  className="object-fit w-full h-full object-cover"
                  fill={true}
                />
              </div>
            )}
            {!preview && selectedItem.length > 0 && (
              <div className="w-[275px] h-[225px] overflow-hidden rounded-2xl relative mx-auto">
                <Image
                  src={selectedItem[0]?.InterestImageUrl}
                  alt="Bonus soru"
                  className="object-fit w-full h-full object-cover"
                  fill={true}
                />
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button color="secondary" className="w-full" onClick={handleSubmit}>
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
              <FlipCard data={item} key={item?.ItemId} />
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
                  className="rounded-2xl w-[240px] h-[120px] bg-gray-100 animate-bounce inline-flex items-center justify-center cursor-not-allowed"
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
