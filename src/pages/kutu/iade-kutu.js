import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table } from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import { checkCookie, title } from '@/utils'
import { MdFormatListBulletedAdd } from 'react-icons/md'

const ReturnedBoxes = ({ data }) => {
  const t = 'İade Edilen Kutular'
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
            icon={<MdFormatListBulletedAdd size={18} fill="currentColor" />}
            color="secondary"
            flat
          >
            Sevk Talimatı Ver
          </Button>
        }
      >
        {data.length > 0 ? (
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column align="center">İade Tarihi</Table.Column>
              <Table.Column align="center">Barkod</Table.Column>
              <Table.Column align="center">Kutu Adı</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.map((returned) => (
                <Table.Row key={returned.BoxId}>
                  <Table.Cell>
                    <div className="text-center">DATE</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">BARCODE</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">BOXNAME</div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <div className="text-center w-full text-slate-900 font-semibold my-10 border-2 border-dashed border-[#7408a6] p-12 rounded-2xl">
            Henüz iade edilen kutu yok!
          </div>
        )}
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);

  if (!isAuthorized) return { props: {} };
  
  return await getServerSideData('GetAllDamagedCargo')
}

export default ReturnedBoxes
