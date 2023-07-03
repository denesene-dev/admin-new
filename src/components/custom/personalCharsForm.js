import { useState, useEffect, useMemo } from 'react'
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField as Input,
  FormControlLabel,
  Radio,
  RadioGroup,
  useRadioGroup,
  styled
} from '@mui/material'
import { nanoid } from 'nanoid'
import items from '@/data/personalChars'
import { $fetch, apiUrl } from '@/utils'
import axios from 'axios'
import { toast } from 'react-toastify'
import { FiSave, FiEdit2 } from 'react-icons/fi'
import { Button } from '@nextui-org/react'
const defInputProps = {
  className: 'w-full',
  size: 'small'
}

const PersonalCharacteristics = ({ type, token, itemId }) => {
  const [state, setState] = useState({
    AnswerType: null,
    BackgroundImageSize: 'size120',
    BonusScore: null,
    BrandId: null,
    InterestId: itemId, // new question default value for 'kişisel özellikler'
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

  const [$$prepareToUpdateValue, $$setPrepareToUpdateValue] = useState({})

  useEffect(() => {
    if (type === 'editQuestion' && itemId !== null) {
      $fetch(`InterestQuestion/${itemId}`).then((r) =>
        $$setPrepareToUpdateValue(r)
      )
    }
  }, [])

  useEffect(() => {
    console.log(state)
  }, [state])

  useMemo(() => {
    if (
      typeof $$prepareToUpdateValue !== 'undefined' &&
      Object.entries($$prepareToUpdateValue).length > 0
    ) {
      const REMOVE_UNNECESSARY_KEYS_CAME_WITH_REQ = [
        'Name',
        'IsRequired',
        'IsDeleted',
        'Brand',
        'Interest',
        'InterestQuestionOptions',
        'InterestQuestionOptionValues'
      ]

      const getState = Object.entries($$prepareToUpdateValue).reduce(
        (acc, [_k, _v]) => {
          if (!REMOVE_UNNECESSARY_KEYS_CAME_WITH_REQ.includes(_k)) {
            acc[_k] = _v
          }
          return acc
        },
        {}
      )

      setState(getState)
    }
  }, [$$prepareToUpdateValue])

  const $SET = (event, key, type = 'auto') => {
    // this function gets the new state value from the event
    // and sets it to the form state
    const { value } = event.target
    return setDynamicFormState([key, type === 'numb' ? Number(value) : value])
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

  const handleCheckboxChange = (e, key) => {
    return setDynamicFormState([key, e.target.checked])
  }

  // the cursor parameter is necessarry for dynamicm the selecting options
  // so if the state keys option is a string that says the values comes from fetch request

  // the cursor parameter is used to find the key and value pair of the data returned
  // from the fetch request and this param must be an array!

  const Selecter = ({ label = 'Seçenek', stateKey, cursor = [] }) => {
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
    const [$$items, $$setItems] = useState([])

    useEffect(() => {
      if (typeof menuItems === 'string') {
        $fetch(menuItems.split('.')[1]).then((r) => $$setItems(r))
      }
    }, [])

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
          {Array.isArray(menuItems) &&
            menuItems.map(([text, val], index) => (
              <MenuItem value={val} key={index}>
                {text}
              </MenuItem>
            ))}
          {typeof menuItems === 'string' &&
            $$items.length > 0 &&
            $$items.map((_, i) => (
              <MenuItem value={_[cursor[1]]} key={i}>
                {_[cursor[0]]}
              </MenuItem>
            ))}
        </Select>
      </FormControl>
    )
  }

  const makeAsyncCall = (e) => {
    e.preventDefault()
    const requiredFields = [
      'OptionComponentType',
      'Question',
      'OptionDirection',
      'AnswerType',
      'ValueType'
    ]

    const filterRequirity = requiredFields.filter(
      (field) => state[field] === null
    )

    if (filterRequirity.length > 0) {
      toast.error('Lütfen zorunlu alanları eksiksiz doldurun!')
      return
    }

    switch (type) {
      case 'newQuestion':
        $new()
        break

      case 'editQuestion':
        $edit()
        break

      default:
        alert(type)
        break
    }
  }

  const $new = async () => {
    try {
      const { status } = await axios.post(apiUrl('InterestQuestion'), state, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (status !== 201) {
        throw new Error('Bir hata oluştu, lütfen daha sonra tekrar deneyin!')
      }

      window.location.reload()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const $edit = async () => {
    try {
      const { status } = await axios.put(
        apiUrl(`InterestQuestion/${itemId}`),
        state,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (status !== 204) {
        throw new Error('Bir hata oluştu, lütfen daha sonra tekrar deneyin!')
      }

      window.location.reload()
    } catch (e) {
      toast.error(e.message)
    }
  }

  function MyFormControlLabel(props) {
    const radioGroup = useRadioGroup()

    let checked = false

    if (radioGroup) {
      checked = radioGroup.value === props.value
    }

    return <StyledFormControlLabel checked={checked} {...props} />
  }
  const StyledFormControlLabel = styled((props) => (
    <FormControlLabel {...props} />
  ))(({ theme, checked }) => ({
    '.MuiFormControlLabel-label': checked && {
      color: theme.palette.secondary.main
    }
  }))

  return (
    <>
      <p className="text-xs">
        Formu göndermek için şu alanları lütfen <u>eksiksiz</u> doldurun: Soru
        Tipi, Soru, Seçenek Yönü, Cevap Seçimi, Cevap Tipi
      </p>
      <form onSubmit={makeAsyncCall} className="flex flex-col gap-2 mt-4">
        <div className="grid md:grid-cols-2 gap-4">
          <Selecter label="Soru Tipi" stateKey="OptionComponentType" />
          <Input
            {...defInputProps}
            value={state['Question']}
            onChange={(e) => $SET(e, 'Question')}
            placeholder="Soru"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4 items-center justify-center">
          <Selecter label="Seçenek Yönü" stateKey="OptionDirection" />
          <div className="grid md:grid-cols-2 gap-4 items-center justify-center">
            <div>
              <span className="text-xs block -mt-1">Cevap Seçimi</span>
              <RadioGroup
                onChange={(e) => $SET(e, 'AnswerType')}
                name="use-radio-group"
                className="-mt-1"
                row
              >
                <MyFormControlLabel
                  value="single"
                  label="Tekli"
                  control={<Radio color="secondary" size="small" />}
                  checked={state.AnswerType === 'single'}
                />
                <MyFormControlLabel
                  value="multiple"
                  label="Çoklu"
                  control={<Radio color="secondary" size="small" />}
                  checked={state.AnswerType === 'multiple'}
                />
              </RadioGroup>
            </div>
            <div>
              <span className="text-xs block -mt-1">Cevap Tipi</span>
              <RadioGroup
                onChange={(e) => $SET(e, 'ValueType')}
                name="use-radio-group"
                className="-mt-1"
                row
              >
                <MyFormControlLabel
                  value="text"
                  label="Metin"
                  control={<Radio color="secondary" size="small" />}
                  checked={state.ValueType === 'text'}
                />
                <MyFormControlLabel
                  value="number"
                  label="Sayı"
                  control={<Radio color="secondary" size="small" />}
                  checked={state.ValueType === 'number'}
                />
              </RadioGroup>
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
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
                control={<Radio color="secondary" size="small" />}
                checked={state.Sex === 'E'}
              />
              <MyFormControlLabel
                value="K"
                label="Kadın"
                control={<Radio color="secondary" size="small" />}
                checked={state.Sex === 'K'}
              />
            </RadioGroup>
          </div>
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
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="grid md:grid-cols-2 gap-4 items-center justify-center">
            <div>
              <span className="text-xs block -mt-1">Soru Durumu</span>
              <RadioGroup
                onChange={(e) => {
                  const val = e.target.value
                  if (val === '1') {
                    setDynamicFormState(['isLive', true])
                  } else {
                    setDynamicFormState(['isLive', false])
                  }
                }}
                name="use-radio-group"
                className="-mt-1"
                row
              >
                <MyFormControlLabel
                  value="1"
                  label="Aktif"
                  control={<Radio color="secondary" size="small" />}
                  checked={state.isLive}
                />
                <MyFormControlLabel
                  value="2"
                  label="Pasif"
                  control={<Radio color="secondary" size="small" />}
                  checked={!state.isLive}
                />
              </RadioGroup>
            </div>
            <div>
              <span className="text-xs block -mt-1">Bonus Soru</span>
              <RadioGroup
                onChange={(e) => {
                  const val = e.target.value
                  if (val === '1') {
                    setDynamicFormState(['IsBonus', true])
                  } else {
                    setDynamicFormState(['IsBonus', false])
                  }
                }}
                name="use-radio-group"
                className="-mt-1"
                row
              >
                <MyFormControlLabel
                  value="1"
                  label="Var"
                  control={<Radio color="secondary" size="small" />}
                  checked={state.IsBonus}
                />
                <MyFormControlLabel
                  value="0"
                  label="Yok"
                  control={<Radio color="secondary" size="small" />}
                  checked={!state.IsBonus}
                />
              </RadioGroup>
            </div>
          </div>
          <Input
            {...defInputProps}
            value={state['BonusScore']}
            onChange={(e) => $SET(e, 'BonusScore')}
            placeholder="Bonus Soru Puan"
            disabled={state['IsBonus'] === false}
          />
        </div>
        <Button
          type="submit"
          icon={
            type === 'newQuestion' ? (
              <FiSave size={24} />
            ) : (
              <FiEdit2 size={18} />
            )
          }
          flat
          color="secondary"
          auto
        >
          {type === 'newQuestion' && 'Soruyu Ekle'}
          {type === 'editQuestion' && 'Soruyu Düzenle'}
        </Button>
      </form>
    </>
  )
}

export default PersonalCharacteristics
