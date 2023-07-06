import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { FiEdit3 } from 'react-icons/fi'
import { MdOutlineDeleteOutline } from 'react-icons/md'
import { Button } from '@nextui-org/react'
import { $fetch, redirectUrl, title } from '@/utils'
import { Grid, Card, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useState } from 'react'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { Tooltip } from '@nextui-org/react'
import { useRouter } from 'next/router'
import { EditModal, DeleteModal, AddModal } from '@/components/modals'
import { findAuthToken } from '@/utils'
import { toast } from 'react-toastify'
import axios from 'axios'

const BonusQuestionPage = ({ data, interests }) => {
  const [token] = findAuthToken()
  const t = 'İlgi Alanları Soru Girişi'
  const pageTitle = title(t)
  const router = useRouter()

  const [modalState, setModalState] = useState(false)
  const [modalType, setModalType] = useState(null)
  const [selectedInterest, setSelectedInterest] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchBonusQuestions = async () => {
      try {
        const { data } = await axios.get(
          process.env.NEXT_PUBLIC_API_URL +
            '/InterestQuestion/GetBonusQuestionTree',
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        console.log(data)
      } catch (e) {
        console.error(e)
      }
    }

    return () => {
      controller.abort()
    }
  })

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
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Interest/${Id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      if (response.status !== 204) {
        throw new Error()
      }

      if (
        typeof values?.binaryImage !== 'undefined' &&
        values.binaryImage !== null
      ) {
        await axios.post(
          process.env.NEXT_PUBLIC_API_URL + '/PostInterestImage/' + Id,
          values.binaryImage,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
      }

      return window.location.reload()
    } catch (e) {
      toast.error('Başarısız!')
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
          />
        ) : modalType === 'new' ? (
          <AddModal
            state={modalState}
            setState={setModalState}
            type="ilgi_alanlari"
            title="Bonus Soru Kriteri Ekle"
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
            Bonus Kriter Ekle
          </Button>
        }
      >
        <Grid.Container
          gap={2}
          justify="center"
          className="max-w-6xl mx-auto py-6"
        >
          {data.map((item) => (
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

                <MockItem text={item.ItemName} imageUrl={item.imageUrl} />
              </div>
            </Grid>
          ))}
        </Grid.Container>
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  const data = await getServerSideData('InterestQuestion/GetBonusQuestioTree')

  const filteredData = data.props.data

  const interests = await $fetch('GetInterests')
  const response = []

  filteredData.forEach((_) => {
    let find = interests.filter((i) => i.Name === _.ItemName)[0] ?? false

    if (find !== false) {
      response.push({
        ..._,
        imageUrl: find.InterestImageUrl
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

export default BonusQuestionPage
