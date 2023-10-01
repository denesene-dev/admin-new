import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { $fetch, checkCookie } from '@/utils'
import { Button } from '@nextui-org/react'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { useState } from 'react'
import { KisiselOzelliklerSoru } from '@/components/modals/kisisel-ozellikler-soru'
import NewOptionModal from '@/components/modals/kisisel-ozellikler-secenek'

export async function getServerSideProps(ctx) {
  const isAuthorized = await checkCookie(ctx);

  if (!isAuthorized) return { props: {} };

  const itemId = ctx.query.id
  const fetchEndp = 'InterestQuestion/GetQuestionTree/false'

  const interests = await $fetch('GetInterests')
  const $data = await $fetch(fetchEndp)
  const options = await $fetch('InterestQuestion/GetQuestionTree/true')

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
      interests,
      interestOption: options
    }
  }
}

export default function ItemDetail({
  data,
  itemId,
  interests,
  interestOption
}) {
  const [t] = useState(
    Array.isArray(data) &&
      interests.length > 0 &&
      typeof interests.filter((_) => _.Id === data[0]?.InterestId)[0]?.Name !==
        'undefined'
      ? interests.filter((_) => _.Id === data[0]?.InterestId)[0]?.Name
      : ''
  )
  const title = `İlgi Alanları Soru Girişi Tablosu${
    t !== null ? ` (${t})` : ''
  }`

  const [modalVisibility, setModalVisibility] = useState(false)
  const [newOptModal, setNewOptModal] = useState(false)
  const [modalType, setModalType] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)

  const editRow = (item) => {
    setModalType('editQuestion')
    setSelectedItem(item?.InterestQuestionId)
    setModalVisibility(true)
  }

  const addOption = (item, token) => {
    setNewOptModal(true)
    setSelectedItem([item, token])
  }

  const optionsAction = (item) => {
    setModalType('options')
    setModalVisibility(true)
    setSelectedItem([item, interestOption])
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
        selectedItem={selectedItem}
        componentType="ilgi__alanlari"
      />
      <NewOptionModal
        state={newOptModal}
        setState={setNewOptModal}
        item={selectedItem}
      />
      <Container
        title={title}
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => {
              setModalType('newQuestion')
              setSelectedItem(parseInt(itemId) - 100000)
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
          addOptionAction={addOption}
          optionsAction={optionsAction}
        />
      </Container>
    </>
  )
}
