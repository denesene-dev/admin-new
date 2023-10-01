import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button } from '@nextui-org/react'
import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import { checkCookie, title } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { KisiselOzelliklerSoru } from '@/components/modals/kisisel-ozellikler-soru'
import { useState } from 'react'
import NewOptionModal from '@/components/modals/kisisel-ozellikler-secenek'

const PersonalPreferences = ({ data }) => {
  const t = 'Kişisel Özellikler Soru Girişi'
  const pageTitle = title(t)

  const [modalVisibility, setModalVisibility] = useState(false)
  const [newOptModal, setNewOptModal] = useState(false)
  const [modalType, setModalType] = useState('newQuestion')
  const [selectedItem, setSelectedItem] = useState(null)

  const editRow = (item) => {
    setModalType('editQuestion')
    setModalVisibility(true)
    setSelectedItem(item.InterestQuestionId)
  }

  const addOption = (item, token) => {
    setNewOptModal(true)
    setSelectedItem([item, token])
  }

  const optionsAction = (item) => {
    setModalType('options')
    setModalVisibility(true)
    console.log(data)
    setSelectedItem([item, data])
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
        selectedItem={selectedItem}
      />
      <NewOptionModal
        state={newOptModal}
        setState={setNewOptModal}
        item={selectedItem}
      />
      <Container
        title={t}
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => {
              setModalType('newQuestion')
              setModalVisibility(true)
              setSelectedItem(2)
            }}
          >
            Soru Ekle
          </Button>
        }
      >
        <CustomTable
          data={data}
          itemId={100002}
          editAction={editRow}
          addOptionAction={addOption}
          optionsAction={optionsAction}
        />
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);
  if (!isAuthorized) return { props: {} };
  return await getServerSideData('InterestQuestion/GetQuestionTree/true')
}

export default PersonalPreferences
