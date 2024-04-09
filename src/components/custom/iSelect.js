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
import { Text, Button } from '@nextui-org/react'
import { FiPlusCircle } from 'react-icons/fi'
import { toast } from 'react-toastify'

const ISelectContext = createContext(null)

export function ISelect({ tableKey, label, titleKey, identifier }) {
  const context = useContext(ISelectContext)
  const options = context?.options ?? {}
  const [data, setData] = useState(options[tableKey])

  if (!context || !data) return

  const filterTempOptions = (options) => {
    return options.filter(
      (option) => !String(option[identifier]).startsWith('rand')
    )
  }

  return (
    <div className="flex items-center gap-2 w-full">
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
      <IconButton color="secondary">
        <FiPlusCircle />
      </IconButton>
    </div>
  )
}

export const Wrapper = ({ children, title }) => (
  <section>
    {title && (
      <Text className="text-center mb-4" h3>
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
      value={{ options, values, replaceMainId, setValues }}
    >
      {loading ? <CircularProgress color="secondary" size={24} /> : children}
    </ISelectContext.Provider>
  )
}
