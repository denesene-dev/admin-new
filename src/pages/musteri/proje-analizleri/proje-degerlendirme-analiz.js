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
        node.textContent = value.toFixed(0)
      }
    })

    return () => controls.stop()
  }, [from, to])

  return <p className="text-2xl font-semibold" ref={nodeRef} />
}

export default function ProjectReviewAnalyzes() {
  const [customers, setCustomers] = useState([])
  const [brands, setBrands] = useState([])
  const [overviews, setOverviews] = useState([])
  const [brandProds, setBrandProds] = useState([])
  const [distribution, setDistribution] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState(0)
  const [selectedBrand, setSelectedBrand] = useState(0)
  const t = 'Proje Değerlendirme Analizi'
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
      `https://m.dnsn.com.tr/customer/${customerId}/brands`
    )
    setBrands(data)
  }

  const getOverview = async (brandId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/analytics/brand/${brandId}/surveys/overview`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      }
    )
    setOverviews(data)
  }

  const getBrandLikedProducts = async (brandId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/analytics/brand/${brandId}/most-liked-products`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      }
    )
    setBrandProds(data)
  }

  const getDistribution = async (brandId) => {
    const { data } = await axios.get(
      `https://m.dnsn.com.tr/analytics/brand/${brandId}/surveys/answer-distribution`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      }
    )
    setDistribution(data)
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
                    <b className="text-[#7408a6]">DNSN Müşteri</b> seçiniz.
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
                            getBrandLikedProducts(brand.BrandId)
                            getOverview(brand.BrandId)
                            getDistribution(brand.BrandId)
                            setSelectedBrand(brand.BrandId)
                          }}
                          className={`p-5 border-[1px] cursor-pointer border-gray-300 ${s['sca-onhover']} transition-all border-solid rounded-2xl flex flex-col items-center justify-center`}
                        >
                          <div className="relative w-[125px] h-[125px] flex items-center justify-center">
                            <Image
                              src={
                                brand.BrandPhoto != null
                                  ? brand.BrandPhoto
                                  : '/images/logobutton.svg'
                              }
                              alt="cust_logo"
                              fill
                              className="object-contain"
                            />
                          </div>
                          <p className="w-full text-center font-semibold text-sm">
                            {brand.BrandName}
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

                <div className="grid grid-cols-4 gap-6 mt-8">
                  <div className="flex flex-col h-full items-start justify-between w-full shadow-lg rounded-2xl h-[200px] bg-[#7408a610]">
                    <p className="text-xl text-[#7408a6] font-semibold p-4">
                      Marka Aktif Soru Sayısı
                    </p>
                    <div className="p-4 w-full rounded-xl">
                      <div className="bg-white w-full rounded-xl h-16 p-4">
                        <Counter
                          from={0}
                          to={Number(overviews.active_questions)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col h-full items-start justify-between w-full shadow-lg rounded-2xl h-[200px] bg-[#7408a610]">
                    <p className="text-xl text-[#7408a6] font-semibold p-4">
                      Cevaplanma Sayısı (Benzersiz)
                    </p>
                    <div className="p-4 w-full rounded-xl">
                      <div className="bg-white w-full rounded-xl h-16 p-4">
                        <Counter
                          from={0}
                          to={Number(overviews.unique_answers)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col h-full items-start justify-between w-full shadow-lg rounded-2xl h-[200px] bg-[#7408a610]">
                    <p className="text-xl text-[#7408a6] font-semibold p-4">
                      Cevaplanma Oranı
                    </p>
                    <div className="p-4 w-full rounded-xl">
                      <div className="bg-white w-full rounded-xl h-16 p-4">
                        <Counter
                          from={0}
                          to={Number(overviews.answering_ratio)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col h-full items-start justify-between w-full shadow-lg rounded-2xl h-[200px] bg-[#7408a610]">
                    <p className="text-xl text-[#7408a6] font-semibold p-4">
                      Toplam Cevaplanma Sayısı
                    </p>
                    <div className="p-4 w-full rounded-xl">
                      <div className="bg-white w-full rounded-xl h-16 p-4">
                        <Counter
                          from={0}
                          to={Number(overviews.changed_answers_count)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.1
                  }}
                  exit={{ opacity: 0, scale: 0.75 }}
                >
                  <div className="w-full border-[1px] border-solid border-gray-300 rounded-2xl p-8 mt-8">
                    <p className="font-semibold text-[#7408a6] text-lg">
                      Markanızın En Beğenilen Ürünleri
                    </p>
                    {brandProds.length ? (
                      <div className="grid grid-cols-2 mt-4 gap-4 h-full items-start justify-between w-full">
                        {brandProds.map((prod, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.75 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: 0.5,
                              delay: 0.2 * i
                            }}
                            exit={{ opacity: 0, scale: 0.75 }}
                          >
                            <div className="flex items-center justify-between h-full px-8 py-2 border-solid border-gray-300 border-[1px] rounded-xl mb-3 w-full">
                              <div className="flex flex-col items-start h-full justify-between">
                                <p className="font-semibold ">
                                  {prod.product_name}
                                </p>
                                <div className="flex flex-row items-center justify-center mt-2">
                                  <Rating
                                    style={{ maxWidth: 140 }}
                                    value={prod.avg_rating}
                                    itemStyles={ratingStyles}
                                    readOnly
                                  />
                                  <p className="text-sm ml-2 font-semibold text-gray-600">
                                    {prod.avg_rating.toFixed(1)}
                                  </p>
                                </div>
                              </div>
                              <div className="relative flex w-[115px] h-[115px]">
                                <Image
                                  alt="foundation_logo"
                                  fill
                                  className="object-contain"
                                  src={`https://api.dnsn.com.tr/FileManager/DNSN/ProductPhotos/${prod.product_photo}`}
                                />
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p>
                        Markanızın denenmiş veya beğenilmiş herhangi bir ürünü
                        bulunmamaktadır.
                      </p>
                    )}
                  </div>
                </motion.div>
                <div className="p-16">
                  {distribution &&
                    distribution.map((option, index) => (
                      <Chart
                        className="min-h-[600px]"
                        option={option}
                        key={index}
                      />
                    ))}
                </div>
              </div>
            )}
          </>
        )}
      </Container>
    </>
  )
}
