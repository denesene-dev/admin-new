import {
  Table,
  useAsyncList,
  useCollator,
  Badge,
  Tooltip,
  Input,
  Button
} from '@nextui-org/react'
import { FiEdit2 } from 'react-icons/fi'
import s from '@/styles/table.module.css'
import Image from 'next/image'
import { useState, useCallback } from 'react'
import { TbSearch } from 'react-icons/tb'
import { toast } from 'react-toastify'
import axios from 'axios'

export default function CustomerTable({ onRowEdit }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchResults, setSearchResults] = useState(null)
  const collator = useCollator({ numeric: true })

  const list = useAsyncList({
    async load({ signal }) {
      const res = await fetch('https://m.dnsn.com.tr/customer', {
        signal
      })
      return { items: await res.json() }
    },
    async sort({ items, sortDescriptor }) {
      return {
        items: items.sort((a, b) => {
          console.log(sortDescriptor)
          let first = a[sortDescriptor.column]
          let second = b[sortDescriptor.column]
          let cmp = collator.compare(first, second)
          if (sortDescriptor.direction === 'descending') {
            cmp *= -1
          }
          return cmp
        })
      }
    }
  })

  const handleSearch = useCallback(
    async (event) => {
      event.preventDefault()
      setSearching(true)
      try {
        const { data } = await axios.get('https://m.dnsn.com.tr/customer')
        const results = data.filter((customer) => {
          const lcCustomerName = customer.CustomerName.toLowerCase()
          const lcSearchQuery = searchQuery.toLowerCase()
          return lcCustomerName.includes(lcSearchQuery)
        })

        setSearchResults(results)
        setSearching(false)
      } catch (e) {
        console.error(e)
        toast.error('Arama yapılamadı')
      }
    },
    [searchQuery]
  )

  return (
    <>
      <form
        className="flex items-center justify-center gap-3 mb-4"
        onSubmit={handleSearch}
      >
        <Input
          type="search"
          placeholder="Müşterilerde Arayın"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          name="search_query"
          className="w-[420px]"
        />
        <Button icon={<TbSearch />} color="secondary" type="submit">
          Ara
        </Button>
        {searchResults && (
          <Button color="error" onClick={() => setSearchResults(null)}>
            Arama Filtresini Kaldır
          </Button>
        )}
      </form>

      {searching ? (
        <>Müşteri aranıyor..</>
      ) : (
        <>
          {searchResults != null ? (
            <pre>{JSON.stringify(searchResults, null, 2)}</pre>
          ) : (
            <Table
              css={{ minWidth: '100%', height: 'calc($space$14 * 10)' }}
              sortDescriptor={list.sortDescriptor}
              onSortChange={list.sort}
              color="secondary"
            >
              <Table.Header>
                <Table.Column align="center" key="CustomerId" allowsSorting>
                  #
                </Table.Column>
                <Table.Column align="center">Logo</Table.Column>
                <Table.Column align="center">DNSN Kodu</Table.Column>
                <Table.Column
                  align="center"
                  key="CustomerShortName"
                  allowsSorting
                >
                  Müşteri Kısa Adı
                </Table.Column>
                <Table.Column align="center" key="CustomerName" allowsSorting>
                  Müşteri Adı
                </Table.Column>
                <Table.Column align="center">Fatura Adı</Table.Column>
                <Table.Column align="center">Sektör</Table.Column>
                <Table.Column align="center">Lokasyon</Table.Column>
                <Table.Column align="center">Cari Bakiye</Table.Column>
                <Table.Column align="center">Müşteri Temsilcisi</Table.Column>
                <Table.Column align="center">Satış Temsilcisi</Table.Column>
                <Table.Column align="center">Telefon</Table.Column>
                <Table.Column align="center">Durum</Table.Column>
                <Table.Column align="center">Çalışma Durumu</Table.Column>
                <Table.Column align="center">Stok Durumu</Table.Column>
                <Table.Column align="center">Aksiyonlar</Table.Column>
              </Table.Header>
              <Table.Body items={list.items} loadingState={list.loadingState}>
                {(customer) => (
                  <Table.Row key={customer.CustomerId}>
                    <Table.Cell key="CustomerId">
                      {customer.CustomerId}
                    </Table.Cell>

                    <Table.Cell>
                      <div className="flex items-center justify-center w-full">
                        <Image
                          src={customer.Base64Logo ?? '/logo.png'}
                          width={50}
                          height={50}
                          className="object-contain"
                          alt="brand_logo"
                        />
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">
                        {customer.CustomerCode ? (
                          <p className="text-sm font-semibold text-[#7408a6]">
                            {customer.CustomerCode}
                          </p>
                        ) : (
                          <p className="text-xs font-semibold text-[#ff4800]">
                            Müşteri Tanımlanmadı.
                          </p>
                        )}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-sm text-center">
                        {customer.CustomerShortName}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-sm text-center">
                        {customer.CustomerName}
                      </div>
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
                        {customer.CustomerRepresentativeName}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-sm text-center">
                        {customer.SalesRepresentativeName}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-sm text-center">
                        {customer.Phone1}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      {customer.StatusId === 1 && (
                        <div className="text-sm text-center">
                          <Badge color="primary" variant="flat">
                            Potansiyel
                          </Badge>
                        </div>
                      )}
                      {customer.StatusId === 2 && (
                        <div className="text-sm text-center">
                          <Badge color="success" variant="flat">
                            Aday
                          </Badge>
                        </div>
                      )}
                      {customer.StatusId === 3 && (
                        <div className="text-sm text-center">
                          <Badge color="secondary" variant="flat">
                            Müşteri
                          </Badge>
                        </div>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      {customer.Active === 1 && (
                        <div className="text-center">
                          <Badge color="secondary" variant="flat">
                            Çalışıyor
                          </Badge>
                        </div>
                      )}
                      {customer.Active === 2 && (
                        <div className="text-center">
                          <Badge color="error" variant="flat">
                            Çalışmıyor
                          </Badge>
                        </div>
                      )}
                      {customer.Active === 3 && (
                        <div className="text-center">
                          <Badge color="warning" variant="flat">
                            Pasif
                          </Badge>
                        </div>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-sm text-center">-</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">
                        <div
                          className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <Tooltip content="Düzenle" color="primary">
                            <FiEdit2
                              onClick={() => onRowEdit(customer)}
                              className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            />
                          </Tooltip>
                        </div>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
              <Table.Pagination
                shadow
                noMargin
                color="secondary"
                align="center"
                rowsPerPage={8}
              />
            </Table>
          )}
        </>
      )}
    </>
  )
}
