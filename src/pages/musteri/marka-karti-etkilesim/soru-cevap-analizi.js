import { Button, Image, Pagination } from '@nextui-org/react'
import axios from 'axios'
import Head from 'next/head'
import { useEffect, useMemo, useRef, useState } from 'react'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import Container from '@/components/layout/content'
import s from '@/styles/table.module.css'
import Chart from 'echarts-for-react'
import { Rating, Heart } from '@smastrom/react-rating'
import '@smastrom/react-rating/style.css'
import {
  MotionValue,
  animate,
  motion,
  useSpring,
  useTransform
} from 'framer-motion'

const ratingStyles = {
  itemShapes: Heart,
  activeFillColor: '#7408a6',
  inactiveFillColor: '#7408a660'
}

function Counter({ from, to }) {
  const nodeRef = useRef()

  useEffect(() => {
    const node = nodeRef.current

    const controls = animate(from, to, {
      duration: 2,
      onUpdate(value) {
        node.textContent = value
      }
    })

    return () => controls.stop()
  }, [from, to])

  return <p className="text-2xl font-semibold" ref={nodeRef} />
}

export default function STKAnalyzes() {
  const [customers, setCustomers] = useState([])
  const [brands, setBrands] = useState([])
  const [graphData, setGraphData] = useState({})
  const [selectedCustomer, setSelectedCustomer] = useState(0)
  const [selectedBrand, setSelectedBrand] = useState(0)
  const t = 'Soru&Cevap Analizi'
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
  const getCustomerBrands = async (customerId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/customer/${customerId}/products`
    )
    setBrands(data)
  }

  const getGraphData = async (productId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/anlx/${productId}/qa/pie`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      }
    )
    setGraphData(data)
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
                    key={i}
                    onClick={() => {
                      setSelectedCustomer(customer.CustomerId)
                      getCustomerBrands(customer.CustomerId)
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
            {selectedBrand === 0 ? (
              <div>
                <div className="flex flex-row items-center">
                  <Button
                    size="sm"
                    color="secondary"
                    onClick={() => setSelectedCustomer(0)}
                  >
                    Geri
                  </Button>
                  <p className="text-lg ml-4">
                    Devam etmek için lütfen{' '}
                    <b className="text-[#7408a6]">DNSN Marka</b> seçiniz.
                  </p>
                </div>
                <div>
                  <div className="grid grid-cols-5 gap-5 px-24 pt-6 pb-8">
                    {brands.map((brand, i) => (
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
                          key={i}
                          onClick={() => {
                            getGraphData(brand.ProductId)
                            setSelectedBrand(brand.ProductId)
                          }}
                          className={`p-5 border-[1px] cursor-pointer border-gray-300 ${s['sca-onhover']} transition-all border-solid rounded-2xl flex flex-col items-center justify-center`}
                        >
                          <div className="relative w-[125px] h-[125px] flex items-center justify-center">
                            <Image
                              src={
                                brand.ProductPhoto != null
                                  ? brand.ProductPhoto
                                  : '/images/logobutton.svg'
                              }
                              alt="cust_logo"
                              fill
                              className="object-contain w-[125px] h-[125px]"
                            />
                          </div>
                          <p className="w-full text-center font-semibold text-sm">
                            {brand.ProductName}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-row items-center">
                  <Button
                    size="sm"
                    color="secondary"
                    onClick={() => setSelectedBrand(0)}
                  >
                    Geri
                  </Button>
                </div>

                <div className="p-16">
                  {graphData && (
                    <Chart className="min-h-[700px]" option={graphData} />
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </Container>
    </>
  )
}
