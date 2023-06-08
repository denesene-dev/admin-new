import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { Button } from '@nextui-org/react'
import { $fetch, redirectUrl, title } from '@/utils'
import { Grid, Card, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import s from '@/styles/table.module.css'
import { useRouter } from 'next/router'

const InterestsPage = ({ data }) => {
  const t = 'İlgi Alanları Soru Girişi'
  const pageTitle = title(t)
  const router = useRouter()

  const [images, setImages] = useState([])

  useEffect(() => {
    $fetch('GetInterests').then((res) => setImages(res))
  }, [])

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
            Soru Ekle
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
              onClick={() =>
                router.push(
                  redirectUrl(item?.ItemId ?? -1, [
                    'site-yonetimi',
                    'ilgi-alanlari-soru-girisi'
                  ])
                )
              }
            >
              <MockItem text={item.ItemName} imageUrl={getImageUrl(item)} />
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
