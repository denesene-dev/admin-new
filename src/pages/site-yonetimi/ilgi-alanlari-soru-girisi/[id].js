import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { $fetch, title } from '@/utils'
import { Button } from '@nextui-org/react'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { useState } from 'react'
import { KisiselOzelliklerSoru } from '@/components/modals/kisisel-ozellikler-soru'
import NewOptionModal from '@/components/modals/kisisel-ozellikler-secenek'

export async function getServerSideProps(ctx) {
  const itemId = ctx.query.id
  const fetchEndp = 'InterestQuestion/GetQuestionTree/false'

  const interests = await $fetch('GetInterests')
  const $data = await $fetch(fetchEndp)

  return {
    props: {
      ...(
        await getServerSideData(
          fetchEndp,
          (item) => item.ItemItemId === parseInt(itemId)
        )
      ).props,
      itemId,
      _title:
        Array.isArray($data) && $data.length > 0
          ? interests.filter((_) => _.Id === $data[0].InterestId)[0]?.Name
          : null,
      interests
    }
  }
}

export default function ItemDetail({ data, itemId, _title, interests }) {
  /* const t = `İlgi Alanları Soru Girişi Tablosu${
    _title !== null ? ` (${_title})` : ''
  }` */

  const [t, tt] = useState(
    Array.isArray(data) && interests.length > 0
      ? interests.filter((_) => _.Id === data[0].InterestId)[0]?.Name
      : ''
  )
  const title = `İlgi Alanları Soru Girişi Tablosu${
    t !== null ? ` (${t})` : ''
  }`

  const [modalVisibility, setModalVisibility] = useState(false)
  const [newOptModal, setNewOptModal] = useState(false)
  const [modalType, setModalType] = useState('')

  const editRow = () => {
    setModalType('editQuestion')
    setModalVisibility(true)
  }

  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>
      <KisiselOzelliklerSoru
        state={modalVisibility}
        setState={setModalVisibility}
        type={modalType}
        setType={setModalType}
      />
      <NewOptionModal state={newOptModal} setState={setNewOptModal} />
      <Container
        title={title}
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => {
              setModalType('newQuestion')
              setModalVisibility(true)
            }}
          >
            Soru Ekle
          </Button>
        }
      >
        <CustomTable
          data={data}
          itemId={itemId}
          editAction={editRow}
          filter={false}
          hideCol="order_no"
        />
      </Container>
    </>
  )
}
