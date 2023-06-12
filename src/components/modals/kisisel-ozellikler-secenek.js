import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Modal,
  Select,
  TextField
} from '@mui/material'
import { modalStyle, hideSidebar, CloseIcon } from './helpers'
import { useEffect } from 'react'

const modal = ({ state, setState }) => {
  useEffect(() => hideSidebar(state), [state])

  function handleClose() {
    setState(false)
  }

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
            Yeni Seçenek Ekle
          </h1>
          <span className="cursor-pointer" onClick={() => setState(false)}>
            <CloseIcon
              className="hover:text-red-600 transition-all"
              size={30}
            />
          </span>
        </div>
        <form>
          <div className="grid grid-cols-2 gap-6 pb-6">
            <TextField
              label="Sıra No"
              variant="standard"
              id="order-no"
              size="small"
            />
            <TextField
              label="Değer"
              variant="standard"
              id="option-value"
              size="small"
            />
            <TextField
              label="Seçenek Yazısı"
              variant="standard"
              id="option-text"
              size="small"
            />
            <TextField
              label="Pop-up Yazısı"
              variant="standard"
              id="popup-text"
              size="small"
            />
          </div>
          <h4 className="py-2 text-[#7408a6] text-semibold text-lg">
            Alt Soru Seçenekleri
          </h4>
          <div className="grid grid-cols-2 gap-6 pb-6">
            <FormControl fullWidth size="small">
              <InputLabel id="sub-que-type-label">Alt Soru Tipi</InputLabel>
              <Select
                labelId="sub-que-type-label"
                id="sub-que-type"
                label="Alt Soru Tipi"
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>
                  Birden fazla cevabı olan soru tipi
                </MenuItem>
                <MenuItem value={2}>
                  Sadece bir tane cevabı olan soru tipi
                </MenuItem>
                <MenuItem value={3}>Tablolu Sıralama</MenuItem>
              </Select>
            </FormControl>
            <div className="grid grid-cols-2 gap-6">
              <FormControl fullWidth size="small">
                <InputLabel id="sub-que-que-pos-label">Seçenek Yönü</InputLabel>
                <Select
                  labelId="sub-que-que-pos-label"
                  id="sub-que-que-pos"
                  label="Seçenek Yönü"
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value={1}>Yan Yana, Yazı Yanda</MenuItem>
                  <MenuItem value={2}>Yan Yana, Yazı Aşağıda</MenuItem>
                  <MenuItem value={2}>Alt Alta, Yazı Yanda</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth size="small">
                <InputLabel id="sub-que-answer-choice-label">
                  Cevap Seçimi
                </InputLabel>
                <Select
                  labelId="sub-que-answer-choice-label"
                  id="sub-que-answer-choice"
                  label="Cevap Seçimi"
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value={1}>Tekli</MenuItem>
                  <MenuItem value={2}>Çoklu</MenuItem>
                </Select>
              </FormControl>
            </div>
          </div>
          <div className="mt-2 pb-6">
            <input type="file" />
          </div>
          <Button type="submit" variant="contained" fullWidth>
            Kaydet
          </Button>
        </form>
      </Box>
    </Modal>
  )
}

export default modal
