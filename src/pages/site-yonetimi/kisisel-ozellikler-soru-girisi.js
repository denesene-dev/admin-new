import axios from 'axios'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button } from '@nextui-org/react'
import CustomTable from '@/components/custom/table'

// --------- Icons ----------------------------------------------------
import { HiOutlineViewGridAdd } from 'react-icons/hi'

const PersonalPreferences = ({ data }) => {
  const title = 'Kişisel Özellikler Soru Girişi'

  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>
      <Container
        title={title}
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
        <CustomTable data={data} itemId={100002} />
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  const { data } = await axios.get(
    `${process.env['NEXT_PUBLIC_API_URL']}/InterestQuestion/GetQuestionTree/true`
  )

  return {
    props: {
      data
    }
  }
}

export default PersonalPreferences
