import { Modal, Box } from '@mui/material'
import { modalStyle, CloseIcon, hideSidebar } from './helpers'
import { useEffect } from 'react'
import { FiSave } from 'react-icons/fi'
import { VscGitPullRequestCreate } from 'react-icons/vsc'
import { apiUrl, findAuthToken } from '@/utils'
import { Input, Button } from '@nextui-org/react'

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

/* const setInitialValues = ($props, stateKey, res, resKey) =>
  $props.params.inputValues[stateKey][1](res[resKey]) */

export const EditModal = ({ ...props }) => {
  const result =
    props.type === 'ilgi_alanlari' &&
    typeof props.params.interests !== 'undefined'
      ? props.params.interests.filter(
          (i) => i.Name === props.params.selectedInterest.ItemName
        )[0] ?? null
      : null

  useEffect(() => {
    if (props.type === 'ilgi_alanlari' && result) {
      props.params.inputValues.name[1](result.Name)
      props.params.inputValues.header[1](result.HeaderName)
      props.params.inputValues.totalScore[1](result.TotalScore)
    }
  }, [])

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
              _item: props.params?.selectedInterest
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
          <input type="file" />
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
      const res = await fetch(apiUrl(`/Interest/${id}`), config)
      window.location.reload()
    }
  }

  return (
    <Provider {...props}>
      <div className="grid grid-cols-2 h-10 gap-4 mb-4">
        <button
          onClick={dismiss}
          className="border-0 rounded-lg cursor-pointer bg-gray-600"
        >
          Vazgeç
        </button>
        <button
          onClick={$delete}
          className="bg-red-700 border-0 rounded-lg cursor-pointer"
        >
          Onayla
        </button>
      </div>
    </Provider>
  )
}

export const AddModal = ({ ...props }) => (
  <Provider {...props}>
    {props.type === 'ilgi_alanlari' && (
      <form className="flex flex-col gap-4">
        <Input
          labelLeft="İlgi&nbsp;Alanı&nbsp;Adı"
          placeholder="Örnek İlgi Alanı"
        />
        <Input
          labelLeft="İ.A.&nbsp;Başlık&nbsp;Adı"
          placeholder="Örnek Başlık"
        />
        <Input labelLeft="Toplam&nbsp;Puan" placeholder="100" />
        <input type="file" />
        <Button
          icon={<VscGitPullRequestCreate size={22} />}
          flat
          color="secondary"
          auto
        >
          İlgi Alanı Oluştur
        </Button>
      </form>
    )}
  </Provider>
)
