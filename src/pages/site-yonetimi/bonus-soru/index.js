import { useEffect, useState } from 'react'
import { findAuthToken } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import axios from 'axios'
import { Button } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'

const BonusQuestionPage = () => {
  const [token] = findAuthToken()
  const [state, setState] = useState([])
  const router = useRouter()

  useEffect(() => {
    const controller = new AbortController()

    const fetchBonusQuestions = async () => {
      try {
        const { data } = await axios.get(
          process.env.NEXT_PUBLIC_API_URL +
            '/InterestQuestion/GetBonusQuestionTree',
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        )

        const findHeaders = data?.filter((i) => i.RecordType == '1')

        if (data.length && findHeaders.length) setState(findHeaders)
      } catch (e) {
        if (axios.isCancel(e)) {
          return console.error('Request cancelled because component unmounted.')
        }

        console.error(e)
        alert('an error has occurred, please check out console')
      }
    }

    fetchBonusQuestions()

    return () => {
      controller.abort()
    }
  }, [])

  return (
    <Container
      title="Bonus Soru"
      endContent={
        <Button
          icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
          color="secondary"
          flat
        >
          Bonus Ekle
        </Button>
      }
    >
      {state.length > 0 ? (
        <section className="flex flex-wrap gap-4 items-center justify-center w-full h-auto py-20">
          {state.map((item) => (
            <div
              key={item.ItemId}
              onClick={() =>
                router.push('/site-yonetimi/bonus-soru/' + item.InterestId)
              }
              style={{ border: '2px dashed #7408a6' }}
              className="rounded-2xl px-4 py-8 min-w-[240px] inline-flex items-center justify-center cursor-pointer hover:bg-[#7408a6] hover:text-white transition-all hover:slace-105 hover:shadow-2xl hover:z-10 focus:bg-[#740816] focus:text-white text-slate-800 select-none dark:text-slate-200"
            >
              <strong>{item.ItemName}</strong>
            </div>
          ))}
        </section>
      ) : (
        <div className="flex flex-wrap gap-8 items-center justify-center w-full h-auto py-20">
          {Array(3)
            .fill()
            .map((i) => (
              <div
                key={i}
                style={{ border: '1px solid #888' }}
                className="rounded-2xl w-[240px] h-[120px] bg-gray-100 animate-bounce inline-flex items-center justify-center cursor-not-allowed"
              >
                <span className="w-2/5 rounded-xl h-[16px] inline-block bg-gray-500 animate-pulse" />
              </div>
            ))}
        </div>
      )}
    </Container>
  )
}

export default BonusQuestionPage
