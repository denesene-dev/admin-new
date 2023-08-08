/* eslint-disable @next/next/no-img-element */
import { apiUrl, findAuthToken } from '@/utils'
import { Autocomplete, TextField } from '@mui/material'
import { Input, Loading, Radio, Text } from '@nextui-org/react'
import axios from 'axios'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

export function formatDate(inputDate) {
  const date = new Date(inputDate)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate() - 1).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function SelectComponent({ data, label, stateKey, dispatch, stateVal }) {
  const defValue = data.find((i) => i.value === stateVal)?.label

  const handleChange = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { value } = data.find((i) => i.label === event.target.textContent)

      dispatch((prevVal) => ({
        ...prevVal,
        [stateKey]: value
      }))

      return
    }

    dispatch((prevVal) => ({
      ...prevVal,
      [stateKey]: null
    }))
  }

  return (
    <Autocomplete
      fullWidth
      disablePortal
      options={data}
      color="purple"
      onChange={handleChange}
      renderInput={(params) => (
        <TextField {...params} label={label} color="secondary" />
      )}
      defaultValue={typeof defValue !== 'undefined' ? defValue : ''}
    />
  )
}

const NewBoxLayout = ({ formState, details }) => {
  const [authToken] = findAuthToken()

  const [_formState, setFormState] = formState

  const [projects, setProjects] = useState([])
  const [physicalBoxes, setPhysicalBoxes] = useState([])
  const [brandPreSurveys, setBrandPreSurveys] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const [pboxInfo, setPboxInfo] = useState({
    Height: 0,
    Length: 0,
    Weight: 0,
    Width: 0
  })

  console.log('State: ', _formState, 'box info', pboxInfo)

  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState(null)

  const postImageWithId = async (boxId) => {
    setIsLoading(true)

    try {
      await axios.post(apiUrl(`UploadBoxPhoto?id=${boxId}`), binaryData, {
        headers: { Authorization: 'Bearer ' + authToken }
      })
    } catch (e) {
      console.error(e)
      toast.error('Resim gönderilemedi!')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (details?.BoxId && binaryData !== null) {
      postImageWithId(details.BoxId)
    }
  }, [details])

  const handleRadioChange = (evt) => {
    setFormState((prevState) => ({ ...prevState, IsActive: Number(evt) }))
  }

  const handleDatePicker = (e, key) => {
    const inputDateString = e.target.value
    let svalue = null

    if (inputDateString.length > 0) {
      const dateObject = new Date(inputDateString)

      dateObject.setUTCHours(21)
      dateObject.setUTCMinutes(0)
      dateObject.setUTCSeconds(0)
      dateObject.setUTCMilliseconds(0)

      svalue = dateObject.toISOString()
    }

    setFormState((p) => ({ ...p, [key]: svalue }))
  }

  const handleInputChange = (evt) => {
    const val = evt.target.value
    let num

    if (val.length === 0) {
      num = null
    } else {
      num = Number(val)
    }

    setFormState((p) => ({ ...p, Quantity: num }))
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]

    const formData = new FormData()
    const fileReader = new FileReader()

    fileReader.onload = (event) => {
      const result = event.target.result
      setPreview(result)
    }

    fileReader.readAsBinaryString(file)

    formData.append('image', file)
    setBinaryData(formData)
  }

  useEffect(() => {
    const getAllFieldData = async () => {
      try {
        const fetchEndpoints = [
          'GetProjects',
          'GetPhysicalBoxes',
          'GetBrandPreSurveys?brandId=undefined'
        ].map((ep) =>
          axios.get(apiUrl(ep), {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          })
        )

        const [_, __, ___] = (await Promise.all(fetchEndpoints)).map(
          (f) => f.data
        )

        setProjects(_)
        setPhysicalBoxes(__)
        setBrandPreSurveys(___)
      } catch (e) {
        console.error(e)
        toast.success('An error occurred while getting data ')
      } finally {
        setIsLoading(false)
      }
    }

    getAllFieldData()
  }, [])

  useEffect(() => {
    const selectedPhysicalBox = _formState?.FBoxId
    const findPBox = physicalBoxes.find((i) => i.FBoxId === selectedPhysicalBox)

    if (typeof findPBox !== 'undefined') {
      let keys = Object.keys(pboxInfo)
      let properties = {}
      for (const [k, v] of Object.entries(findPBox)) {
        if (keys.includes(k)) {
          properties[k] = v
        }
      }
      setPboxInfo(properties)
    }
  }, [_formState?.FBoxId])

  if (isLoading) {
    return (
      <div className="mt-2 min-h-[240px] flex items-center justify-center">
        <Loading type="spinner" size="lg" />
        <Text b css={{ d: 'inline-block', ml: '8px' }}>
          Yükleniyor..
        </Text>
      </div>
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <section className="py-4">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-3 gap-10">
          <TextField
            label="Kutu Adı*"
            color="secondary"
            onChange={(e) => {
              const vl = e.target.value

              setFormState((p) => ({
                ...p,
                BoxName: vl.length === 0 ? null : vl
              }))
            }}
            defaultValue={_formState['BoxName']}
          />
          <SelectComponent
            data={projects.reduce((acc, val) => {
              acc.push({
                label: val.ProjectName,
                value: val.ProjectId
              })
              return acc
            }, [])}
            label="Proje*"
            stateKey="ProjectId"
            dispatch={setFormState}
            stateVal={_formState['ProjectId']}
          />
          <SelectComponent
            data={physicalBoxes.reduce((acc, val) => {
              acc.push({
                label: val.BoxName,
                value: val.FBoxId
              })
              return acc
            }, [])}
            label="Fiziksel Kutu"
            stateKey="FBoxId"
            dispatch={setFormState}
            stateVal={_formState['FBoxId']}
          />
        </div>
        <div className="grid grid-cols-3 mt-5 gap-10">
          <Input
            color="secondary"
            clearable
            bordered
            label="Seçim Başlangıç Tarihi*"
            type="date"
            onChange={(e) => handleDatePicker(e, 'SelectionStartDate')}
            initialValue={
              _formState['SelectionStartDate'] !== null
                ? formatDate(_formState['SelectionStartDate'])
                : ''
            }
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Seçim Bitiş Tarihi*"
            type="date"
            onChange={(e) => handleDatePicker(e, 'SelectionEndDate')}
            initialValue={
              _formState['SelectionEndDate'] !== null
                ? formatDate(_formState['SelectionEndDate'])
                : ''
            }
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Son Anket Tarihi*"
            type="date"
            onChange={(e) => handleDatePicker(e, 'LastSurveyDate')}
            initialValue={
              _formState['LastSurveyDate'] !== null
                ? formatDate(_formState['LastSurveyDate'])
                : ''
            }
          />
        </div>
        <div className="grid grid-cols-5 mt-5 gap-10">
          <Input
            type="number"
            min={0}
            color="secondary"
            clearable
            bordered
            label="Adet*"
            onChange={handleInputChange}
            initialValue={
              _formState['Quantity'] !== -1 ? _formState['Quantity'] : ''
            }
          />
          <Input
            color="secondary"
            bordered
            label="Ağırlık (gr)"
            helperText="Otomatik"
            value={
              pboxInfo.Weight === 0 ? 'Fiziksel Kutu Seçiniz' : pboxInfo.Weight
            }
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
          <Input
            color="secondary"
            bordered
            label="Yükseklik (cm)"
            helperText="Otomatik"
            value={
              pboxInfo.Height === 0 ? 'Fiziksel Kutu Seçiniz' : pboxInfo.Height
            }
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
          <Input
            color="secondary"
            bordered
            label="Genişlik (cm)"
            value={
              pboxInfo.Width === 0 ? 'Fiziksel Kutu Seçiniz' : pboxInfo.Width
            }
            helperText="Otomatik"
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
          <Input
            color="secondary"
            bordered
            label="Uzunluk (cm)"
            helperText="Otomatik"
            value={
              pboxInfo.Length === 0 ? 'Fiziksel Kutu Seçiniz' : pboxInfo.Length
            }
            disabled
            placeholder="Fiziksel Kutu seçiniz."
            onChange={(event) => console.log(event)}
          />
        </div>
        <div className="grid grid-cols-3 mt-8 gap-10 items-center justify-center">
          <SelectComponent
            data={brandPreSurveys.reduce((acc, val) => {
              acc.push({
                label: val.BrandName,
                value: val.Id,
                name: val.Name
              })
              return acc
            }, [])}
            label="Ön Kutu Anketi"
            stateKey="PreServeyId"
            dispatch={setFormState}
            stateVal={_formState['PreServeyId']}
          />
          <div className="flex items-center justify-center">
            <Radio.Group
              color="secondary"
              label="Kutu Durumu"
              orientation="horizontal"
              onChange={handleRadioChange}
              defaultValue={_formState['IsActive'] === 1 ? '1' : '0'}
            >
              <Radio value="1">Aktif</Radio>
              <Radio value="0">Pasif</Radio>
            </Radio.Group>
          </div>

          <div
            className="flex justify-between w-full"
            style={{
              padding: binaryData !== null ? '0 1em' : '0',
              height: binaryData !== null ? '150px' : 'auto',
              alignItems: binaryData !== null ? 'center' : 'flex-start'
            }}
          >
            <input type="file" onChange={handleFileChange} />
            {preview && (
              <div className="w-[250px] h-full overflow-hidden rounded-2xl">
                <img
                  src={`data:image/jpeg;base64,${btoa(preview)}`}
                  alt="Uploaded"
                  className="object-fit w-full h-full"
                />
              </div>
            )}
          </div>
        </div>
      </form>
    </section>
  )
}

export default NewBoxLayout
