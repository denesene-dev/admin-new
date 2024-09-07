import { Button, Image, Pagination } from '@nextui-org/react'
import axios from 'axios'
import Head from 'next/head'
import { useEffect, useMemo, useState } from 'react'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import Container from '@/components/layout/content'
import s from '@/styles/table.module.css'
import Chart from 'echarts-for-react'
import {
  MotionValue,
  animate,
  motion,
  useSpring,
  useTransform
} from 'framer-motion'

export default function ProjectSurveyAnalyzes() {
  const [customers, setCustomers] = useState([])
  const [graphData, setGraphData] = useState(null)
  const [selectedCustomer, setSelectedCustomer] = useState(0)
  const t = 'Proje Süreç Analizi'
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
  const getGraphData = async (customerId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/anlx/product-survey/pie?customerId=${customerId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      }
    )
    setGraphData(Object.entries(data))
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
        {selectedCustomer === 0 ? (
          <div>
            <p className="text-lg">
              Devam etmek için lütfen{' '}
              <b className="text-[#7408a6]">DNSN Müşteri</b> seçiniz.
            </p>
            <div className="grid grid-cols-5 gap-5 px-24 pt-6 pb-8">
              {items.map((customer, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.1 * i
                  }}
                  exit={{ opacity: 0, scale: 0.75 }}
                >
                  <div
                    onClick={() => {
                      setSelectedCustomer(customer.CustomerId)
                      getGraphData(customer.CustomerId)
                    }}
                    className={`p-5 border-[1px] cursor-pointer border-gray-300 ${s['sca-onhover']} transition-all border-solid rounded-2xl flex flex-col items-center justify-center`}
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
                </motion.div>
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
          </div>
        ) : (
          <>
            <div>
              <Button
                size="sm"
                color="secondary"
                onClick={() => {
                  setSelectedCustomer(0)
                  setGraphData(null)
                }}
              >
                Geri
              </Button>
            </div>
            <div>
              {graphData != null ? (
                graphData.map(([surveyName, options], i) => (
                  <div key={i}>
                    <p className="text-2xl font-semibold mb-12 text-[#7408a6] w-full text-center">
                      {surveyName}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {options.map((option, j) => (
                        <Chart
                          className="min-h-[600px]"
                          option={option}
                          key={j}
                        />
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <div className="border-2 border-dasher border-[#7408a6] rounded-2xl p-8 text-center font-semibold">
                    Bu markaya ait herhangi bir ön anket analizine ulaşılamadı!
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </Container>
    </>
  )
}
