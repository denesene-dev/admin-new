import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button } from '@nextui-org/react'
import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import { title } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { KisiselOzelliklerSoru } from '@/components/modals/kisisel-ozellikler-soru'
import { useState } from 'react'
import { useCookies } from 'react-cookie'
import NewOptionModal from '@/components/modals/kisisel-ozellikler-secenek'

const PersonalPreferences = ({ data }) => {
  const t = 'Kişisel Özellikler Soru Girişi'
  const pageTitle = title(t)

  const [modalVisibility, setModalVisibility] = useState(false)
  const [newOptModal, setNewOptModal] = useState(false)

  const [cookies] = useCookies(['user'])
  const { adminUser } = cookies
  const [modalType, setModalType] = useState('newQuestion')

  const editRow = () => {
    setModalType('editQuestion')
    setModalVisibility(true)
  }

  const deleteRow = async ({ InterestQuestionId: itemId }) => {
    if (confirm('Silmek istediğinize emin misiniz?')) {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/InterestQuestion/${itemId}`,
        {
          method: 'delete',
          headers: {
            Authorization: 'Bearer ' + adminUser
          }
        }
      )

      if (response.status === 200) {
        return true
      }
      return undefined
    }
  }

  const addOption = () => {
    setNewOptModal(true)
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <KisiselOzelliklerSoru
        state={modalVisibility}
        setState={setModalVisibility}
        type={modalType}
        setType={setModalType}
      />
      <NewOptionModal state={newOptModal} setState={setNewOptModal} />
      <Container
        title={t}
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => setModalVisibility(true)}
          >
            Soru Ekle
          </Button>
        }
      >
        <CustomTable
          data={data}
          itemId={100002}
          editAction={editRow}
          deleteAction={deleteRow}
          addOptionAction={addOption}
        />
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('InterestQuestion/GetQuestionTree/true')
}

export default PersonalPreferences
