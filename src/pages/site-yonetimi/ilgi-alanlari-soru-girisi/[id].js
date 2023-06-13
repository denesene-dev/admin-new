import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { title } from '@/utils'
import { Button } from '@nextui-org/react'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { useState } from 'react'
import { KisiselOzelliklerSoru } from '@/components/modals/kisisel-ozellikler-soru'
import NewOptionModal from '@/components/modals/kisisel-ozellikler-secenek'

export async function getServerSideProps(ctx) {
  const itemId = ctx.query.id

  return {
    props: {
      ...(
        await getServerSideData(
          'InterestQuestion/GetQuestionTree/false',
          (item) => item.ItemItemId === parseInt(itemId)
        )
      ).props,
      itemId
    }
  }
}

export default function ItemDetail({ data, itemId }) {
  const t = 'İlgi Alanları Soru Girişi Tablosu'

  const [modalVisibility, setModalVisibility] = useState(false)
  const [newOptModal, setNewOptModal] = useState(false)
  const [modalType, setModalType] = useState('newQuestion')

  const editRow = () => {
    setModalType('editQuestion')
    setModalVisibility(true)
  }

  const addOption = () => {
    setNewOptModal(true)
  }

  return (
    <>
      <Head>
        <title>{title(t)}</title>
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
          itemId={itemId}
          filter={false}
          hideCol="order_no"
          editAction={editRow}
          addOptionAction={addOption}
        />
      </Container>
    </>
  )
}
