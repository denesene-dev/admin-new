import { apiUrl, findAuthToken } from '@/utils'
import { Autocomplete, Button, TextField } from '@mui/material'
import axios from 'axios'
import { Fragment, createContext, useContext, useEffect, useState } from 'react'
import { MdFormatListBulletedAdd } from 'react-icons/md'
import Stepper from 'react-stepper-horizontal'
import { toast } from 'react-toastify'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import { TabPanel } from '../modals/boxdef'
import Criterias from './criterias'
import { Table } from '@nextui-org/react'
import ImagePicker from '../custom/ImagePicker'
import { useImageStore } from '@/store'

const FORM_STEPS = [{ title: 'Genel Tanımlar' }, { title: 'Detaylar' }]

const NEW_FORM_UI = {
  title: 'Yeni Ürün Tanımı',
  description:
    'Aşağıdaki formu kullanarak yeni ürün oluşturabilir ve detayları ayarlayabilirsiniz. Dilediğiniz zaman tablodan ürün bilgisini düzenleyebilirsiniz.',
  button: {
    icon: MdFormatListBulletedAdd,
    text: 'Ekle'
  }
}

const FormContext = createContext(null)

const $TextField = (props) => {
  const [state, setState] = useContext(FormContext)

  const handleChange = (evt) => {
    const val = evt.target.value

    setState((prevState) => ({
      ...prevState,
      [props._key]: val.length === 0 ? null : val
    }))
  }

  return (
    <TextField
      label={props.label}
      type={props?.type ?? 'text'}
      variant="filled"
      color="secondary"
      value={state[props._key]}
      onChange={handleChange}
      fullWidth={true}
    />
  )
}

const $AutoComplete = ({
  options,
  label,
  _key,
  _if,
  dynamicOpts,
  ...props
}) => {
  const [state, setState] = useContext(FormContext)
  const [data, setData] = useState([])
  const [token] = findAuthToken()

  const parseCondition = _if?.split('.')
  const checkCond = typeof parseCondition !== 'undefined'

  useEffect(
    () => {
      const controller = new AbortController()

      if (checkCond) {
        const [cond, fetchUrl] = parseCondition

        if (state[cond] !== null) {
          let url = fetchUrl

          if (/\{.*\}/.test(fetchUrl)) {
            const findReplacement = fetchUrl.match(/\{(.+?)\}/)

            if (
              findReplacement !== null &&
              state[findReplacement[1]] !== undefined
            ) {
              url = fetchUrl.replace(/\{.*\}/, state[findReplacement[1]])
            }
          }

          axios
            .get(apiUrl(url), {
              headers: { Authorization: 'Bearer ' + token },
              signal: controller.signal
            })
            .then((response) => setData(response.data))
            .catch((err) =>
              toast.error('İstek sırasında bir sorun oluştu: ' + err.message)
            )
        }
      }

      return () => {
        controller.abort()
      }
    },
    checkCond ? state[parseCondition[0]] : []
  )

  const getDynamicOptions = () => {
    return (
      data?.reduce((acc, val) => {
        const opt = {
          label: val[dynamicOpts.label],
          value: val[dynamicOpts.value]
        }
        acc.push(opt)

        return acc
      }, []) ?? []
    )
  }

  const handleChange = (evt) => {
    const value = evt.target.textContent
    const findId = [checkCond ? getDynamicOptions() : options][0].find(
      (o) => o.label === value
    )?.value

    setState((prevState) => ({ ...prevState, [_key]: findId ?? null }))
  }

  const findDefValue = () => {
    const findStateVal = state[_key]

    if (findStateVal !== null) {
      return options.find((o) => o.value === findStateVal)?.label
    }

    return ''
  }

  return (
    <Autocomplete
      options={
        typeof dynamicOpts === 'undefined' ? options : getDynamicOptions()
      }
      renderInput={(params) => (
        <TextField
          {...params}
          variant="filled"
          label={label}
          color="secondary"
        />
      )}
      disablePortal
      {...props}
      onChange={handleChange}
      defaultValue={findDefValue()}
      disabled={
        (checkCond && (state[parseCondition[0]] === null || !data.length)) ||
        props.disabled
      }
    />
  )
}

const StockStatus = ({ productId }) => {
  // Use `productId`

  return (
    <Table
      bordered
      shadow={false}
      color="secondary"
      css={{
        height: 'auto',
        minWidth: '100%'
      }}
      selectionMode="multiple"
    >
      <Table.Header>
        <Table.Column>Tarih</Table.Column>
        <Table.Column>Nereden</Table.Column>
        <Table.Column>Nereye</Table.Column>
        <Table.Column>Miktar</Table.Column>
      </Table.Header>
      <Table.Body>Veri Yok</Table.Body>
      <Table.Pagination
        shadow
        noMargin
        align="center"
        color="secondary"
        rowsPerPage={10}
      />
    </Table>
  )
}

const CtxProvider = ({
  children,
  setLoading,
  nextStep,
  setProductId,
  ui,
  extra
}) => {
  const isExtra = typeof extra !== 'undefined'

  const initialFormState = {
    ProductName: '', // Ürün adı
    ProductSalesName: '', // Ürün satış adı
    SectorId: null, // Sektör id
    BrandId: null, // Marka ID
    ContactId: null, // İlgili kişi id,
    ProductGroupId: null, // Ürün grup id
    ProductSubGroupId: null, // Ürün alt grubu
    ProductTypeId: null, // Ürünün çeşidi,
    ContentTypeId: null, // Ürün içeriği
    PackageTypeId: null, // Ambalaj çeşidi
    Color: '',
    Weight: null,
    Width: null,
    Height: null,
    Length: null,
    DesiRangeId: null,
    PreServeyId: null,
    ProductPhoto: null,
    ProductId: null
  }

  const formState = useState(isExtra ? extra.initialState : initialFormState)
  const { isDataAvailable, setPreviewMode, reset, postImage } = useImageStore()

  const [token] = findAuthToken()

  const resetState = () => {
    formState[1](initialFormState)
  }

  const handleSubmit = async (evt) => {
    evt.preventDefault()

    const REQUIRED_FIELDS = [
      'ProductName',
      'ProductSalesName',
      'SectorId',
      'BrandId',
      'ProductGroupId',
      'Color',
      'Weight',
      'Width',
      'Height',
      'Length'
    ]

    if (REQUIRED_FIELDS.some((field) => formState[0][field] === null)) {
      return toast.error('Lütfen zorunlu alanları eksiksiz doldurunuz!')
    }

    if (!isDataAvailable) {
      return toast.error('Lütfen bir ürün resmi yükleyin.')
    }

    setLoading(true)

    try {
      const { data } = await axios[isExtra ? 'put' : 'post'](
        apiUrl(!isExtra ? 'Product' : `Product/${extra.productId}`),
        formState[0],
        {
          headers: {
            Authorization: 'Bearer ' + token
          }
        }
      )

      if (!(await postImage(`/UploadProductPhoto?id=${data.ProductId}`))) {
        toast.error('Seçtiğiniz resim ilgili markaya eklenemedi.')
      }

      if (!isExtra) {
        toast.success('Yeni ürün başarıyla eklendi')
        setProductId(data?.ProductId)
        resetState()
      }
    } catch (e) {
      let errPrefix = isExtra
        ? 'Ürün düzenlendiği sırada'
        : 'Yeni ürün eklendiği sırada'
      toast.error(`${errPrefix} bir sorunla karşılaştık: ${e.message}`)
      console.error(e)
    } finally {
      setLoading(false)
      nextStep()
    }
  }

  return (
    <FormContext.Provider value={formState}>
      <form
        className="relative w-full px-2 pb-4 max-w-7xl mx-auto"
        onSubmit={handleSubmit}
      >
        {children}
        <Button
          size="large"
          variant="contained"
          fullWidth
          color="secondary"
          type="submit"
          startIcon={<ui.button.icon size={24} />}
        >
          {ui.button.text}
        </Button>
        <p className="text-zinc-600 dark:text-zinc-400 pb-1 mt-4">
          (*) Zorunlu alanlar yıldız işareti ile belirtilmiştir.
        </p>
      </form>
    </FormContext.Provider>
  )
}

export const GeneralDefinitions = ({ nextStep, setProductId, ui, extra }) => {
  const [authToken] = findAuthToken()

  const [sectors, setSectors] = useState([])
  const [brands, setBrands] = useState([])
  const [productGroups, setProductGroups] = useState([])
  const [productSubGroups, setProductSubGroups] = useState([])
  const [productTypes, setProductTypes] = useState([])
  const [packageTypes, setPackageTypes] = useState([])
  const [desiRanges, setDesiRanges] = useState([])

  const [isLoading, setIsLoading] = useState(true)

  const contextProps = () => {
    const baseProps = {
      ui,
      isLoading,
      nextStep,
      setLoading: setIsLoading
    }

    let isExtra = typeof extra !== 'undefined'

    return {
      ...baseProps,
      [isExtra ? 'extra' : 'setProductId']: isExtra ? extra : setProductId
    }
  }

  const getAndSet = async (where, setterFnc) => {
    try {
      const { data } = await axios.get(apiUrl(where), {
        headers: { Authorization: 'Bearer ' + authToken }
      })

      setterFnc(data)
    } catch (e) {
      toast.error(`Veriler getirilirken bir sorunla karşılaştık: ${e.message}`)
      console.error(e)
    }
  }

  useEffect(() => {
    Promise.all([
      getAndSet('Sector', setSectors),
      getAndSet('Brand', setBrands),
      getAndSet('GetProductGroups', setProductGroups),
      getAndSet('GetProductSubGroups', setProductSubGroups),
      getAndSet('GetProductTypes', setProductTypes),
      getAndSet('GetPackageTypes', setPackageTypes),
      getAndSet('GetDesiRanges', setDesiRanges)
    ]).finally(() => setIsLoading(false))
  }, [])

  const SECTORS = sectors?.reduce((acc, sector) => {
    const option = {
      label: sector?.Name,
      value: sector?.Id
    }

    acc.push(option)
    return acc
  }, [])

  const BRANDS = brands?.reduce((acc, brand) => {
    const option = {
      label: brand?.Name,
      value: brand?.Id
    }

    acc.push(option)
    return acc
  }, [])

  const PRODUCT_GROUPS = productGroups?.reduce((acc, group) => {
    const option = {
      label: group?.Name,
      value: group?.ProductGroupId
    }

    acc.push(option)
    return acc
  }, [])

  const PRODUCT_SUB_GROUPS = productSubGroups?.reduce((acc, group) => {
    const option = {
      label: group?.Name,
      value: group?.Id
    }

    acc.push(option)
    return acc
  }, [])

  const PRODUCT_TYPES = productTypes?.reduce((acc, type) => {
    const option = {
      label: type?.PtoductTypeName,
      value: type?.ProductTypeId
    }

    acc.push(option)
    return acc
  }, [])

  const PACKAGE_TYPES = packageTypes?.reduce((acc, type) => {
    const option = {
      label: type?.PackageTypeName,
      value: type?.PackageTypeId
    }

    acc.push(option)
    return acc
  }, [])

  const DESI_RANGES = desiRanges?.reduce((acc, range) => {
    const option = {
      label: range?.DesiRangeName,
      value: range?.DesiRangeId
    }

    acc.push(option)
    return acc
  }, [])

  return (
    <CtxProvider {...contextProps()}>
      <div className="flex flex-col gap-2 text-center mb-4 py-2 max-w-xl mx-auto">
        <h2 className="font-semibold text-slate-950 dark:text-purple-200">
          {ui.title}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">{ui.description}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <$TextField label="Ürün Adı*" _key="ProductName" />
        <$TextField label="Ürün Satış Adı*" _key="ProductSalesName" />
      </div>
      <div className="grid md:grid-cols-3 gap-6 mt-4">
        <$AutoComplete options={SECTORS} label="Sektör*" _key="SectorId" />
        <$AutoComplete options={BRANDS} label="Marka*" _key="BrandId" />
        <$AutoComplete
          options={[]}
          label="İlgili Kişi"
          _if="BrandId.GetContactsByBrand?brandId={BrandId}"
          dynamicOpts={{ label: 'ContactName', value: 'ContactId' }}
          _key="ContactId"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-6 my-4">
        <$AutoComplete
          options={PRODUCT_GROUPS}
          label="Ürün Grubu*"
          _key="ProductGroupId"
        />
        <$AutoComplete
          options={PRODUCT_SUB_GROUPS}
          label="Ürün Alt Grubu"
          _key="ProductSubGroupId"
        />
      </div>
      <div className="grid md:grid-cols-3 gap-6 my-4">
        <$AutoComplete
          options={PRODUCT_TYPES}
          label="Ürün Çeşidi"
          _key="ProductTypeId"
        />
        {/* NOT: Ürün içeriği fetch atıldığında boş bir array dönüyor, state'e set ederken fetchden dönecek verinin ne olduğu bilinmediğinden şimdilik disabled edildi */}
        <$AutoComplete options={[]} label="Ürün İçeriği" disabled />
        {/* ::NOT:: */}
        <$AutoComplete
          options={PACKAGE_TYPES}
          label="Ambalaj Çeşidi"
          _key="PackageTypeId"
        />
      </div>
      <$TextField label="Renk*" _key="Color" />
      <div className="grid md:grid-cols-4 gap-6 my-4">
        <$TextField label="Ağırlık(g)*" type="number" _key="Weight" />
        <$TextField label="Yükseklik(cm)*" type="number" _key="Height" />
        <$TextField label="Genişlik(cm)*" type="number" _key="Width" />
        <$TextField label="Uzunluk(cm)*" type="number" _key="Length" />
      </div>
      <$AutoComplete
        options={DESI_RANGES}
        label="Desi Ağırlığı"
        className="mb-4"
        _key="DesiRangeId"
      />
      {!extra && <ImagePicker />}
    </CtxProvider>
  )
}

export const ProductDetails = ({ productId }) => {
  const [value, setValue] = useState(0)

  const handleTabChange = (event, newValue) => {
    setValue(newValue)
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={value}
          textColor="secondary"
          indicatorColor="secondary"
          onChange={handleTabChange}
          centered
        >
          <Tab label="Profil Kriterleri" />
          <Tab label="Stok Durumu" />
        </Tabs>
      </Box>
      <TabPanel value={value} index={0}>
        <Criterias type="1" $id={productId} />
      </TabPanel>
      <TabPanel value={value} index={1}>
        <StockStatus productId={productId} />
      </TabPanel>
    </Box>
  )
}

const AddProduct = () => {
  const [activeStep, setActiveStep] = useState(0)
  const [productId, setProductId] = useState(null)

  return (
    <Fragment>
      <Stepper
        steps={FORM_STEPS}
        activeStep={activeStep}
        activeColor="#7408a6"
        completeColor="#3b005660"
      />
      {activeStep === 0 && (
        <GeneralDefinitions
          nextStep={() => setActiveStep(1)}
          setProductId={setProductId}
          ui={NEW_FORM_UI}
        />
      )}
      {activeStep === 1 && <ProductDetails productId={productId} />}
    </Fragment>
  )
}

export default AddProduct
