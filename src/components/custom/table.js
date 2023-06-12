import { Table, Tooltip, Badge } from '@nextui-org/react'
import { FiEdit2, FiCopy } from 'react-icons/fi'
import { MdOutlineLibraryAdd, MdOutlineDelete } from 'react-icons/md'
import s from '@/styles/table.module.css'
import axios from 'axios'
import { useState } from 'react'

const alertRowInfo = (i) => alert(JSON.stringify(i))

export default function CustomTable({
  data = [],
  itemId = null,
  filter = true,
  deleteAction = alertRowInfo,
  editAction = alertRowInfo,
  addOptionAction = alertRowInfo,
  hideCol
}) {
  if (!data || !itemId) {
    throw new Error('missing props')
  }

  const filterIt = (d) => d.filter((item) => item.ItemItemId === itemId)

  const [filteredData, setFilteredData] = useState(
    filter ? filterIt(data) : data
  )

  const updateTable = async () => {
    const { data: fetchedData } = await axios.get(
      process.env.NEXT_PUBLIC_API_URL + '/InterestQuestion/GetQuestionTree/true'
    )
    setFilteredData(filter ? filterIt(fetchedData) : fetchedData)
  }

  return (
    <Table
      aria-label="Example table with static content"
      css={{
        height: 'auto',
        minWidth: '100%'
      }}
      color="secondary"
    >
      <Table.Header>
        <Table.Column
          align="center"
          css={{ d: hideCol === 'order_no' ? 'none' : '' }}
        >
          Sıra Numarası
        </Table.Column>
        <Table.Column align="center">Soru</Table.Column>
        <Table.Column align="center">Soru Tipi</Table.Column>
        <Table.Column align="center">Gereklilik</Table.Column>
        <Table.Column align="center">Bonus Soru</Table.Column>
        <Table.Column align="center">Durum</Table.Column>
        <Table.Column hideHeader>Actions</Table.Column>
      </Table.Header>
      <Table.Body>
        {filteredData.length > 0 &&
          filteredData.map((item) => (
            <Table.Row key={item.ItemId}>
              <Table.Cell css={{ d: hideCol === 'order_no' ? 'none' : '' }}>
                <div className="text-center font-semibold">{item.OrderNo}</div>
              </Table.Cell>
              <Table.Cell css={{ mw: '300px' }}>{item.ItemName}</Table.Cell>
              <Table.Cell>
                <div className="text-center">{item.OptionComponentType}</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">{item.IsRequired}</div>
              </Table.Cell>

              <Table.Cell>
                <div className="text-center">{item.IsBonus}</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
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
                </div>
              </Table.Cell>
              <Table.Cell>
                <div
                  className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                >
                  <Tooltip content="Düzenle" color="primary">
                    <FiEdit2
                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                      onClick={() => {
                        return editAction(item)
                      }}
                    />
                  </Tooltip>
                  <Tooltip content="Seçenek Ekle" color="secondary">
                    <MdOutlineLibraryAdd
                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-[#7408a6] hover:scale-125 ${s['scale-onhover']}`}
                      onClick={() => {
                        return addOptionAction(item)
                      }}
                    />
                  </Tooltip>

                  <Tooltip content="Sil" color="error">
                    <MdOutlineDelete
                      className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                      onClick={async () => {
                        let response = await deleteAction(item)
                        if (typeof response !== 'undefined') {
                          updateTable()
                        }
                      }}
                    />
                  </Tooltip>

                  <Tooltip content="Kopyala" color="success">
                    <FiCopy
                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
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
        align="center"
        rowsPerPage={10}
        onPageChange={(page) => console.log({ page })}
      />
    </Table>
  )
}
