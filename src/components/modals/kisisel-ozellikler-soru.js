import { Modal, Box } from '@mui/material'
import { FiCopy } from 'react-icons/fi'
import { useState, useEffect } from 'react'
import { Button } from '@nextui-org/react'
import { CloseIcon, hideSidebar, modalStyle } from './helpers'
import { useMemo } from 'react'
import ListOptions from '../custom/list'
import { toast } from 'react-toastify'
import PCForm from '../custom/personalCharsForm'
import { useCookies } from 'react-cookie'
import EditModal from '@/components/modals/kisisel-ozellikler-secenek'

export const KisiselOzelliklerSoru = ({
  state,
  setState,
  type,
  setType,
  selectedItem = null,
  isBonus = false
}) => {
  const [opts, setOpts] = useState([])
  const [cookies] = useCookies(['adminUser'])
  const { adminUser: token } = cookies
  const [newOptModal, setNewOptModal] = useState(false)
  const [item, setItem] = useState(null)

  useMemo(() => {
    if (selectedItem !== null) {
      switch (type) {
        case 'options':
          const [item, data] = selectedItem

          if (data.length > 0) {
            let filteredOpts = data?.filter(
              (i) =>
                i.InterestQuestionId === item.InterestQuestionId &&
                i.ItemName !== item.ItemName
            )

            setOpts(filteredOpts)
          }

          break

        default:
          break
      }
    }
  }, [selectedItem])

  const handleClose = () => {
    setState(false)
    setType('newQuestion')
  }

  const copyOptions = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(opts))
      toast.success('Başarıyla kopyalandı!')
      console.log('Array copied to clipboard!')
    } catch (error) {
      toast.error('Kopyalanamadı!')
      console.error('Failed to copy array to clipboard:', error)
    }
  }

  useEffect(() => hideSidebar(state), [state])

  return (
    <>
      <EditModal
        state={newOptModal}
        setState={setNewOptModal}
        item={item}
        itemId={item?.InterestId}
        modalType="edit"
      />
      <Modal
        open={state}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={modalStyle}>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl" style={{ marginBottom: 0 }}>
              {type === 'newQuestion' && 'Yeni Soru Ekleme'}
              {type === 'editQuestion' && 'Soruyu Düzenle'}
              {type === 'options' && 'Seçenekler'}
            </h1>
            <span className="cursor-pointer" onClick={() => setState(false)}>
              <CloseIcon
                className="hover:text-red-600 transition-all"
                size={30}
              />
            </span>
          </div>
          {type !== 'options' ? (
            <PCForm
              type={type}
              token={token}
              itemId={selectedItem}
              isBonus={isBonus}
            />
          ) : (
            <>
              <ListOptions
                data={opts}
                setNewOptModal={setNewOptModal}
                setItem={setItem}
                isBonus={isBonus}
              />
              <div className="flex w-full justify-end">
                <Button color="secondary" flat onClick={copyOptions}>
                  <FiCopy size={18} className="mr-2 ml-1" />
                  Seçenekleri Kopyala
                </Button>
              </div>
            </>
          )}
        </Box>
      </Modal>
    </>
  )
}
