import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Input, Modal, Radio, Table, Tooltip } from '@nextui-org/react'

import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { useEffect, useState } from 'react'
import { TbListDetails } from 'react-icons/tb'
import { FiEdit2 } from 'react-icons/fi'
import { MdOutlineDelete } from 'react-icons/md'
import s from '@/styles/table.module.css'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import axios from 'axios'

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)
  return { props: {} }
}

export const formatDate = (dateTimeString) => {
  const date = new Date(dateTimeString)
  const day = date.getDate()
  const month = date.getMonth() + 1 // Months are zero-based, so we add 1
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

const Surveys = () => {
  const t = 'Anketler'
  const pageTitle = title(t)
  const [surveyHeader, setSurveyHeader] = useState('')
  const [desi, setDesi] = useState(null)
  const [brands, setBrands] = useState(null)
  const [products, setProducts] = useState(null)
  const [customerId, setCustomerId] = useState(null)
  const [brandId, setBrandId] = useState(null)
  const [productId, setProductId] = useState(null)
  const [visible, setVisible] = useState(true)
  const [surveyType, setSurveyType] = useState('')
  const closeHandler = () => {
    setVisible(false)
  }

  const fetchData = async () => {
    try {
      const { data } = await axios.get('https://m.dnsn.com.tr/customer', {
        headers: {
          Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
        }
      })
      setDesi(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  const fetchBrandData = async (customerId) => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/customer/${customerId}/brands`,
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      setBrands(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  const fetchProductData = async (brandId) => {
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/brand/${brandId}/products`,
        {
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
          }
        }
      )
      setProducts(data)
    } catch (e) {
      // handle error
      console.error(e)
    }
  }

  https: useEffect(() => {
    fetchData()
  }, [])

  const [token] = findAuthToken()

  return (
    <>
      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible}
        onClose={closeHandler}
      >
        <Modal.Header className="text-xl text-[#7408a6] font-semibold">
          Anket Oluştur
        </Modal.Header>

        <Modal.Body>
          <div className="flex flex-col gap-4">
            {desi && desi.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="desi-range" color="secondary">
                  Müşteri
                </InputLabel>
                <Select
                  color="secondary"
                  labelId="desi-range"
                  value={customerId}
                  label="Müşteri"
                  onChange={(event) => {
                    setCustomerId(+event.target.value)
                    fetchBrandData(+event.target.value)
                  }}
                >
                  {desi.map((de, i) => (
                    <MenuItem value={de.CustomerId} key={i}>
                      {de.CustomerName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {customerId && brands && desi.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="desi-range" color="secondary">
                  Marka
                </InputLabel>
                <Select
                  color="secondary"
                  labelId="desi-range"
                  value={brandId}
                  label="Marka"
                  onChange={(event) => {
                    setBrandId(+event.target.value)
                    fetchProductData(+event.target.value)
                  }}
                >
                  {brands.map((de, i) => (
                    <MenuItem value={de.BrandId} key={i}>
                      {de.BrandName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {brandId && products && desi.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="desi-range" color="secondary">
                  Ürün
                </InputLabel>
                <Select
                  color="secondary"
                  labelId="desi-range"
                  value={productId}
                  label="Marka"
                  onChange={(event) => {
                    setProductId(+event.target.value)
                  }}
                >
                  {products.map((de, i) => (
                    <MenuItem value={de.ProductId} key={i}>
                      {de.ProductName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <Input
              bordered
              defaultValue={surveyHeader}
              color="secondary"
              placeholder="Anket Başlığı giriniz."
              label="Anket Başlığı"
              onChange={(e) => setSurveyHeader(e.target.value)}
            />
            <Radio.Group
              orientation="horizontal"
              color="secondary"
              label="Anket Tipi"
              value={surveyType}
              onChange={setSurveyType}
            >
              <Radio value="1" size="sm">
                Ön Anket
              </Radio>
              <Radio value="2" size="sm">
                Ürün Anket
              </Radio>
            </Radio.Group>
          </div>
          <Button color="secondary" flat>
            KAYDET
          </Button>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <>
            <Button
              icon={<TbListDetails size={24} fill="currentColor" />}
              color="secondary"
              flat
              onClick={() => setVisible(true)}
            >
              Anket Oluştur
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
            <Table.Column>Müşteri</Table.Column>
            <Table.Column align="center">Anket Adı</Table.Column>
            <Table.Column align="center">Anket Tipi</Table.Column>
            <Table.Column align="center">Oluşturma Tarihi</Table.Column>
            <Table.Column align="center">Oluşturan</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>{' '}
            align='center'
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.Cell>Tony</Table.Cell>
              <Table.Cell>
                <div className="text-center">1</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">2</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">3</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">4</div>
              </Table.Cell>
              <Table.Cell>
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
                    />
                  </Tooltip>
                </div>
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </Container>
    </>
  )
}

export default Surveys
