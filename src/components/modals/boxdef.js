import { Button, Input, Modal, Text } from '@nextui-org/react'
import {
  Fragment,
  createContext,
  useEffect,
  useLayoutEffect,
  useState
} from 'react'
import { BsArrowRightShort } from 'react-icons/bs'
import {
  Box,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  Typography,
  Autocomplete,
  TextField
} from '@mui/material'

import NewBoxLayout from '../layout/new-box'
import { toast } from 'react-toastify'
import axios from 'axios'
import { apiUrl, findAuthToken } from '@/utils'
import NewBoxDetails from './new-box-details'
import { useImageStore } from '@/store'

const steps = ['Genel Tanımlar', 'Detaylar']

const UI = {
  add: 'Yeni Kutu Tanımla',
  edit: 'Kutuyu Düzenle'
}

export function TabPanel(props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  )
}

const BoxDefModal = ({ state, type, setData }) => {
  const [authToken] = findAuthToken()
  const [isVisible, setIsVisible] = state
  const [activeStep, setActiveStep] = useState(0)
  const [skipped, setSkipped] = useState(new Set())
  const [details, setDetails] = useState(null)

  const headerText = UI[type.t]

  const INITIAL_FORM_STATE = {
    BoxName: '',
    BoxId: null,
    BoxPhoto: null,
    FBoxId: null,
    IsActive: 1,
    LastSurveyDate: null,
    PreServeyId: null,
    ProjectId: -1,
    Quantity: -1,
    SelectionEndDate: null,
    SelectionStartDate: null
  }

  const initialFormState = () => {
    if (type.t === 'edit') {
      return type.data
    }
    return INITIAL_FORM_STATE
  }

  const FORM_STATE = useState(initialFormState())

  useEffect(() => {
    if (type.t === 'edit' && type.data !== null) {
      FORM_STATE[1](initialFormState())
    } else {
      FORM_STATE[1](INITIAL_FORM_STATE)
    }
  }, [type])

  const { isDataAvailable, setPreviewMode, reset, postImage } = useImageStore()

  useEffect(() => {
    if (state[0] && type?.t === 'edit' && typeof type?.data !== 'undefined') {
      if (type.data?.BoxPhoto && type.data.BoxPhoto.length > 0) {
        const photo =
          'http://api.dene-sene.xyz/FileManager/DNSN/BoxPhotos/' +
          type.data.BoxPhoto
        setPreviewMode(photo)
      }
    }
  }, [state, type])

  const REQUIRED_FIELDS = [
    'ProjectId',
    'BoxName',
    'Quantity',
    'LastSurveyDate',
    'SelectionEndDate',
    'SelectionStartDate'
  ]

  const closeHandler = () => {
    // Set modal state to false
    setIsVisible(false)
    setActiveStep(0)
    reset()

    axios
      .get(apiUrl('GetBoxes'))
      .then((response) => response.data)
      .then((boxes) => setData(boxes))
  }

  const isStepOptional = (step) => {
    return step === 1
  }

  const isStepSkipped = (step) => {
    return skipped.has(step)
  }

  const checkForGeneralDefs = async () => {
    let passedVals = []

    for (const [k, v] of Object.entries(FORM_STATE[0])) {
      if (
        REQUIRED_FIELDS.includes(k) &&
        (v === null || v === -1 || v?.length === 0)
      ) {
        passedVals.push(k)
      }
    }

    if (passedVals.length > 0) {
      toast.error(`${passedVals.length} adet zorunlu alanı eksik bıraktınız!`)
      return false
    }

    let fetchUrl = ''
    if (type.t === 'edit') {
      fetchUrl = 'UpdateBox/' + type.data?.BoxId
    } else {
      fetchUrl = 'InsertBox'
    }

    try {
      const { data } = await axios.post(apiUrl(fetchUrl), FORM_STATE[0], {
        headers: { Authorization: 'Bearer ' + authToken }
      })

      let isEdit = type.t === 'edit'

      const useId = isEdit ? FORM_STATE[0]?.BoxId : data?.BoxId

      if (isDataAvailable && typeof useId === 'undefined') {
        toast.error(
          'Kutu resmi yüklenirken bir hata oluştu, lütfen tekrar yüklemeyi deneyiniz.'
        )
      } else {
        if (
          isDataAvailable &&
          !(await postImage(
            `/UploadBoxPhoto?id=${useId}`,
            'http://api.dene-sene.xyz/api'
          ))
        ) {
          toast.error('Seçtiğiniz resim ilgili markaya eklenemedi.')
        }
      }

      setDetails(isEdit ? type.data : data)

      return true
    } catch (e) {
      console.error(e)
      toast.error('Yeni kutu eklenemedi!')
      return false
    }
  }

  const handleNext = async () => {
    if (activeStep + 1 === steps.length) {
      closeHandler()
      return
    }

    const isAccepted = await checkForGeneralDefs()

    if (isAccepted) {
      let newSkipped = skipped

      if (isStepSkipped(activeStep)) {
        newSkipped = new Set(newSkipped.values())
        newSkipped.delete(activeStep)
      }

      setActiveStep((prevActiveStep) => prevActiveStep + 1)
      setSkipped(newSkipped)
    }
  }
  return (
    <Modal
      blur
      closeButton
      preventClose
      open={isVisible}
      onClose={closeHandler}
      width="80vw"
    >
      <Modal.Header>
        <Text size={18}>{headerText}</Text>
      </Modal.Header>

      <Modal.Body>
        <Stepper activeStep={activeStep}>
          {steps.map((label, index) => {
            const stepProps = {}
            const labelProps = {}

            if (isStepOptional(index)) {
              labelProps.optional = <Text small>(Opsiyonel)</Text>
            }
            if (isStepSkipped(index)) {
              stepProps.completed = false
            }
            return (
              <Step key={label} {...stepProps}>
                <StepLabel {...labelProps}>{label}</StepLabel>
              </Step>
            )
          })}
        </Stepper>
        {activeStep === steps.length ? (
          <Fragment>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <p>centered text</p>
            </Box>
          </Fragment>
        ) : (
          <Fragment>
            {activeStep === 0 ? (
              <NewBoxLayout formState={FORM_STATE} details={details} />
            ) : null}
            {activeStep === 1 ? (
              <NewBoxDetails
                formState={FORM_STATE[0]}
                id={details?.BoxId}
                type={type}
              />
            ) : null}
          </Fragment>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button auto flat size="lg" color="error" onPress={closeHandler}>
          Vazgeç
        </Button>
        <Button
          auto
          shadow
          iconRight={
            activeStep !== steps.length - 1 ? (
              <BsArrowRightShort size={24} />
            ) : null
          }
          size="lg"
          css={{ width: '200px' }}
          onPress={handleNext}
          color="secondary"
        >
          {activeStep === steps.length - 1 ? 'Bitir' : 'İlerle'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default BoxDefModal
