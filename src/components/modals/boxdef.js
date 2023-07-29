import { Button, Modal, Text } from '@nextui-org/react'
import { hideSidebar } from './helpers'
import { Fragment, useLayoutEffect, useState } from 'react'
import { BsArrowRightShort } from 'react-icons/bs'
import { Box, Step, StepLabel, Stepper } from '@mui/material'
import NewBoxLayout from '../layout/new-box'

const steps = ['Genel Tanımlar', 'Detaylar']

const BoxDefModal = ({ state }) => {
  const [isVisible, setIsVisible] = state

  const [activeStep, setActiveStep] = useState(0)
  const [skipped, setSkipped] = useState(new Set())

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

  const handleNext = () => {
    if (activeStep + 1 === steps.length) {
      closeHandler()
      return
    }

    let newSkipped = skipped

    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values())
      newSkipped.delete(activeStep)
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1)
    setSkipped(newSkipped)
  }

  return (
    <Modal
      blur
      scroll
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
            {activeStep === 0 ? <NewBoxLayout /> : null}
            {activeStep === 1 ? <>second component goes here</> : null}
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
