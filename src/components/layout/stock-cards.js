import { apiUrl, findAuthToken } from '@/utils'
import { Badge, Table } from '@nextui-org/react'
import axios from 'axios'
import { useState } from 'react'
import { useEffect } from 'react'

const StockCards = ({ customerId }) => {
  const [token] = findAuthToken()
  const [data, setData] = useState([])

  if (!customerId) {
    return <>Lütfen müşteri seçin!</>
  }

  useEffect(() => {
    axios
      .get(apiUrl(`Stock/GetProductListByCustomer?customerId=${customerId}`), {
        headers: { Authorization: 'Bearer ' + token }
      })
      .then((res) => setData(res.data))
  }, [])

  if (!data.length) {
    return (
      <p className="py-2 px-5 font-semibold tracking-tighter text-center text-lg text-red-500">
        Müşteriye ait stok bilgisi bulunamadı!
      </p>
    )
  }

  return (
    <Table
      css={{
        height: 'auto',
        minWidth: '100%'
      }}
      compact
      lined
      headerLined
      shadow={false}
    >
      <Table.Header>
        <Table.Column>Marka</Table.Column>
        <Table.Column align="center">Ürün</Table.Column>
        <Table.Column align="center">Ürün İçeriği</Table.Column>
        <Table.Column align="center">Ürün Çeşidi</Table.Column>
        <Table.Column align="center">Ürün Satış Adı</Table.Column>
        <Table.Column align="center">Fiziksel Bilgiler</Table.Column>
        <Table.Column align="center">Toplam Giriş</Table.Column>
        <Table.Column align="center">Toplam Dağıtım Adedi</Table.Column>
        <Table.Column align="center">Müşteri İdade Adedi</Table.Column>
        <Table.Column align="center">Stok Adedi</Table.Column>
      </Table.Header>
      <Table.Body>
        {data.map((item, x) => (
          <Table.Row key={x}>
            <Table.Cell>{item?.BrandName}</Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.ProductName}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">
                {item?.ProductContent === null ? (
                  <Badge>Belirtilmedi</Badge>
                ) : (
                  item.ProductContent
                )}
              </div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">
                {item?.ProductType === null ? (
                  <Badge>Belirtilmedi</Badge>
                ) : (
                  item.ProductType
                )}
              </div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.ProductSalesName}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="grid grid-cols-2 gap-1">
                <div className="flex flex-col items-center justify-center text-sm">
                  <b>Ağırlık</b>
                  {item?.Weight}
                </div>
                <div className="flex flex-col items-center justify-center text-sm">
                  <b>Uzunluk</b>
                  {item?.Length}
                </div>
                <div className="flex flex-col items-center justify-center text-sm">
                  <b>Genişlik</b>
                  {item?.Width}
                </div>
                <div className="flex flex-col items-center justify-center text-sm">
                  <b>Yükseklik</b>
                  {item?.Height}
                </div>
              </div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.FromCustomer}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.ToDelivery}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.ToCustomer}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.StockBalance}</div>
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
      <Table.Pagination
        shadow
        noMargin
        color="secondary"
        align="center"
        rowsPerPage={5}
      />
    </Table>
  )
}

export default StockCards
