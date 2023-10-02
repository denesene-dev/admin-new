import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { FiEdit3 } from 'react-icons/fi'
import { MdOutlineDeleteOutline } from 'react-icons/md'
import { Button } from '@nextui-org/react'
import {
  $fetch,
  apiUrl,
  checkCookie,
  manipulateURL,
  redirectUrl,
  title
} from '@/utils'
import { Grid, Card, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { Tooltip } from '@nextui-org/react'
import { useRouter } from 'next/router'
import { EditModal, DeleteModal, AddModal } from '@/components/modals'
import { findAuthToken } from '@/utils'
import { toast } from 'react-toastify'
import { useImageStore } from '@/store'
import axios from 'axios'

const InterestsPage = ({ data, interests }) => {
  const [token] = findAuthToken()
  const t = 'İlgi Alanları Soru Girişi'
  const pageTitle = title(t)
  const router = useRouter()

  const [interests_, setInterests] = useState(data)
  const [modalState, setModalState] = useState(false)
  const [modalType, setModalType] = useState(null)
  const [selectedInterest, setSelectedInterest] = useState(null)

  const { isDataAvailable, setPreviewMode, reset, postImage } = useImageStore()

  useEffect(() => {
    if (
      modalType === 'edit' &&
      modalState === true &&
      typeof selectedInterest.imageUrl === 'string' &&
      selectedInterest.imageUrl.length > 0
    ) {
      const photo = manipulateURL(selectedInterest.imageUrl)

      setPreviewMode(photo)
    }
  }, [modalState, modalType, selectedInterest])

  const updateInterestData = useCallback(async () => {
    try {
      let result = []

      const data = await $fetch('InterestQuestion/GetQuestionTree/false')
      const interests = await $fetch('GetInterests')

      data.forEach((_) => {
        const find =
          interests.filter((i) => i?.Name === _?.ItemName)[0] ?? false

        if (find !== false) {
          result.push({
            ..._,
            imageUrl: find?.InterestImageUrl
          })
        }
      })

      setInterests(result)
    } catch (err) {
      console.error(err)
      toast.error('Beklenmedik Hata!')
    }
  }, [])

  // EDIT MODAL STATEMENTS
  const [interestName, setInterestName] = useState('')
  const [interestHeader, setInterestHeader] = useState('')
  const [interestTotalScore, setInterestTotalScore] = useState('')

  const inputValues = {
    name: [interestName, setInterestName],
    header: [interestHeader, setInterestHeader],
    totalScore: [interestTotalScore, setInterestTotalScore]
  }

  const handleDelete = (i) => {
    setModalState(true)
    setModalType('delete')
    setSelectedInterest(i.InterestId)
  }

  const handleEdit = (item) => {
    setModalState(true)
    setModalType('edit')
    setSelectedInterest(item)
  }

  const submitForm = async (values) => {
    const Id = values?._item?.InterestId

    const payload = {
      Id,
      HeaderName: values.header,
      InterestTypeId: 2,
      IsPersonalInfo: 0,
      Name: values.name,
      TotalScore: values.totalScore
    }

    try {
      const { status } = await axios.put(apiUrl(`Interest/${Id}`), payload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (status !== 204) {
        throw new Error()
      }

      if (isDataAvailable && !(await postImage('/PostInterestImage/' + Id))) {
        toast.error('Seçtiğiniz resim ilgili soruya eklenemedi.')
      }

      setModalState(false)
      setModalType(null)
      setInterestName('')
      setInterestHeader('')
      setInterestTotalScore('')
      reset()
      updateInterestData()
    } catch (e) {
      toast.error('Lütfen tüm alanları eksiksiz doldurduğunuzdan emin olun.')
      console.error('Fetch error: ', e)
    }
  }

  const MockItem = ({ text, imageUrl }) => {
    return (
      <Card
        css={{
          h: '120px',
          $$cardColor: '$colors$secondary',
          cursor: 'pointer',
          position: 'relative'
        }}
      >
        <Card.Body>
          <Text
            h6
            size={15}
            color="white"
            css={{ m: 0, h: '100%', d: 'flex', ai: 'center', jc: 'center' }}
          >
            {text}
          </Text>
          <Image src={imageUrl} fill alt={text} className={s['image-box']} />
          <div className={s['purple-overlay']} />
        </Card.Body>
      </Card>
    )
  }

  const $new = () => {
    setModalState(true)
    setModalType('new')
  }

  return (
    <>
      {modalState === true ? (
        modalType === 'edit' ? (
          <EditModal
            state={modalState}
            setState={setModalState}
            params={{
              selectedInterest,
              inputValues,
              interests
            }}
            handleSubmit={submitForm}
            type="ilgi_alanlari"
            title="İlgi Alanını Düzenle"
          />
        ) : modalType === 'delete' ? (
          <DeleteModal
            state={modalState}
            setState={setModalState}
            params={{
              selectedInterestId: selectedInterest
            }}
            type="ilgi_alanlari"
            title="Silmek istediğine emin misin?"
            callbackFnc={updateInterestData}
          />
        ) : modalType === 'new' ? (
          <AddModal
            state={modalState}
            setState={setModalState}
            type="ilgi_alanlari"
            title="Yeni İlgi Alanı Oluştur"
            callbackFnc={updateInterestData}
          />
        ) : null
      ) : null}

      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={$new}
          >
            İlgi Alanı Ekle
          </Button>
        }
      >
        <Grid.Container
          gap={2}
          justify="center"
          className="max-w-6xl mx-auto py-6"
        >
          {interests_.map((item) => (
            <Grid
              xs={6}
              md={3}
              key={item.ItemId}
              onClick={(event) => {
                const { tagName } = event.target
                if (tagName === 'H6' || tagName === 'DIV') {
                  router.push(
                    redirectUrl(item?.ItemId ?? -1, [
                      'site-yonetimi',
                      'ilgi-alanlari-soru-girisi'
                    ])
                  )
                }
              }}
            >
              <div className="relative w-full h-full">
                <button
                  className="absolute top-2 right-8 border-0 inline-flex items-center justify-center cursor-pointer z-10 bg-transparent text-white rounded-full h-[25px] w-[25px]"
                  onClick={() => handleEdit(item)}
                >
                  <Tooltip content="Düzenle" color="primary">
                    <FiEdit3
                      className="hover:text-blue-500 transition-all"
                      size={20}
                    />
                  </Tooltip>
                </button>
                <button
                  className="absolute top-2 right-2 border-0 inline-flex items-center justify-center cursor-pointer z-10 bg-transparent text-white rounded-full h-[25px] w-[25px]"
                  onClick={() => handleDelete(item)}
                >
                  <Tooltip content="Sil" color="error">
                    <MdOutlineDeleteOutline
                      className="hover:text-red-500 transition-all"
                      size={20}
                    />
                  </Tooltip>
                </button>

                <MockItem
                  text={item?.ItemName}
                  imageUrl={
                    typeof item?.imageUrl !== 'undefined' &&
                    item.imageUrl !== null &&
                    item.imageUrl.length > 0
                      ? manipulateURL(item.imageUrl)
                      : ''
                  }
                />
              </div>
            </Grid>
          ))}
        </Grid.Container>
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  const data = await getServerSideData('InterestQuestion/GetQuestionTree/false')

  const filteredData = data.props.data

  const interests = await $fetch('GetInterests')
  const response = []

  filteredData.forEach((_) => {
    let find = interests.filter((i) => i?.Name === _?.ItemName)[0] ?? false

    if (find !== false) {
      response.push({
        ..._,
        imageUrl: find?.InterestImageUrl
      })
    }
  })

  return {
    props: {
      data: response,
      interests
    }
  }
}

export default InterestsPage
