import { BonusContext } from '@/context/BonusContext'
import { centered, card, side, back, front } from '@/styles/card.module.css'
import { apiUrl, findAuthToken } from '@/utils'
import { Button, Tooltip } from '@nextui-org/react'
import axios from 'axios'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/router'
import { useContext } from 'react'
import {
  AiOutlineEdit,
  AiOutlineDelete,
  AiOutlineCluster
} from 'react-icons/ai'
import { BsFillPatchQuestionFill } from 'react-icons/bs'
import { toast } from 'react-toastify'

const actions = [
  {
    $id: nanoid(6),
    label: 'Bonus Soruları Görüntüle',
    icon: BsFillPatchQuestionFill,
    color: 'primary',
    clickHandler: (item, __, nav) =>
      nav(`/site-yonetimi/bonus-soru/${item?.InterestId}`)
  },
  {
    $id: nanoid(6),
    label: 'Bonus Soru Kriterleri',
    icon: AiOutlineCluster,
    color: 'success',
    clickHandler: (item, __, nav) =>
      nav(`/site-yonetimi/bonus-soru/kriterler/${item?.InterestId}`)
  },
  {
    $id: nanoid(6),
    label: 'Bonus Başlığı Düzenle',
    icon: AiOutlineEdit,
    color: 'secondary',
    clickHandler: (item, token, __, ctx) => {
      const [type, open, $item] = ctx

      const [, setType] = type
      const [, setOpen] = open
      const [, setItem] = $item

      setType('edit')
      setOpen(true)
      setItem(item)
    }
  },
  {
    $id: nanoid(6),
    label: 'Bonusu Sil',
    icon: AiOutlineDelete,
    color: 'error',
    clickHandler: async (item, authToken, _, __, update) => {
      if (confirm('Silmek istediğinize emin misiniz?') === true) {
        try {
          const id = item?.InterestId
          const fetchUri = apiUrl(
            `DeleteBonusQuestion?recordType=1&itemId=${id}`
          )

          await axios.delete(fetchUri, {
            headers: { Authorization: `Bearer ${authToken}` }
          })

          toast.success('Bonus soru başlığı başarıyla silindi!')
          update()
        } catch (e) {
          toast.error('Bonus Soru Silinemedi.')
          console.error('Error details: ', e)
        }
      }
    }
  }
]

const TooltipButton = ({ onClick, ...props }) => (
  <Tooltip {...props}>
    <Button auto flat color={props.color || 'primary'} onClick={onClick}>
      {props.children}
    </Button>
  </Tooltip>
)

const FlipCard = ({ data, updateGridFunction }) => {
  const [token] = findAuthToken()
  const router = useRouter()

  const sideBaseClass = `${side} ${centered} `
  const { ItemName } = data

  const navigate = (path = '/') => router.push(path)

  const context = useContext(BonusContext)

  return (
    <div className={card}>
      <div className={sideBaseClass + back}>
        <span className="font-semibold text-slate-700 dark:text-slate-400 leading-8">
          İşlemler
        </span>
        <div className="flex gap-2">
          {actions.map((action) => (
            <TooltipButton
              key={action.$id}
              content={action.label}
              color={action.color}
              onClick={() =>
                action.clickHandler(
                  data,
                  token,
                  navigate,
                  context,
                  updateGridFunction
                )
              }
            >
              <action.icon size={20} />
            </TooltipButton>
          ))}
        </div>
      </div>
      <div className={sideBaseClass + front}>
        <strong className="line-clamp-2 px-4">{ItemName}</strong>
      </div>
    </div>
  )
}

export default FlipCard
