import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Modal,
  Select,
  TextField
} from '@mui/material'
import { modalStyle, hideSidebar, CloseIcon } from './helpers'
import { useEffect, useState } from 'react'
import { AiOutlineAppstoreAdd } from 'react-icons/ai'
import { Button } from '@nextui-org/react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { findAuthToken } from '@/utils'

const modal = ({ state, setState, item, modalType = 'add' }) => {
  useEffect(() => hideSidebar(state), [state])
  console.log(item)

  const [orderNo, setOrderNo] = useState(
    modalType === 'edit' && item ? item?.OrderNo : ''
  )
  const [optionValue, setOptionValue] = useState(
    modalType === 'edit' && item ? item?.Value : ''
  )
  const [optionText, setOptionText] = useState(
    modalType === 'edit' && item ? item?.OptionText : ''
  )
  const [optionPopUpText, setOptionPopUpText] = useState(
    modalType === 'edit' && item ? item?.PopupSentence : ''
  )
  const [subOptionType, setSubOptionType] = useState(
    modalType === 'edit' && item ? item?.ComponentType : ''
  )
  const [subOptionDirection, setSubOptionDirection] = useState(
    modalType === 'edit' && item ? item?.OptionDirection : ''
  )
  const [answerSelection, setAnswerSelection] = useState(
    modalType === 'edit' && item ? item?.AnswerType : ''
  )
  const [image, setImage] = useState('')
  const [imagePreview, setImagePreview] = useState('')

  const [token] = findAuthToken()

  function handleClose() {
    setState(false)
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    const formData = new FormData()
    const fileReader = new FileReader()

    fileReader.onload = (event) => {
      const result = event.target.result
      setImagePreview(result)
    }

    fileReader.readAsBinaryString(file)

    formData.append('image', file)
    setImage(formData)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    let submitItem

    if (modalType === 'add') {
      const [_item_] = item
      submitItem = _item_
    } else if (modalType === 'edit') {
      submitItem = item
    }

    try {
      const { status, data } = await axios[
        modalType === 'add' ? 'post' : modalType === 'edit' ? 'put' : 'get'
      ](
        `${process.env.NEXT_PUBLIC_API_URL}/InterestQuestionOption${
          modalType === 'edit' ? `/${submitItem?.InterestQuestionOptionId}` : ''
        }`,
        {
          AnswerType: answerSelection,
          BackgroundImageUrl:
            modalType === 'edit' && item.BackgroundImageUrl !== null
              ? item?.BackgroundImageUrl
              : null,
          ComponentType: subOptionType,
          InterestQuestionId: submitItem.InterestQuestionId,
          InterestQuestionOptionId: submitItem.InterestQuestionOptionId,
          InterestQuestionOptionValues: [],
          InterestedQuestionOptionId: null,
          IsActive:
            modalType === 'edit' ? 1 : submitItem?.IsLive === 'Aktif' ? 1 : 0,
          IsDetail: 0,
          OptionDirection: subOptionDirection,
          OptionText: optionText,
          OptionTextPosition: null,
          OrderNo: parseInt(orderNo),
          PopupSentence: optionPopUpText,
          Value: optionValue
        },
        { headers: { Authorization: 'Bearer ' + token } }
      )

      if (modalType === 'add' && status !== 201) {
        throw new Error('Bir hata oluştu!')
      }

      if (modalType === 'edit' && status !== 204) {
        throw new Error('Bir hata oluştu!')
      }

      if (modalType === 'edit' && image) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/InterestImageUrl/${submitItem?.InterestQuestionOptionId}`,
          image,
          {
            headers: {
              Authorization: 'Bearer ' + token
            }
          }
        )
      }

      const idForImage = data?.InterestQuestionOptionId ?? false

      if (idForImage) {
        const { status: statusForImage, data: dataForImage } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/InterestImageUrl/${idForImage}`,
          image,
          {
            headers: {
              Authorization: 'Bearer ' + token
            }
          }
        )

        if (statusForImage !== 201) {
          throw new Error(
            dataForImage?.HataMesaji
              ? dataForImage.HataMesaji
              : 'Resim yüklenemedi'
          )
        }
      }

      window.location.reload()
    } catch (e) {
      console.error(e)
      toast.error(e.message)
    }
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
          <h1 className="text-xl text-[#7408a6]" style={{ marginBottom: 0 }}>
            {modalType === 'add' && 'Yeni Seçenek Ekle'}
            {modalType === 'edit' && 'Seçeneği Düzenle'}
          </h1>
          <span className="cursor-pointer" onClick={() => setState(false)}>
            <CloseIcon
              className="hover:text-red-600 transition-all"
              size={30}
            />
          </span>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-6 pb-6">
            <TextField
              label="Sıra No"
              variant="standard"
              id="order-no"
              size="small"
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
            />
            <TextField
              label="Değer"
              variant="standard"
              id="option-value"
              size="small"
              value={optionValue}
              onChange={(e) => setOptionValue(e.target.value)}
            />
            <TextField
              label="Seçenek Yazısı"
              variant="standard"
              id="option-text"
              size="small"
              value={optionText}
              onChange={(e) => setOptionText(e.target.value)}
            />
            <TextField
              label="Pop-up Yazısı"
              variant="standard"
              id="popup-text"
              size="small"
              value={optionPopUpText}
              onChange={(e) => setOptionPopUpText(e.target.value)}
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
                value={subOptionType}
                onChange={(e) => setSubOptionType(e.target.value)}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value="checkbox">
                  Birden fazla cevabı olan soru tipi
                </MenuItem>
                <MenuItem value="radio">
                  Sadece bir tane cevabı olan soru tipi
                </MenuItem>
                <MenuItem value="table-order">Tablolu Sıralama</MenuItem>
              </Select>
            </FormControl>
            <div className="grid grid-cols-2 gap-6">
              <FormControl fullWidth size="small">
                <InputLabel id="sub-que-que-pos-label">Seçenek Yönü</InputLabel>
                <Select
                  labelId="sub-que-que-pos-label"
                  id="sub-que-que-pos"
                  label="Seçenek Yönü"
                  value={subOptionDirection}
                  onChange={(e) => setSubOptionDirection(e.target.value)}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value="leftAndRight-direction">
                    Yan Yana, Yazı Yanda
                  </MenuItem>
                  <MenuItem value="leftAndDown-direction">
                    Yan Yana, Yazı Aşağıda
                  </MenuItem>
                  <MenuItem value="down-direction">
                    Alt Alta, Yazı Yanda
                  </MenuItem>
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
                  value={answerSelection}
                  onChange={(e) => setAnswerSelection(e.target.value)}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value="single">Tekli</MenuItem>
                  <MenuItem value="multiple">Çoklu</MenuItem>
                </Select>
              </FormControl>
            </div>
          </div>
          <div
            className="flex justify-between w-full mt-2 pb-6"
            style={{
              padding: image ? '0 1em' : '0',
              height: image ? '150px' : 'auto',
              alignItems: image ? 'center' : 'flex-start'
            }}
          >
            <input type="file" onChange={handleFileChange} />
            {imagePreview && (
              <div className="w-[250px] h-full overflow-hidden rounded-2xl">
                <img
                  src={`data:image/jpeg;base64,${btoa(imagePreview)}`}
                  alt="Uploaded"
                  className="object-fit w-full h-full"
                />
              </div>
            )}
          </div>
          <Button
            type="submit"
            variant="contained"
            icon={<AiOutlineAppstoreAdd size={24} />}
            flat
            color="secondary"
            auto
            className="w-full mt-4"
          >
            {modalType === 'add' && 'SEÇENEK EKLE'}
            {modalType === 'edit' && 'SEÇENEĞİ DÜZENLE'}
          </Button>
        </form>
      </Box>
    </Modal>
  )
}

export default modal
