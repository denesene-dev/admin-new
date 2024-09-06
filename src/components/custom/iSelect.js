import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react'
import axios from 'axios'

import CircularProgress from '@mui/material/CircularProgress'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import { Text, Button, Modal, Input } from '@nextui-org/react'
import { FiPlusCircle } from 'react-icons/fi'
import { toast } from 'react-toastify'

const ISelectContext = createContext(null)

export function ISelect({
  tableKey,
  label,
  titleKey,
  identifier,
  fetchDetail
}) {
  const context = useContext(ISelectContext)
  const options = context?.options ?? {}
  const [data, setData] = useState(options[tableKey])
  const [newCat, setNewCat] = useState('')
  const [visible, setVisible] = useState(false)

  const payload = {
    input: newCat.toLocaleUpperCase('tr-TR')
  }

  const addNewCat = async () => {
    try {
      await axios.post(
        `http://localhost:3333/product/property/${fetchDetail}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      toast.success('Yeni Kategori başarıyla eklendi!')
      const { data } = await axios.get(context.optionsUri)
      setData(data[tableKey])
      closeHandler()
    } catch (err) {
      console.log(err)
      toast.error('Yeni Kategori oluşturulamadı!')
    }
  }

  const closeHandler = () => {
    setNewCat('')
    setVisible(false)
  }

  if (!context || !data) return

  const filterTempOptions = (options) => {
    return options.filter(
      (option) => !String(option[identifier]).startsWith('rand')
    )
  }

  return (
    <div className="flex items-center gap-2 w-full">
      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible}
        onClose={closeHandler}
      >
        <Modal.Header className="text-[#7408a6] font-semibold text-lg">
          Yeni {label} Ekle
        </Modal.Header>
        <Modal.Body className="text-center">
          DNSN sistemimizde bulunmayan bir {label} eklemek üzeresin.
          <div className="!flex !flex-col !items-center !justify-center !w-full !mt-6">
            <Input
              fullWidth
              bordered
              color="secondary"
              placeholder={label}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <Button
              onPress={() => addNewCat()}
              className="mt-5 -mb-3"
              color="secondary"
            >
              EKLE
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>
      <Autocomplete
        multiple
        defaultValue={context.values[tableKey]}
        options={data}
        limitTags={2}
        className="w-full"
        isOptionEqualToValue={(option, value) =>
          option[identifier] === value[identifier]
        }
        getOptionLabel={(option) => option[titleKey]}
        onChange={(event, newValue) => {
          console.log(context)
          context.setValues((prevState) => ({
            ...prevState,
            [tableKey]: newValue
          }))
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            variant="standard"
            label={label}
            onChange={() => console.log(params)}
            color="secondary"
            onBlur={() => {
              if (
                data.some((item) => String(item[identifier]).startsWith('rand'))
              ) {
                setData((options) => filterTempOptions(options))
              }
            }}
          />
        )}
      />
      <IconButton onClick={() => setVisible(true)} color="secondary">
        <FiPlusCircle />
      </IconButton>
    </div>
  )
}

export const Wrapper = ({ children, title }) => (
  <section>
    {title && (
      <Text className="text-center mb-4 text-[#7408a6] text-xl font-semibold">
        {title}
      </Text>
    )}
    <div className="grid lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2 mb-4">
      {children}
    </div>
  </section>
)

export const SubmitButton = ({ formDataPostUri }) => {
  const context = useContext(ISelectContext)
  const [disabled, setDisabled] = useState(false)
  if (!context) return

  const handleSubmit = useCallback(async () => {
    try {
      setDisabled(true)
      const headers = {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      }

      const { data } = await axios.post(
        context.replaceMainId(formDataPostUri),
        context.values,
        headers
      )
      toast.success(data.message)
    } catch (e) {
      console.error(e)
    } finally {
      setDisabled(false)
    }
  }, [context, formDataPostUri])

  return (
    <Button
      color="secondary"
      onClick={handleSubmit}
      disabled={disabled}
      className="w-full"
    >
      {disabled ? 'GÖNDERİLİYOR..' : 'GÖNDER'}
    </Button>
  )
}

export function ISelectProvider({
  children,
  mainId,
  optionsUri,
  defaultOptionsUri,
  initialValues
}) {
  const [values, setValues] = useState(initialValues)
  const [options, setOptions] = useState(null)
  const [loading, setLoading] = useState(false)

  const replaceMainId = useCallback(
    (string) => string.replace(/:mainId/, mainId),
    [mainId]
  )

  const getDefaultOptions = useCallback(async () => {
    try {
      const { data } = await axios.get(replaceMainId(defaultOptionsUri))
      setValues(data)
      return data
    } catch (e) {
      console.error(e)
    }
  }, [defaultOptionsUri, mainId])

  const getData = useCallback(async () => {
    try {
      const { data } = await axios.get(optionsUri)
      setOptions(data)
      return data
    } catch (e) {
      console.error(e)
    }
  }, [optionsUri])

  const firstLoadUI = async () => {
    setLoading(true)
    await getData()
    await getDefaultOptions()
    setLoading(false)
  }

  useEffect(() => {
    firstLoadUI()
  }, [])

  return (
    <ISelectContext.Provider
      value={{
        options,
        values,
        replaceMainId,
        setValues,
        optionsUri
      }}
    >
      {loading ? <CircularProgress color="secondary" size={24} /> : children}
    </ISelectContext.Provider>
  )
}
