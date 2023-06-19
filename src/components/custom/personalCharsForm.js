/*

 const StyledFormControlLabel = styled((props) => (
    <FormControlLabel {...props} />
  ))(({ theme, checked }) => ({
    '.MuiFormControlLabel-label': checked && {
      color: theme.palette.primary.main
    }
  }))

<form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <FormControl fullWidth size="small">
                <InputLabel id="demo-simple-select-label">Soru Tipi</InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={formState['ValueType']}
                  label="Soru Tip"
                  onChange={(e) => $SET(e, 'ValueType')}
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
                  <MenuItem value={9}>
                    Akordiyon içinde Tablolu Sıralama
                  </MenuItem>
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
                value={formState['Question']}
                onChange={(e) => $SET(e, 'Question')}
              />

              <FormControl fullWidth size="small">
                <InputLabel id="demo-simple-select-label-2">
                  Seçenek Yönü
                </InputLabel>
                <Select
                  labelId="demo-simple-select-label-2"
                  id="demo-simple-select-2"
                  value={formState['OptionDirection']}
                  label="Seçenek Yönü"
                  onChange={(e) => $SET(e, 'OptionDirection')}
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
                  <RadioGroup
                    onChange={(e) => $SET(e, 'AnswerType')}
                    name="use-radio-group"
                    className="-mt-1"
                    row
                    value={formState['AnswerType']}
                  >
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
                  <RadioGroup
                    onChange={(e) => $SET(e, 'ValueType')}
                    name="use-radio-group"
                    className="-mt-1"
                    row
                  >
                    <MyFormControlLabel
                      value="first"
                      label="text"
                      control={<Radio size="small" />}
                    />
                    <MyFormControlLabel
                      value="second"
                      label="number"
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
                  <RadioGroup
                    onChange={(e) => $SET(e, 'Sex')}
                    name="use-radio-group"
                    className="-mt-1"
                    row
                  >
                    <MyFormControlLabel
                      value="E"
                      label="Erkek"
                      control={<Radio size="small" />}
                    />
                    <MyFormControlLabel
                      value="K"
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
                value={formState['OrderNo']}
                onChange={(e) => $SET(e, 'OrderNo')}
              />
              <TextField
                className="w-full"
                id="outlined-basic"
                label="Puan"
                variant="outlined"
                size="small"
                value={formState['Score']}
                onChange={(e) => $SET(e, 'Score')}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <FormControl fullWidth size="small">
                <InputLabel id="demo-simple-select-label-2">Marka</InputLabel>
                <Select
                  labelId="demo-simple-select-label-2"
                  id="demo-simple-select-2"
                  label="Marka"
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
                  <RadioGroup
                    onChange={(e) => $SET(e, 'BonusScore')}
                    value={formState['BonusScore']}
                    name="use-radio-group"
                    className="-mt-1"
                    row
                  >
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
            <Button
              type="submit"
              color="secondary"
              flat
              className="mt-3 w-full"
            >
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
                  <FiEdit2
                    className="-ml-1 mr-2"
                    size={14}
                    fill="currentColor"
                  />
                  Soruyu Güncelle
                </>
              )}
            </Button>
          </form>
*/

// import { RiAddFill } from 'react-icons/ri'
// import { FiEdit2 } from 'react-icons/fi'
// import FormControlLabel from '@mui/material/FormControlLabel'
// import RadioGroup, { useRadioGroup } from '@mui/material/RadioGroup'
// import { styled } from '@mui/material'

/*
import {
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  TextField,
  Radio
} from '@mui/material'

function MyFormControlLabel(props) {
    const radioGroup = useRadioGroup()

    let checked = false

    if (radioGroup) {
      checked = radioGroup.value === props.value
    }

    return <StyledFormControlLabel checked={checked} {...props} />
  }
*/

import { useState, useMemo } from 'react'
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField as Input
} from '@mui/material'
import { nanoid } from 'nanoid'
import items from '@/data/personalChars'

const defInputProps = {
  className: 'w-full',
  size: 'small'
}

const PersonalCharacteristics = ({ type }) => {
  const [state, setState] = useState({
    AnswerType: null,
    BackgroundImageSize: null,
    BonusScore: null,
    BrandId: null,
    InterestId: null,
    InterestQuestionId: null,
    IsBonus: null,
    NumberOfOptions: null,
    OptionComponentType: null,
    OptionDirection: null,
    OrderNo: null,
    Question: null,
    Score: null,
    Sex: null,
    ValueType: null,
    isLive: null
  })

  const $SET = (event, key) => {
    // this function gets the new state value from the event
    // and sets it to the form state
    const { value } = event.target
    return setDynamicFormState([key, value])
  }

  const setDynamicFormState = ([key, newVal]) => {
    // the first parameter of this function is the original state's key
    // and the second one is the new state's value for updating object's value
    if (typeof state[key] === 'undefined') {
      throw new TypeError(
        'Invalid state key `' + key + '` provided to dynamic form state'
      )
    }

    return setState({
      ...state,
      [key]: newVal
    })
  }

  const Selecter = ({ label = 'Seçenek', stateKey, defaultVal = null }) => {
    if (typeof stateKey === 'undefined') {
      throw new Error(
        'please provide a state key to update dynamically form state..'
      )
    }

    const genereateRandomId = `s-${nanoid()}`
    const findItemId = items.findIndex((item) => item.identifier === label)

    if (findItemId === -1) {
      throw new Error(
        'the label must be included in the list of items array: data/personalChars.js'
      )
    }

    const menuItems = items[findItemId]?.opts ?? []

    return (
      <FormControl fullWidth size="small">
        <InputLabel id={genereateRandomId}>{label}</InputLabel>
        <Select
          labelId={genereateRandomId}
          label={label}
          onChange={(e) => $SET(e, stateKey)}
          value={state[stateKey]}
        >
          <MenuItem value={null}>
            <em>Boş</em>
          </MenuItem>
          {menuItems.map(([text, val], index) => (
            <MenuItem value={val} key={index}>
              {text}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    )
  }

  const makeAsyncCall = async () => {
    console.log('State: ', state)
  }

  useMemo(() => {
    console.log('State changed to: ', state)
  }, [state])

  return (
    <form onSubmit={makeAsyncCall}>
      <div className="grid grid-cols-2 gap-6">
        <div className="grid grid-cols-3 gap-6">
          <Input
            {...defInputProps}
            value={state['OrderNo']}
            onChange={(e) => $SET(e, 'OrderNo')}
            placeholder="Sıra"
          />
          <Input
            {...defInputProps}
            value={state['Score']}
            onChange={(e) => $SET(e, 'Score')}
            placeholder="Puan"
          />
          <span>3</span>
        </div>
        <Selecter
          label="Soru Tipi"
          stateKey="OptionComponentType"
          defaultVal="Yazı alanı"
        />
      </div>
    </form>
  )
}

export default PersonalCharacteristics
