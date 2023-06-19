import { Modal, Box } from '@mui/material'
import { FiCopy } from 'react-icons/fi'
import { useState, useEffect } from 'react'
import { Button } from '@nextui-org/react'
import { CloseIcon, hideSidebar, modalStyle } from './helpers'
import { useMemo } from 'react'
import ListOptions from '../custom/list'
import { toast } from 'react-toastify'
import PCForm from '../custom/personalCharsForm'

export const KisiselOzelliklerSoru = ({
  state,
  setState,
  type,
  setType,
  selectedItem = null
}) => {
  ///// For type : `option`:
  const [opts, setOpts] = useState([])

  useMemo(() => {
    if (type === 'options' && selectedItem !== null) {
      const [item, data] = selectedItem

      const filteredOpts = data?.filter(
        (i) =>
          i.InterestQuestionId === item.InterestQuestionId &&
          i.ItemName !== item.ItemName
      )

      setOpts(filteredOpts)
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

  const getModalTitle = () => {
    let result

    switch (type) {
      case 'newQuestion':
        result = 'Yeni Soru Ekleme'
        break
      case 'editQuestion':
        result = 'Soruyu Düzenle'
      case 'options':
        result = 'Seçenekler'
      default:
        result = 'Başlık!'
        break
    }

    return result
  }

  useEffect(() => hideSidebar(state), [state])

  return (
    <Modal
      open={state}
      onClose={handleClose}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={modalStyle}>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl" style={{ marginBottom: 0 }}>
            {getModalTitle()}
          </h1>
          <span className="cursor-pointer" onClick={() => setState(false)}>
            <CloseIcon
              className="hover:text-red-600 transition-all"
              size={30}
            />
          </span>
        </div>
        {type !== 'options' ? (
          <PCForm type={type} />
        ) : (
          <>
            <ListOptions data={opts} />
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
  )
}
