import { apiUrl, findAuthToken } from '@/utils'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { Checkbox, Input, Loading, Text } from '@nextui-org/react'
import axios from 'axios'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

const NewBoxLayout = () => {
  const [authToken] = findAuthToken()

  const [projects, setProjects] = useState([])
  const [physicalBoxes, setPhysicalBoxes] = useState([])
  const [brandPreSurveys, setBrandPreSurveys] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedPBox, setSelectedPBox] = useState('')
  const [boxStatus, setBoxStatus] = useState('')
  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState(null)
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
  const [formState, setFormState] = useState({
    projects: null
  })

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
          <Input
            clearable
            color="secondary"
            bordered
            labelPlaceholder="Kutu Adı"
            helperText="Gerekli"
          />
          <FormControl fullWidth size="small">
            <InputLabel id="sub-que-que-pos-label" color="secondary">
              Proje
            </InputLabel>
            <Select
              labelId="sub-que-que-pos-label"
              id="sub-que-que-pos"
              label="Proje"
              color="secondary"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              {projects.map((project) => (
                <>
                  <MenuItem value={project.ProjectId}>
                    <em>{project.ProjectName}</em>
                  </MenuItem>
                </>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth size="small">
            <InputLabel id="sub-que-que-pos-label" color="secondary">
              Fiziksel Kutu
            </InputLabel>
            <Select
              labelId="sub-que-que-pos-label"
              id="sub-que-que-pos"
              label="Fiziksel Kutu"
              color="secondary"
              value={selectedPBox}
              onChange={(e) => setSelectedPBox(e.target.value)}
            >
              {physicalBoxes.map((pBox) => (
                <>
                  <MenuItem value={pBox.FBoxId}>
                    <em>{pBox.BoxName}</em>
                  </MenuItem>
                </>
              ))}
            </Select>
          </FormControl>
        </div>
        <div className="grid grid-cols-3 mt-5 gap-10">
          <Input
            color="secondary"
            clearable
            bordered
            label="Seçim Başlangıç Tarihi"
            type="date"
            helperText="Gerekli"
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Seçim Bitiş Tarihi"
            type="date"
            helperText="Gerekli"
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Son Anket Tarihi"
            type="date"
            helperText="Gerekli"
          />
        </div>
        <div className="grid grid-cols-5 mt-5 gap-10">
          <Input
            color="secondary"
            clearable
            bordered
            label="Adet"
            helperText="Gerekli"
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Ağırlık (gr)"
            helperText="Otomatik"
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Yükseklik (cm)"
            helperText="Otomatik"
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Genişlik (cm)"
            helperText="Otomatik"
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
          <Input
            color="secondary"
            clearable
            bordered
            label="Uzunluk (cm)"
            helperText="Otomatik"
            disabled
            placeholder="Fiziksel Kutu seçiniz."
          />
        </div>
        <div className="grid grid-cols-3 mt-8 gap-10 items-center justify-center">
          <FormControl fullWidth size="small">
            <InputLabel id="sub-que-que-pos-label" color="secondary">
              Fiziksel Kutu
            </InputLabel>
            <Select
              labelId="sub-que-que-pos-label"
              id="sub-que-que-pos"
              label="Fiziksel Kutu"
              color="secondary"
              value={selectedPBox}
              onChange={(e) => setSelectedPBox(e.target.value)}
            >
              {brandPreSurveys.map((psurvey) => (
                <>
                  <MenuItem value={psurvey.Id}>
                    <em>{psurvey.BrandName + psurvey.Name}</em>
                  </MenuItem>
                </>
              ))}
            </Select>
          </FormControl>
          <div className="flex items-center justify-center">
            <Checkbox.Group
              label="Kutu Durumu"
              orientation="horizontal"
              color="secondary"
              defaultValue={boxStatus}
            >
              <Checkbox value="1" onChange={() => setBoxStatus('1')}>
                Aktif
              </Checkbox>
              <Checkbox value="0" onChange={() => setBoxStatus('0')}>
                Pasif
              </Checkbox>
            </Checkbox.Group>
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
              <div className="w-[200px] h-full overflow-hidden rounded-2xl">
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
