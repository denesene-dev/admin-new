import {
  Modal,
  Box,
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  TextField,
  Radio
} from '@mui/material'
import { RiAddFill } from 'react-icons/ri'
import { FiEdit2 } from 'react-icons/fi'
import FormControlLabel from '@mui/material/FormControlLabel'
import { useState, useEffect } from 'react'
import RadioGroup, { useRadioGroup } from '@mui/material/RadioGroup'
import { styled } from '@mui/material'
import { Button } from '@nextui-org/react'
import { CloseIcon, hideSidebar, modalStyle } from './helpers'

export const KisiselOzelliklerSoru = ({ state, setState, type, setType }) => {
  const [questionType, setQuestionType] = useState('')
  const [questionDirection, setQuestionDirection] = useState('')

  const StyledFormControlLabel = styled((props) => (
    <FormControlLabel {...props} />
  ))(({ theme, checked }) => ({
    '.MuiFormControlLabel-label': checked && {
      color: theme.palette.primary.main
    }
  }))

  function MyFormControlLabel(props) {
    const radioGroup = useRadioGroup()

    let checked = false

    if (radioGroup) {
      checked = radioGroup.value === props.value
    }

    return <StyledFormControlLabel checked={checked} {...props} />
  }

  const handleClose = () => {
    setState(false)
    setType('newQuestion')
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
            {type === 'newQuestion'
              ? 'Yeni Soru Ekleme'
              : type === 'editQuestion'
              ? 'Soruyu Düzenle'
              : 'Başlık!'}
          </h1>
          <span className="cursor-pointer" onClick={() => setState(false)}>
            <CloseIcon
              className="hover:text-red-600 transition-all"
              size={30}
            />
          </span>
        </div>
        <form>
          <div className="grid grid-cols-2 gap-4">
            <FormControl fullWidth size="small">
              <InputLabel id="demo-simple-select-label">Soru Tipi</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={questionType}
                label="Soru Tip"
                onChange={(e) => setQuestionType(e.target.value)}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Buton</MenuItem>
                <MenuItem value={2}>
                  Birden fazla cevabı olan soru tipi
                </MenuItem>
                <MenuItem value={3}>
                  Sadece bir tane cevabı olan soru tipi
                </MenuItem>
                <MenuItem value={4}>Yazı alanı</MenuItem>
                <MenuItem value={5}>Fotoğraflı Soru</MenuItem>
                <MenuItem value={6}>Akordiyon</MenuItem>
                <MenuItem value={7}>Sıralama</MenuItem>
                <MenuItem value={8}>Tablolu Sıralama</MenuItem>
                <MenuItem value={9}>Akordiyon içinde Tablolu Sıralama</MenuItem>
                <MenuItem value={10}>Pop-up&apos;lı soru</MenuItem>
                <MenuItem value={11}>Tabloda İç İçe Soru</MenuItem>
              </Select>
            </FormControl>
            <TextField
              className="w-full"
              id="outlined-basic"
              label="Soru"
              variant="outlined"
              size="small"
            />

            <FormControl fullWidth size="small">
              <InputLabel id="demo-simple-select-label-2">
                Seçenek Yönü
              </InputLabel>
              <Select
                labelId="demo-simple-select-label-2"
                id="demo-simple-select-2"
                value={questionDirection}
                label="Seçenek Yönü"
                onChange={(e) => setQuestionDirection(e.target.value)}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Yan Yana, Yazı Yanda</MenuItem>
                <MenuItem value={2}>Yan Yana, Yazı Aşağıda</MenuItem>
                <MenuItem value={3}>Alt Alta, Yazı Yanda</MenuItem>
              </Select>
            </FormControl>
            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs block -mt-1">Cevap Seçimi</span>
                <RadioGroup name="use-radio-group" className="-mt-1" row>
                  <MyFormControlLabel
                    value="first"
                    label="Tekli"
                    control={<Radio size="small" />}
                  />
                  <MyFormControlLabel
                    value="second"
                    label="Çoklu"
                    control={<Radio size="small" />}
                  />
                </RadioGroup>
              </div>
              <div style={{ borderLeft: '1px solid #ddd' }} className="pl-5">
                <span className="text-xs block -mt-1">Cevap Tipi</span>
                <RadioGroup name="use-radio-group" className="-mt-1" row>
                  <MyFormControlLabel
                    value="first"
                    label="Metin"
                    control={<Radio size="small" />}
                  />
                  <MyFormControlLabel
                    value="second"
                    label="Sayı"
                    control={<Radio size="small" />}
                  />
                </RadioGroup>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="flex justify-between items-center ml-3">
              <div>
                <span className="text-xs block -mt-1">Cinsiyet</span>
                <RadioGroup name="use-radio-group" className="-mt-1" row>
                  <MyFormControlLabel
                    value="first"
                    label="Erkek"
                    control={<Radio size="small" />}
                  />
                  <MyFormControlLabel
                    value="second"
                    label="Kadın"
                    control={<Radio size="small" />}
                  />
                </RadioGroup>
              </div>
            </div>
            <TextField
              className="w-full"
              id="outlined-basic"
              label="Sıra"
              variant="outlined"
              size="small"
            />
            <TextField
              className="w-full"
              id="outlined-basic"
              label="Puan"
              variant="outlined"
              size="small"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <FormControl fullWidth size="small">
              <InputLabel id="demo-simple-select-label-2">Marka</InputLabel>
              <Select
                labelId="demo-simple-select-label-2"
                id="demo-simple-select-2"
                value={questionDirection}
                label="Marka"
                onChange={(e) => setQuestionDirection(e.target.value)}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Xiaomi</MenuItem>
                <MenuItem value={2}>Apple</MenuItem>
                <MenuItem value={3}>Samsung</MenuItem>
              </Select>
            </FormControl>
            <div className="flex justify-between items-center ml-3">
              <div>
                <span className="text-xs block -mt-1">Soru Durumu</span>
                <RadioGroup name="use-radio-group" className="-mt-1" row>
                  <MyFormControlLabel
                    value="first"
                    label="Aktif"
                    control={<Radio size="small" />}
                  />
                  <MyFormControlLabel
                    value="second"
                    label="Pasif"
                    control={<Radio size="small" />}
                  />
                </RadioGroup>
              </div>
            </div>
            <TextField
              className="w-full"
              id="outlined-basic"
              label="Bonus Soru"
              variant="outlined"
              size="small"
            />
            <div className="flex justify-between items-center ml-3">
              <div>
                <span className="text-xs block -mt-1">Bonus Soru Durumu</span>
                <RadioGroup name="use-radio-group" className="-mt-1" row>
                  <MyFormControlLabel
                    value="first"
                    label="Var"
                    control={<Radio size="small" />}
                  />
                  <MyFormControlLabel
                    value="second"
                    label="Yok"
                    control={<Radio size="small" />}
                  />
                </RadioGroup>
              </div>
            </div>
          </div>
          <Button color="secondary" flat className="mt-3 w-full">
            {type === 'newQuestion' && (
              <>
                <RiAddFill
                  className="-ml-1 mr-2"
                  size={24}
                  fill="currentColor"
                />
                Soruyu Ekle
              </>
            )}
            {type === 'editQuestion' && (
              <>
                <FiEdit2 className="-ml-1 mr-2" size={14} fill="currentColor" />
                Soruyu Güncelle
              </>
            )}
          </Button>
        </form>
      </Box>
    </Modal>
  )
}
