import { Fragment, useContext, useState } from 'react'
import Stepper from 'react-stepper-horizontal'
import { GeneralDefinitions, ProductDetails } from './add-product'
import { AiFillEdit } from 'react-icons/ai'
import { Button } from '@nextui-org/react'
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md'

const FORM_STEPS = [{ title: 'Genel Tanımlar' }, { title: 'Detaylar' }]

const EDIT_FORM_UI = {
  title: 'Ürünü Düzenle',
  description:
    'Aşağıdaki formu kullanarak ürünün detaylarını dilediğiniz gibi düzenleyebilirsiniz.',
  button: {
    icon: AiFillEdit,
    text: 'Düzenle'
  }
}

const EditProduct = ({ info }) => {
  const [activeStep, setActiveStep] = useState(0)

  return (
    <Fragment>
      <Stepper
        steps={FORM_STEPS}
        activeStep={activeStep}
        activeColor="#7408a6"
        completeColor="#3b005660"
      />
      {activeStep === 0 && (
        <>
          <GeneralDefinitions
            nextStep={() => setActiveStep(1)}
            ui={EDIT_FORM_UI}
            extra={{
              mode: 'edit',
              initialState: info,
              productId: info?.ProductId
            }}
          />

          <div className="max-w-7xl w-full mx-auto flex justify-end pb-4">
            <Button
              flat
              color="secondary"
              iconRight={<MdNavigateNext size={24} />}
              onClick={() => setActiveStep(1)}
            >
              Detaylara Geç
            </Button>
          </div>
        </>
      )}
      {activeStep === 1 && (
        <>
          <ProductDetails productId={info?.ProductId} />
          <div className="max-w-7xl w-full mx-auto flex justify-end pb-4">
            <Button
              flat
              color="secondary"
              icon={<MdNavigateBefore size={24} />}
              onClick={() => setActiveStep(0)}
            >
              Geri Dön
            </Button>
          </div>
        </>
      )}
    </Fragment>
  )
}

export default EditProduct
