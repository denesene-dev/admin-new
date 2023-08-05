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
import { FaCube, FaCubes } from 'react-icons/fa'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import { TbUserSearch } from 'react-icons/tb'
import { useEffect, useState } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import axios from 'axios'
import { toast } from 'react-toastify'

const ProductList = ({ data }) => {
  const t = 'Ürünler'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [deletableProductID, setDeletableProductID] = useState('')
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
              await axios.delete(apiUrl(`Product/${deletableProductID}`), {
                headers: { Authorization: 'Bearer ' + token }
              })

              toast.success('Ürün başarıyla silindi!')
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
                contentLeft={<FaCube className="text-[#7408a6]" />}
                placeholder="Ürün Arayın"
                type="search"
              />
            </div>

            <Button
              icon={<FaCubes size={20} fill="currentColor" />}
              color="secondary"
              flat
            >
              Ürün Ekle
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
            <Table.Column>Ürün Adı</Table.Column>
            <Table.Column align="center">Ağırlık</Table.Column>
            <Table.Column align="center">Yükseklik</Table.Column>
            <Table.Column align="center">Genişlik</Table.Column>
            <Table.Column align="center">Uzunluk</Table.Column>
            <Table.Column align="center">Ürün Resmi</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {data.map((product) => (
              <Table.Row key={product?.ProductId}>
                <Table.Cell>
                  <div>{product?.ProductName}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{product?.Weight}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{product?.Height}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{product?.Width}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{product?.Length}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{product?.Height}</div>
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
                            setDeletableProductID(product.ProductId)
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
  return await getServerSideData('Product')
}

export default ProductList
