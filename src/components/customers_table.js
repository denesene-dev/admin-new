import { Badge, Input, Table, Tooltip, useAsyncList } from '@nextui-org/react'
import { useCallback, useDeferredValue, useEffect, useState } from 'react'
import s from '@/styles/table.module.css'
import { FiEdit2 } from 'react-icons/fi'
import axios, { isCancel } from 'axios'

const tableCols = [
  'DNSN Kodu',
  'Müşteri Kısa Adı',
  'Müşteri Adı',
  'Fatura Unvanı',
  'Sektör',
  'Lokasyon',
  'Cari Bakiye',
  'Müşteri Temsilcisi',
  'Satış Temsilcisi',
  'Durum',
  'Çalışma Durumu',
  'Aksiyonlar'
]

const tableProps = {
  css: { minWidth: '100%', height: 'calc($space$14 * 15)' },
  color: 'secondary',
  shadow: false,
  bordered: true
}

export default function CustomersTable({ onRowEdit }) {
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [searchResults, setSearchResults] = useState(null)
  const [page, setPage] = useState(1)
  const deferredValue = useDeferredValue(query)

  const getFilteredData = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data } = await axios.get(
        `https://m.dnsn.com.tr/customer?q=${encodeURI(
          deferredValue.toLocaleUpperCase('tr-TR')
        )}&page=${page}`
      )

      setSearchResults(data)
      setIsLoading(false)
      return data
    } catch (e) {
      if (!isCancel(e)) {
        console.error(
          'Something went wrong while trying to get searched customers: ',
          e
        )
      }
    }
  }, [deferredValue, page])

  useEffect(() => {
    getFilteredData()
  }, [deferredValue, page])

  let list = useAsyncList({
    async load({ signal, cursor }) {
      const { data: json } = await axios.get(
        cursor || 'https://m.dnsn.com.tr/customer',
        {
          signal
        }
      )

      const { nextPageUrl } = json.meta
      return { items: json.data, cursor: nextPageUrl }
    }
  })

  const renderItem = (item) => (
    <Table.Row key={item.CustomerId}>
      <Table.Cell>
        <div className="text-center">
          {item.CustomerCode ? (
            <p className="text-sm font-semibold text-[#7408a6]">
              {item.CustomerCode}
            </p>
          ) : (
            <p className="text-xs font-semibold text-[#ff4800]">
              Müşteri Tanımlanmadı.
            </p>
          )}
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">{item.CustomerShortName}</div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">{item.CustomerName}</div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">-</div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">-</div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">-</div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">-</div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">
          {item.CustomerRepresentativeName}
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className="text-sm text-center">
          {item.SalesRepresentativeName}
        </div>
      </Table.Cell>
      <Table.Cell>
        {item.StatusId === 1 && (
          <div className="text-sm text-center">
            <Badge color="primary" variant="flat">
              Potansiyel
            </Badge>
          </div>
        )}
        {item.StatusId === 2 && (
          <div className="text-sm text-center">
            <Badge color="success" variant="flat">
              Aday
            </Badge>
          </div>
        )}
        {item.StatusId === 3 && (
          <div className="text-sm text-center">
            <Badge color="secondary" variant="flat">
              Müşteri
            </Badge>
          </div>
        )}
      </Table.Cell>
      <Table.Cell>
        {item.Active === 1 && (
          <div className="text-center">
            <Badge color="secondary" variant="flat">
              Çalışıyor
            </Badge>
          </div>
        )}
        {item.Active === 2 && (
          <div className="text-center">
            <Badge color="error" variant="flat">
              Çalışmıyor
            </Badge>
          </div>
        )}
        {item.Active === 3 && (
          <div className="text-center">
            <Badge color="warning" variant="flat">
              Pasif
            </Badge>
          </div>
        )}
      </Table.Cell>
      <Table.Cell>
        <div className="text-center">
          <div
            className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
          >
            <Tooltip content="Düzenle" color="primary">
              <FiEdit2
                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                onClick={() => onRowEdit(item)}
              />
            </Tooltip>
          </div>
        </div>
      </Table.Cell>
    </Table.Row>
  )

  return (
    <>
      <Input
        onChange={(e) => setQuery(e.target.value)}
        value={query}
        placeholder="Müşteri Adı Arayın"
        className="max-w-lg mb-4"
        color="secondary"
        type="search"
        size="lg"
        status="secondary"
        fullWidth
        rounded
        bordered
      />

      {!query ? (
        <Table
          aria-label="Infinite customers table, please scroll down to load more customer row"
          {...tableProps}
        >
          <Table.Header>
            {tableCols.map((col) => (
              <Table.Column align="center" key={col}>
                {col}
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body
            loadingState={list.loadingState}
            onLoadMore={list.loadMore}
            items={list.items}
          >
            {renderItem}
          </Table.Body>
        </Table>
      ) : (
        <>
          {isLoading || !searchResults ? (
            'Lütfen bekleyin..'
          ) : (
            <Table
              aria-label="Customers based on searched customer name"
              {...tableProps}
            >
              <Table.Header>
                {tableCols.map((col) => (
                  <Table.Column align="center" key={col}>
                    {col}
                  </Table.Column>
                ))}
              </Table.Header>
              <Table.Body>
                {searchResults.data.map((item) => renderItem(item))}
              </Table.Body>
              {searchResults.meta.lastPage > 1 ? (
                <Table.Pagination
                  onPageChange={(currentPage) => setPage(currentPage)}
                  total={searchResults.meta.lastPage}
                  rowsPerPage={15}
                  page={page}
                  align="center"
                  noMargin
                  shadow
                />
              ) : null}
            </Table>
          )}
        </>
      )}
    </>
  )
}
