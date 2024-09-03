import { Image, Pagination } from '@nextui-org/react'
import axios from 'axios'
import Head from 'next/head'
import { useEffect, useMemo, useState } from 'react'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import Container from '@/components/layout/content'

export default function ProjectPreAnalyzes() {
  const [customers, setCustomers] = useState([])
  const t = 'Proje Ön Analizi'
  const pageTitle = title(t)

  const [page, setPage] = useState(1)
  const rowsPerPage = 15

  const pages = Math.ceil(customers.length / rowsPerPage)

  const items = useMemo(() => {
    const start = (page - 1) * rowsPerPage
    const end = start + rowsPerPage

    return customers.slice(start, end)
  }, [page, customers])

  const getCustomers = async () => {
    const { data } = await axios.get('https://m.dnsn.com.tr/customer')
    setCustomers(data)
  }

  useEffect(() => {
    getCustomers()
  }, [])

  console.log(items)

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <>
            {/* <div>
              <Input
                underlined
                contentLeft={<MdQueryStats className="text-[#7408a6]" />}
                placeholder="Proje Arayın"
                type="search"
              />
            </div> */}
          </>
        }
      >
        <p className="text-lg">
          Devam etmek için lütfen <b className="text-[#7408a6]">DNSN Müşteri</b>{' '}
          seçiniz.
        </p>
        <div className="grid grid-cols-5 gap-5 px-24 pt-6 pb-8">
          {items.map((customer, i) => (
            <div
              key={i}
              className="p-5 border-[1px] cursor-pointer border-gray-300 hover:scale-110 transition-all border-solid rounded-lg flex flex-col items-center justify-center"
            >
              <div className="relative w-[125px] h-[125px] flex items-center justify-center">
                <Image
                  src={
                    customer.Base64Logo != null
                      ? customer.Base64Logo
                      : '/images/logobutton.svg'
                  }
                  alt="cust_logo"
                  fill
                  className="object-contain"
                />
              </div>
              <p className="w-full text-center font-semibold text-sm">
                {customer.CustomerName}
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center">
          <Pagination
            color="secondary"
            rounded
            total={pages}
            initialPage={page}
            onChange={(page) => setPage(page)}
          />
        </div>
      </Container>
    </>
  )
}
