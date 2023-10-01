import Criterias from '@/components/layout/criterias'
import { Button } from '@nextui-org/react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { Fragment } from 'react'
import { BsArrowLeftShort } from 'react-icons/bs'
import Container from '@/components/layout/content'
import { checkCookie } from '@/utils'

export const getServerSideProps = async (ctx) => {
  await checkCookie(ctx);
  return { props: {} };
}

export default function KriterlerSayfasi() {
  const { query, back } = useRouter()
  const { InterestId } = query

  return (
    <Fragment>
      <Head>
        <title>Bonus Başlık Kriterleri</title>
      </Head>
      <Container
        title="Bonus Başlık Kriterleri"
        endContent={
          <Button color="secondary" onClick={back}>
            <BsArrowLeftShort size={24} /> Geri Git
          </Button>
        }
      >
        <Criterias type={3} $id={InterestId} />
      </Container>
    </Fragment>
  )
}
