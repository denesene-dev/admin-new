import { Modal, Box } from '@mui/material'
import { modalStyle, CloseIcon, hideSidebar } from './helpers'
import { useEffect, useState } from 'react'
import { FiSave } from 'react-icons/fi'
import { VscGitPullRequestCreate } from 'react-icons/vsc'
import { apiUrl, findAuthToken } from '@/utils'
import { Input, Button } from '@nextui-org/react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Provider = ({ type, state, setState, title, children }) => {
  if (!type) throw new Error('Modal type is not defined')

  useEffect(() => hideSidebar(state), [state])

  return (
    <Modal
      open={state}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={modalStyle}>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl" style={{ marginBottom: 0 }}>
            {title}
          </h1>
          <span className="cursor-pointer" onClick={() => setState(false)}>
            <CloseIcon
              className="hover:text-red-600 transition-all"
              size={30}
            />
          </span>
        </div>
        {children}
      </Box>
    </Modal>
  )
}

const $setInputParam = (event, which, props) => {
  const [, get] = props.params.inputValues[which]
  return get(event.target.value)
}

const $getInputValue = (which, props) => {
  return props.params.inputValues[which][0]
}

export const EditModal = ({ ...props }) => {
  const result =
    props.type === 'ilgi_alanlari' &&
    typeof props.params.interests !== 'undefined'
      ? props.params.interests.filter(
          (i) => i.Name === props.params.selectedInterest.ItemName
        )[0] ?? null
      : null

  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (props.type === 'ilgi_alanlari' && result) {
      props.params.inputValues.name[1](result.Name)
      props.params.inputValues.header[1](result.HeaderName)
      props.params.inputValues.totalScore[1](result.TotalScore)
    }
  }, [])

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

  return (
    <Provider {...props}>
      {props.type === 'ilgi_alanlari' && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const values = {}
            for (const [key, val] of Object.entries(props.params.inputValues)) {
              values[key] = val[0]
            }
            return props.handleSubmit({
              ...values,
              _item: props.params?.selectedInterest,
              binaryImage: binaryData
            })
          }}
          className="flex flex-col gap-4"
        >
          <Input
            labelLeft="İlgi&nbsp;Alanı&nbsp;Adı"
            placeholder="Örnek İlgi Alanı"
            value={$getInputValue('name', props)}
            onChange={(e) => {
              $setInputParam(e, 'name', props)
            }}
          />
          <Input
            labelLeft="İ.A.&nbsp;Başlık&nbsp;Adı"
            placeholder="Örnek Başlık"
            value={$getInputValue('header', props)}
            onChange={(e) => {
              $setInputParam(e, 'header', props)
            }}
          />
          <Input
            labelLeft="Toplam&nbsp;Puan"
            placeholder="100"
            value={$getInputValue('totalScore', props)}
            onChange={(e) => {
              $setInputParam(e, 'totalScore', props)
            }}
          />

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

          <Button
            icon={<FiSave size={24} />}
            flat
            color="secondary"
            auto
            type="submit"
          >
            KAYDET
          </Button>
        </form>
      )}
    </Provider>
  )
}

export const DeleteModal = ({ ...props }) => {
  const [token] = findAuthToken()

  const dismiss = () => {
    props.setState(false)
  }

  const $delete = async () => {
    if (props.type === 'ilgi_alanlari') {
      let id = props.params.selectedInterestId
      let config = {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      }
      await fetch(apiUrl(`/Interest/${id}`), config)
      window.location.reload()
    }
  }

  return (
    <Provider {...props}>
      <div className="grid grid-cols-2 h-10 gap-4 mb-4">
        <button
          onClick={dismiss}
          className="border-0 rounded-lg cursor-pointer bg-gray-600 text-white"
        >
          Vazgeç
        </button>
        <button
          onClick={$delete}
          className="bg-red-700 border-0 rounded-lg cursor-pointer text-white"
        >
          Onayla
        </button>
      </div>
    </Provider>
  )
}

export const AddModal = ({ ...props }) => {
  const [token] = findAuthToken()
  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState()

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
  const [name, setName] = useState('')
  const [headerName, setHeaderName] = useState('')
  const [score, setScore] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (props?.type === 'ilgi_alanlari') {
      const { data } = await axios.post(
        process.env.NEXT_PUBLIC_API_URL + '/Interest',
        {
          HeaderName: headerName,
          Id: null,
          InterestTypeId: 2,
          IsPersonalInfo: 0,
          Name: name,
          TotalScore: score
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      await axios.post(
        process.env.NEXT_PUBLIC_API_URL + '/PostInterestImage/' + data.Id,
        binaryData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      toast.success('Yeni ilgi alanı başarıyla eklendi!')
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    }
  }

  return (
    <Provider {...props}>
      {props.type === 'ilgi_alanlari' && (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            labelLeft="İlgi&nbsp;Alanı&nbsp;Adı"
            placeholder="Örnek İlgi Alanı"
            onChange={(e) => setName(e.target.value)}
            value={name}
          />
          <Input
            labelLeft="İ.A.&nbsp;Başlık&nbsp;Adı"
            placeholder="Örnek Başlık"
            onChange={(e) => setHeaderName(e.target.value)}
            value={headerName}
          />
          <Input
            labelLeft="Toplam&nbsp;Puan"
            placeholder="100"
            onChange={(e) => setScore(e.target.value)}
            value={score}
          />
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
          <Button
            icon={<VscGitPullRequestCreate size={22} />}
            flat
            type="submit"
            color="secondary"
            auto
            disabled={!binaryData || !name || !headerName || !score}
          >
            İlgi Alanı Oluştur
          </Button>
        </form>
      )}
    </Provider>
  )
}
