import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button } from '@nextui-org/react'
import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import { title } from '@/utils'

// --------- Icons ----------------------------------------------------
import { HiOutlineViewGridAdd } from 'react-icons/hi'

const PersonalPreferences = ({ data }) => {
  const t = 'Kişisel Özellikler Soru Girişi'
  const pageTitle = title(t)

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
        <CustomTable data={data} itemId={100002} />
      </Container>
    </>
  )
}

//InterestQuestion/GetQuestionTree/true

export const getServerSideProps = async () => {
  return await getServerSideData('InterestQuestion/GetQuestionTree/true')
}

export default PersonalPreferences
