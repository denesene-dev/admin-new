import { Table } from '@nextui-org/react'
import { Badge } from '@nextui-org/react'

export default function CustomTable({ data = [], itemId = null }) {
  if (!data || !itemId) {
    throw new Error('missing props')
  }

  const filterData = data.filter((item) => item.ItemItemId === itemId)
  console.log(filterData)

  return (
    <Table
      aria-label="Example table with static content"
      css={{
        height: 'auto',
        minWidth: '100%'
      }}
    >
      <Table.Header>
        <Table.Column>Soru</Table.Column>
        <Table.Column>Soru Tipi</Table.Column>
        <Table.Column>Gereklilik</Table.Column>
        <Table.Column>Sıra Numarası</Table.Column>
        <Table.Column>Bonus Soru</Table.Column>
        <Table.Column>Durum</Table.Column>
        <Table.Column hideHeader>Actions</Table.Column>
      </Table.Header>
      <Table.Body>
        {filterData.length > 0 &&
          filterData.map((item) => (
            <Table.Row key={item.ItemId}>
              <Table.Cell css={{ mw: '300px' }}>{item.ItemName}</Table.Cell>
              <Table.Cell>{item.OptionComponentType}</Table.Cell>
              <Table.Cell>{item.IsRequired}</Table.Cell>
              <Table.Cell>{item.OrderNo}</Table.Cell>
              <Table.Cell>{item.IsBonus}</Table.Cell>
              <Table.Cell>
                {item.IsLive === 'Aktif' ? (
                  <>
                    <Badge color="success" variant="flat">
                      Aktif
                    </Badge>
                  </>
                ) : (
                  <>
                    <Badge color="error" variant="flat">
                      Pasif
                    </Badge>
                  </>
                )}
              </Table.Cell>
              <Table.Cell>actions</Table.Cell>
            </Table.Row>
          ))}
      </Table.Body>
    </Table>
  )
}
