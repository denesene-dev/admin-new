import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table } from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import { title } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { useState } from 'react'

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
            icon={<HiOutlineViewGridAdd size={18} fill="currentColor" />}
            color="secondary"
            flat
          >
            Sevk Talimatı Ver
          </Button>
        }
      >
        <Table
          aria-label="Example table with static content"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column>İade Tarihi</Table.Column>
            <Table.Column>Barkod</Table.Column>
            <Table.Column>Kutu Adı</Table.Column>
          </Table.Header>
          <Table.Body>
            <Table.Row key="1">
              <Table.Cell>Tony Reichert</Table.Cell>
              <Table.Cell>CEO</Table.Cell>
              <Table.Cell>Active</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetAllDamagedCargo')
}

export default ReturnedBoxes
