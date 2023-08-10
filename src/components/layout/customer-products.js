import { apiUrl, findAuthToken } from '@/utils'
import { Table } from '@nextui-org/react'
import axios from 'axios'
import { useState } from 'react'
import { useEffect } from 'react'

const CustomerProducts = ({ customerId }) => {
  const [token] = findAuthToken()
  const [data, setData] = useState([])

  if (!customerId) {
    return <>Lütfen müşteri seçin!</>
  }

  useEffect(() => {
    axios
      .get(apiUrl(`GetBrandProductContactByCustomerId/${customerId}`), {
        headers: { Authorization: 'Bearer ' + token }
      })
      .then((res) => setData(res.data))
  }, [])

  if (!data.length) {
    return (
      <p className="py-2 px-5 font-semibold tracking-tighter text-center text-lg text-red-500">
        Müşteriye ait ürün bilgisi bulunamadı!
      </p>
    )
  }

  return (
    <Table
      css={{
        height: 'auto',
        minWidth: '100%'
      }}
    >
      <Table.Header>
        <Table.Column>Markalar</Table.Column>
        <Table.Column align="center">Ürün Adı</Table.Column>
        <Table.Column align="center">Çalışan Kişi</Table.Column>
      </Table.Header>
      <Table.Body>
        {data.map((item, x) => (
          <Table.Row key={x}>
            <Table.Cell>{item?.Name}</Table.Cell>
            <Table.Cell>
              <div className="text-center">{item?.ProductName}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">
                {item?.ContactName !== null
                  ? item?.ContactName
                  : 'Belirtilmedi!'}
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
        rowsPerPage={8}
      />
    </Table>
  )
}

export default CustomerProducts
