import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Table, Tooltip } from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import s from '@/styles/table.module.css'
import { apiUrl, title } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import BoxDefModal from '@/components/modals/boxdef'
import { useState } from 'react'
import Image from 'next/image'

const BoxDefinitions = ({ data }) => {
  const t = 'Tanımlanmış Kutular'
  const pageTitle = title(t)

  const modalState = useState(false)

  const formatDate = (dateTimeString) => {
    const date = new Date(dateTimeString)
    const day = date.getDate()
    const month = date.getMonth() + 1 // Months are zero-based, so we add 1
    const year = date.getFullYear()

    return `${day}.${month}.${year}`
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <BoxDefModal state={modalState} />
      <Container
        title={t}
        endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => modalState[1](true)}
          >
            Kutu Tanımla
          </Button>
        }
      >
        <Table
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column>Kutu Adı</Table.Column>
            <Table.Column align="center">Kutu Ağırlığı</Table.Column>
            <Table.Column align="center">Kutu Yüksekliği</Table.Column>
            <Table.Column align="center">Kutu Genişliği</Table.Column>
            <Table.Column align="center">Kutu Uzunluğu</Table.Column>
            <Table.Column align="center">Seçim Başlangıç</Table.Column>
            <Table.Column align="center">Seçim Bitiş</Table.Column>
            <Table.Column align="center">Anket Bitiş</Table.Column>
            <Table.Column align="center">Adet</Table.Column>
            <Table.Column align="center">Aktiflik</Table.Column>
            <Table.Column align="center">Kutu Resim</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {data.map((box) => (
              <Table.Row key={box.BoxId}>
                <Table.Cell>
                  <div>{box.BoxName}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{box.Weight}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{box.Height}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{box.Width}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{box.Length}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {formatDate(box.SelectionStartDate)}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {formatDate(box.SelectionEndDate)}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {formatDate(box.LastSurveyDate)}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{box.Quantity}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{box.IsActive}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {box.BoxPhoto === null ? (
                      <>nullım</>
                    ) : (
                      <Image
                        src={`https://api.dnsn.com.tr/FileManager/DNSN/BoxPhotos/${box.BoxPhoto}`}
                        alt="BoxImage"
                        width={50}
                        height={50}
                      />
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div
                    className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                  >
                    <Tooltip content="Düzenle" color="primary">
                      <FiEdit2
                        className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                        onClick={() => onEdit(item)}
                      />
                    </Tooltip>
                    <Tooltip content="Sil" color="error">
                      <MdOutlineDelete
                        className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                        onClick={() => onDelete(item)}
                      />
                    </Tooltip>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Pagination
            shadow
            noMargin
            color="secondary"
            align="center"
            rowsPerPage={9}
            onPageChange={(page) => console.log({ page })}
          />
        </Table>
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('GetBoxes')
}

export default BoxDefinitions
