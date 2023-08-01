import { Button, Input, Modal, Text } from '@nextui-org/react'
import { hideSidebar } from './helpers'
import { Fragment, createContext, useLayoutEffect, useState } from 'react'
import { BsArrowRightShort } from 'react-icons/bs'
import {
  Box,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  Typography
} from '@mui/material'

import NewBoxLayout from '../layout/new-box'
import { toast } from 'react-toastify'
import axios from 'axios'
import { apiUrl, findAuthToken } from '@/utils'

const steps = ['Genel Tanımlar', 'Detaylar']

function SelectComponent({ data, label, stateKey, dispatch }) {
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
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  )
}
function TabPanel(props) {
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

const BoxDefModal = ({ state }) => {
  const [authToken] = findAuthToken()
  const [isVisible, setIsVisible] = state
  const [activeStep, setActiveStep] = useState(0)
  const [skipped, setSkipped] = useState(new Set())
  const [details, setDetails] = useState(null)
  const [tabIndex, setTabIndex] = useState(0)

  const handleTab = (event, newValue) => {
    setTabIndex(newValue)
  }

  const FORM_STATE = useState({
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
  })

  const REQUIRED_FIELDS = [
    'ProjectId',
    'BoxName',
    'Quantity',
    'LastSurveyDate',
    'SelectionEndDate',
    'SelectionStartDate'
  ]

  useLayoutEffect(() => {
    hideSidebar(isVisible)
  }, [isVisible])

  const closeHandler = () => {
    // Set modal state to false
    setIsVisible(false)
    setActiveStep(0)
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

    try {
      const { data } = await axios.post(apiUrl('InsertBox'), FORM_STATE[0], {
        headers: { Authorization: 'Bearer ' + authToken }
      })

      setDetails(data)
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
        <Text id="modal-title" size={18}>
          Yeni Kutu Tanımla
        </Text>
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
              <>
                <Box sx={{ width: '100%' }}>
                  <Tabs
                    value={tabIndex}
                    onChange={handleTab}
                    textColor="secondary"
                    indicatorColor="secondary"
                    aria-label="secondary tabs example"
                    centered={true}
                  >
                    <Tab value={0} label="Kutu İçeriği" />
                    <Tab value={1} label="Profil Kriterleri" />
                    <Tab value={2} label="Kişisel Özellik Kriterleri" />
                    <Tab value={3} label="İlgi Alanı Kriterleri" />
                    <Tab value={4} label="Ön Eşleşme" />
                    <Tab value={5} label="Son Eşleşme" />
                  </Tabs>
                  <TabPanel value={tabIndex} index={0}>
                    <form>
                      <SelectComponent
                        label="Fiziksel Kutu"
                        stateKey="FBoxId"
                        dispatch={setFormState}
                      />
                      <SelectComponent
                        label="Fiziksel Kutu"
                        stateKey="FBoxId"
                        dispatch={setFormState}
                      />
                      <SelectComponent
                        label="Fiziksel Kutu"
                        stateKey="FBoxId"
                        dispatch={setFormState}
                      />
                      <Input></Input>
                      <Button>Kaydet</Button>
                    </form>
                  </TabPanel>
                </Box>
              </>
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
