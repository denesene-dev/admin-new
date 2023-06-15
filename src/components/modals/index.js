import { Modal, Box } from '@mui/material'
import { modalStyle, CloseIcon } from './helpers'

const Provider = ({ type, state, children }) => {
  if (!type) throw new Error('Modal type is not defined')
  useEffect(() => hideSidebar(state), [state])

  return (
    <Modal
      open={state}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box style={modalStyle}>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl" style={{ marginBottom: 0 }}>
            Yeni Seçenek Ekle
          </h1>
          <span className="cursor-pointer" onClick={() => setState(false)}>
            <CloseIcon
              className="hover:text-red-600 transition-all"
              size={30}
            />
          </span>
        </div>
      </Box>
    </Modal>
  )
}

export 

export const DeleteModal = ({ type, state }) => {
  if (!type) throw new Error('Modal type is not defined')
  return (
    <Modal
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
      open={state}
    >
      <Box style={modalStyle}></Box>R U SURE?
    </Modal>
  )
}
