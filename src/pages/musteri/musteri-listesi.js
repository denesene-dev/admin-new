import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Input,
  Table,
  Tooltip,
  Modal,
  Text,
  Badge
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, findAuthToken, title } from '@/utils'
import { FaUserPlus } from 'react-icons/fa'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import { TbUserSearch } from 'react-icons/tb'
import { useEffect, useState } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import axios from 'axios'
import { toast } from 'react-toastify'

const CustomerList = ({ data }) => {
  const t = 'Müşteri Listesi'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [deletableCustomerID, setDeletableCustomerID] = useState('')
  const [delVisible, setDelVisible] = useState(false)
  const closeDelHandler = () => {
    setDelVisible(false)
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={delVisible}
        onClose={closeDelHandler}
      >
        <Modal.Body className="flex items-center justify-center">
          <Text id="modal-title" size={18}>
            Silmek istediğinize emin misiniz?
          </Text>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeDelHandler}>
            Vazgeç
          </Button>
          <Button
            auto
            flat
            color="warning"
            onPress={async () => {
              await axios.delete(apiUrl(`Customer/${deletableCustomerID}`), {
                headers: { Authorization: 'Bearer ' + token }
              })

              toast.success('Müşteri başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>
      <Container
        title={t}
        endContent={
          <>
            <div>
              <Input
                underlined
                contentLeft={<TbUserSearch className="text-[#7408a6]" />}
                placeholder="Müşteri Arayın"
                type="search"
              />
            </div>

            <Button
              icon={<FaUserPlus size={20} fill="currentColor" />}
              color="secondary"
              flat
            >
              Müşteri Ekle
            </Button>
          </>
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
            <Table.Column>Müşteri Adı</Table.Column>
            <Table.Column align="center">Müşteri Kodu</Table.Column>
            <Table.Column align="center">Telefon</Table.Column>
            <Table.Column align="center">Müşteri Durumu</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {data.map((customer) => (
              <Table.Row key={customer?.CustomerId}>
                <Table.Cell>
                  <div>{customer?.CustomerName}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{customer?.CustomerCode}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{customer?.Phone1}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    {customer?.Active === true ? (
                      <Badge color="success" variant="flat">
                        Aktif
                      </Badge>
                    ) : (
                      <Badge color="error" variant="flat">
                        Pasif
                      </Badge>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableCustomerID(customer.CustomerId)
                          }}
                        />
                      </Tooltip>
                    </div>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>
    </>
  )
}

export const getServerSideProps = async () => {
  return await getServerSideData('Customer')
}

export default CustomerList
