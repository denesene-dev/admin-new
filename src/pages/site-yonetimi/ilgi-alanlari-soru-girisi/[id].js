import CustomTable from '@/components/custom/table'
import { getServerSideData } from '@/utils/serverSideData'
import Head from 'next/head'
import Container from '@/components/layout/content'
import { title } from '@/utils'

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

  return (
    <>
      <Head>
        <title>{title(t)}</title>
      </Head>
      <Container title={t}>
        <CustomTable
          data={data}
          itemId={itemId}
          filter={false}
          hideCol="order_no"
        />
      </Container>
    </>
  )
}
