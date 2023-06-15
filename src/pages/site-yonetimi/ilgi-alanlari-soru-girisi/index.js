import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { FiEdit3 } from 'react-icons/fi'
import { MdOutlineDeleteOutline } from 'react-icons/md'
import { Button } from '@nextui-org/react'
import { $fetch, redirectUrl, title } from '@/utils'
import { Grid, Card, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { Tooltip } from '@nextui-org/react'
import { useRouter } from 'next/router'
import { EditModal, DeleteModal } from '@/components/modals'

const InterestsPage = ({ data }) => {
  const t = 'İlgi Alanları Soru Girişi'
  const pageTitle = title(t)
  const router = useRouter()

  const [images, setImages] = useState([])
  const [modalState, setModalState] = useState(false)
  const [modalType, setModalType] = useState(null)

  useEffect(() => {
    $fetch('GetInterests').then((res) => setImages(res))
  }, [])

  const handleDelete = () => {
    setModalState(true)
    setModalType('delete')
  }

  const handleEdit = () => {
    setModalState(true)
    setModalType('edit')
  }

  /**
   * @param {object} data_item
   * @returns {string}
   */
  const getImageUrl = (data_item) => {
    const { ItemName } = data_item

    if (typeof ItemName === 'undefined')
      throw new Error('item name is required')
    let find = images.filter((i) => i.Name === ItemName)

    if (!find.length) return false

    return find[0]?.InterestImageUrl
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

  return (
    <>
      {modalState === true ? (
        modalType === 'edit' ? (
          <EditModal type="ilgi_alanlari" />
        ) : modalType === 'delete' ? (
          <DeleteModal type="ilgi_alanlari" />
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
              <div className="relative w-full h-full ">
                <button
                  className="absolute top-2 right-8 border-0 inline-flex items-center justify-center cursor-pointer z-10 bg-transparent text-white rounded-full h-[25px] w-[25px]"
                  onClick={handleEdit}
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
                  onClick={handleDelete}
                >
                  <Tooltip content="Sil" color="error">
                    <MdOutlineDeleteOutline
                      className="hover:text-red-500 transition-all"
                      size={20}
                    />
                  </Tooltip>
                </button>

                <MockItem text={item.ItemName} imageUrl={getImageUrl(item)} />
              </div>
            </Grid>
          ))}
        </Grid.Container>
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  let idS = []

  for (let i = 1; i <= 17; i++) {
    if (i === 2) continue

    if (i < 10) {
      idS.push(parseInt(`10000${i}`))
    } else {
      idS.push(parseInt(`1000${i}`))
    }
  }

  return await getServerSideData(
    'InterestQuestion/GetQuestionTree/false',
    (item) => idS.includes(item?.ItemId)
  )
}

export default InterestsPage
