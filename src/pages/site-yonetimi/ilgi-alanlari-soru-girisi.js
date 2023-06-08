import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import { title } from '@/utils'
import { Grid, Card, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'

const InterestsPage = ({ data }) => {
  const t = 'İlgi Alanları Soru Girişi'
  const pageTitle = title(t)

  console.log(data)

  const MockItem = ({ text }) => {
    return (
      <Card
        css={{
          h: '100px',
          $$cardColor: '$colors$primary',
          cursor: 'pointer'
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
        </Card.Body>
      </Card>
    )
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container title={t}>
        <Grid.Container
          gap={2}
          justify="center"
          className="max-w-6xl mx-auto py-6"
        >
          {data.map((item) => (
            <Grid xs={6} md={3} key={item.ItemId}>
              <MockItem text={item.ItemName} />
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
