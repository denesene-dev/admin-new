import { apiUrl, findAuthToken } from '@/utils'
import axios from 'axios'
import { useEffect, useRef, useState } from 'react'

const getStep = (per) => {
  let returnVal

  switch (per) {
    case 0:
      returnVal = 1
      break
    case 50:
      returnVal = 2
      break
    case 100:
      returnVal = 3
      break
    default:
      returnVal = 0
      break
  }

  return returnVal
}

const dynamicText = [
  'Eşleşme Bekleniyor',
  'Eşleşme Yapıldı',
  'Eşleşme Uygulandı'
]

export default function TestPage({ boxId = 44 }) {
  const [token] = findAuthToken()

  const [matches, setMatches] = useState([])
  const [progressPercentage, setProgressPercantege] = useState(0)
  const [gap, setGap] = useState(0)

  const currentStep = getStep(progressPercentage)
  const text = dynamicText[currentStep - 1]

  const progressRef = useRef(null)

  useEffect(() => {
    const init = async () => {
      const { data } = await axios.get(
        apiUrl(`Matching/GetMatchInfos/${boxId}`),
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )

      setMatches(data)
    }

    init()
  }, [])

  useEffect(() => {
    const { StatusId } = matches

    if (typeof StatusId === 'number') {
      switch (StatusId) {
        case 1:
          setProgressPercantege(50)
          break
        case 2:
          setProgressPercantege(100)
          break
        default:
          setProgressPercantege(0)
      }
    }
  }, [matches])

  useEffect(() => {
    if (progressRef?.current !== null) {
      const PROGRESS_WIDTH = progressRef.current.offsetWidth

      if (currentStep === 2) {
        setGap(Math.floor(PROGRESS_WIDTH / currentStep) - 42)
      }
    }
  }, [currentStep])

  return (
    <div className="p-4">
      <section ref={progressRef}>
        <div
          className="mb-3 inline-block h-[42px]"
          style={{ marginLeft: `${gap}px` }}
        >
          <span className="w-[42px] inline-flex font-bold text-lg mr-2 items-center justify-center text-white h-full rounded-full bg-[#7408a6]">
            {currentStep}
          </span>
        </div>
        <div className="relative h-[34px] w-full rounded-2xl bg-[#7408a6]/10 overflow-hidden border">
          <span
            className="absolute top-0 left-0 h-full inline-block bg-[#7408a6] rounded-2xl shadow-2xl transition-all"
            style={{
              width: `${progressPercentage}%`
            }}
          />
        </div>
        <div className="py-2 px-4 font-semibold tracking-tight text-green-500">
          Durum: {text}
        </div>
      </section>
    </div>
  )
}
