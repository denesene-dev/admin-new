import CustomTable from '@/components/custom/table'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { $fetch, checkCookie } from '@/utils'
import { Button } from '@nextui-org/react'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { useEffect, useState } from 'react'
import { KisiselOzelliklerSoru } from '@/components/modals/kisisel-ozellikler-soru'
import NewOptionModal from '@/components/modals/kisisel-ozellikler-secenek'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useRouter } from 'next/router'

export async function getServerSideProps(ctx) {
  const isAuthorized = await checkCookie(ctx)

  if (!isAuthorized) {
    return {
      props: {}
    }
  }

  const itemId = ctx.query.id

  const data = await $fetch('InterestQuestion/GetBonusQuestionTree')

  return {
    props: {
      result: data.filter((i) => i.InterestId == itemId) ?? null,
      itemId
    }
  }
}

export default function ItemDetail({ result, itemId }) {
  const title = 'Bonus Soru'
  const router = useRouter()

  const [modalVisibility, setModalVisibility] = useState(false)
  const [newOptModal, setNewOptModal] = useState(false)
  const [modalType, setModalType] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)

  const editRow = (item) => {
    setModalType('editQuestion')
    setSelectedItem(item)
    setModalVisibility(true)
  }

  const addOption = (item, token) => {
    setNewOptModal(true)
    setSelectedItem([item, token])
  }

  const optionsAction = (item) => {
    setModalType('options')
    setModalVisibility(true)
    setSelectedItem([item, result.filter((i) => i.RecordType == 3)])
  }

  const deleteAction = async (item, token) => {
    if (confirm('Soruyu silmek istediğine emin misin?')) {
      const { RecordType, InterestQuestionId } = item
      const fetchUri = `${process.env.NEXT_PUBLIC_API_URL}/DeleteBonusQuestion?recordType=${RecordType}&itemId=${InterestQuestionId}`
      try {
        await axios.delete(fetchUri, {
          headers: { Authorization: `Bearer ${token}` }
        })
        router.reload()
      } catch (err) {
        toast.error('Silinirken hata oluştu!')
        console.error(err)
      }
    }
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
        isBonus={true}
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
              setSelectedItem(itemId)
              setModalVisibility(true)
            }}
          >
            Soru Ekle
          </Button>
        }
      >
        <CustomTable
          data={result.filter(
            (i) => i.OptionComponentType !== null && i.RecordType == 2
          )}
          itemId={result[0].ItemId}
          editAction={editRow}
          filter={false}
          hideCol="order_no"
          addOptionAction={addOption}
          optionsAction={optionsAction}
          deleteAction={deleteAction}
        />
      </Container>
    </>
  )
}
