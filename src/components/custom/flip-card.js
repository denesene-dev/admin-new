import { centered, card, side, back, front } from '@/styles/card.module.css'
import { apiUrl, findAuthToken } from '@/utils'
import { Button, Tooltip } from '@nextui-org/react'
import axios from 'axios'
import { nanoid } from 'nanoid'
import { AiOutlinePlus, AiOutlineEdit, AiOutlineDelete } from 'react-icons/ai'
import { toast } from 'react-toastify'

const actions = [
  {
    $id: nanoid(6),
    label: 'Yeni Seçenek',
    icon: AiOutlinePlus,
    color: 'primary',
    clickHandler: () => toast('Yeni seçenek ekleme modalı yüklenecek..')
  },
  {
    $id: nanoid(6),
    label: 'Soruyu Düzenle',
    icon: AiOutlineEdit,
    color: 'secondary',
    clickHandler: () => toast('Soruyu düzenleme modalı yüklenecek..')
  },
  {
    $id: nanoid(6),
    label: 'Soruyu Sil',
    icon: AiOutlineDelete,
    color: 'error',
    clickHandler: async (item, authToken) => {
      if (confirm('Silmek istediğinize emin misiniz?') === true) {
        try {
          const id = item?.InterestId
          const fetchUri = apiUrl(
            `DeleteBonusQuestion?recordType=1&itemId=${id}`
          )

          await axios.delete(fetchUri, {
            headers: { Authorization: `Bearer ${authToken}` }
          })

          toast.success('Bonus Soru başarıyla silindi!')
          setTimeout(() => window.location.reload(), 2000)
        } catch (e) {
          toast.error(
            'Bir hata oluştu, ayrıntılı bilgi için konsolu inceleyin.'
          )
          console.error('Error details: ', e)
        }
      } else {
        toast.info('Soru silinmedi.')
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

const FlipCard = ({ data }) => {
  const [token] = findAuthToken()
  const sideBaseClass = `${side} ${centered} `
  const { ItemName } = data

  return (
    <div className={card}>
      <div className={sideBaseClass + back}>
        <span className="font-semibold text-slate-700 leading-8">İşlemler</span>
        <div className="flex gap-2">
          {actions.map((action) => (
            <TooltipButton
              key={action.$id}
              content={action.label}
              color={action.color}
              onClick={() => action.clickHandler(data, token)}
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
