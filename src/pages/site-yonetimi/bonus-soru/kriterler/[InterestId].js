import { useRouter } from 'next/router'
import Container from '@/components/layout/content'

import {
  Button,
  Radio,
  Text,
  Checkbox as NextCheckbox,
  Table,
  Badge,
  Tooltip
} from '@nextui-org/react'

/* React Icons */
import { BsArrowLeftShort } from 'react-icons/bs'
import {
  MdChildCare,
  MdOutlineAddLocationAlt,
  MdOutlineDelete,
  MdOutlineSchool
} from 'react-icons/md'
import { HiOutlineDocumentAdd } from 'react-icons/hi'
import { FiSave } from 'react-icons/fi'
import { TbLocationBroken } from 'react-icons/tb'

import { styled } from '@mui/material/styles'
import s from '@/styles/table.module.css'

import {
  Tab,
  Tabs,
  Box,
  Typography,
  Slider,
  FormControl,
  FormControlLabel,
  FormGroup,
  Checkbox,
  FormLabel,
  FormHelperText
} from '@mui/material'

import { Fragment, forwardRef, useState, useEffect } from 'react'
import Head from 'next/head'
import { Grid } from '@mui/joy'
import Select from 'react-select'
import AsyncSelect from 'react-select/async'
import axios from 'axios'
import { apiUrl, findAuthToken } from '@/utils'
import { toast } from 'react-toastify'
import { nanoid } from 'nanoid'

const options = {
  sex: [
    { value: 'K', label: 'Kadın' },
    { value: 'E', label: 'Erkek' },
    { value: 'NA', label: 'Önemsiz' }
  ],
  martialStatus: [
    { value: 'B', label: 'Bekar' },
    { value: 'E', label: 'Evli' },
    { value: 'NA', label: 'Önemsiz' }
  ],
  ageType: [
    { value: 1, label: 'Ay' },
    { value: 2, label: 'Yıl' }
  ]
}

const tabs = [
  'Genel Kriterler',
  'Bölge-İl Kriterleri',
  'Eğitim Seviyesi Kriteri',
  'Çocuk Kriteri'
]

const selectBoxTheme = (theme) => ({
  ...theme,
  borderRadius: 10,
  colors: {
    ...theme.colors,
    primary25: '#7408a642',
    primary: '#7828c8'
  }
})

const asyncSelectTheme = {
  option: (provided) => ({
    ...provided,
    backgroundColor: '#fff',
    color: '#000'
  }),
  menu: (provided) => ({
    ...provided,
    zIndex: 9999
  })
}

const StyledTabs = styled((props) => (
  <Tabs
    {...props}
    TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }}
  />
))({
  '& .MuiTabs-indicator': {
    display: 'flex',
    justifyContent: 'center',
    backgroundColor: 'transparent'
  },
  '& .MuiTabs-indicatorSpan': {
    maxWidth: 80,
    width: '100%',
    backgroundColor: '#FFFFFF'
  }
})

const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
  ({ theme }) => ({
    textTransform: 'none',
    fontWeight: theme.typography.fontWeightRegular,
    fontSize: theme.typography.pxToRem(15),
    marginRight: theme.spacing(1),
    color: 'rgba(255, 255, 255, 0.7)',
    '&.Mui-selected': {
      color: '#fff'
    },
    '&.Mui-focusVisible': {
      backgroundColor: 'rgba(100, 95, 228, 0.32)'
    }
  })
)

function TabPanel(props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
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

const SelectBox = ({
  options,
  labelTxt,
  changeStateValue,
  stateVal,
  ...props
}) => {
  const selectRef = forwardRef(null)

  const handleClick = () => {
    if (selectRef && selectRef.current) selectRef.current.focus()
  }

  return (
    <div>
      <label
        className={`text-slate-700 text-sm px-1 mb-3 block font-bold cursor-pointer ${
          labelTxt.endsWith('__C__') ? 'text-center' : 'text-left'
        }`}
        onClick={handleClick}
      >
        {labelTxt.endsWith('__C__')
          ? labelTxt.substring(0, labelTxt.length - 5)
          : labelTxt}
      </label>
      <Select
        {...props}
        placeholder="Seçiniz.."
        ref={selectRef}
        options={options}
        value={stateVal}
        styles={asyncSelectTheme}
        onChange={(event) => {
          changeStateValue(event)
        }}
        theme={selectBoxTheme}
      />
    </div>
  )
}

const IOSSlider = styled(Slider)(({ theme }) => ({
  color: theme.palette.mode === 'dark' ? '#3880ff' : '#7828c8',
  height: 2,
  padding: '15px 0',
  '& .MuiSlider-thumb': {
    height: 28,
    width: 28,
    backgroundColor: '#fff',
    boxShadow:
      '0 3px 1px rgba(0,0,0,0.1),0 4px 8px rgba(0,0,0,0.13),0 0 0 1px rgba(0,0,0,0.02)',
    '&:focus, &:hover, &.Mui-active': {
      boxShadow:
        '0 3px 1px rgba(0,0,0,0.1),0 4px 8px rgba(0,0,0,0.3),0 0 0 1px rgba(0,0,0,0.02)',
      // Reset on touch devices, it doesn't add specificity
      '@media (hover: none)': {
        boxShadow:
          '0 3px 1px rgba(0,0,0,0.1),0 4px 8px rgba(0,0,0,0.13),0 0 0 1px rgba(0,0,0,0.02)'
      }
    }
  },
  '& .MuiSlider-valueLabel': {
    fontSize: 12,
    fontWeight: 'normal',
    top: -6,
    backgroundColor: 'unset',
    color: theme.palette.text.primary,
    '&:before': {
      display: 'none'
    },
    '& *': {
      background: 'transparent',
      color: theme.palette.mode === 'dark' ? '#fff' : '#000'
    }
  },
  '& .MuiSlider-track': {
    border: 'none'
  },
  '& .MuiSlider-rail': {
    opacity: 0.5,
    backgroundColor: '#bfbfbf'
  },
  '& .MuiSlider-mark': {
    backgroundColor: '#bfbfbf',
    height: 8,
    width: 1,
    '&.MuiSlider-markActive': {
      opacity: 1,
      backgroundColor: 'currentColor'
    }
  }
}))

const Range = ({ label, state, marks, minMax, ...otherProps }) => {
  const [val, setVal] = state

  const minmaxprops = {
    min: minMax ? minMax[0] : 0,
    max: minMax ? minMax[1] : 100
  }

  return (
    <div className="flex flex-col flex-[1]">
      <h2 className="text-purple-950 text-lg text-center px-1 mb-3.5 block font-semibold">
        {label}
      </h2>
      <IOSSlider
        {...minmaxprops}
        {...otherProps}
        value={val}
        onChange={(e, newValue) => {
          setVal(newValue)
        }}
        valueLabelDisplay="auto"
        color="secondary"
      />
      <div className="flex justify-between items-center py-.5 px-1 text-sm font-medium">
        <span>{marks.min}</span>
        <span>{marks.max}</span>
      </div>
    </div>
  )
}

const disabledClass = 'pointer-events-none opacity-40 select-none relative'

export async function getServerSideProps(context) {
  const tabId = Number(context.query?.tabId)

  return {
    props: {
      ssrTabId: !isNaN(tabId) ? tabId : 0
    }
  }
}

export default function KriterlerSayfasi({ ssrTabId }) {
  const { query, back, replace } = useRouter()
  const { InterestId } = query

  const [token] = findAuthToken()

  /* All the state stuff  */
  const [criteriaDetails, setCriteriaDetails] = useState({})
  const [tabVal, setTabVal] = useState(ssrTabId)
  const [ageRange, setAgeRange] = useState([18, 40])
  const [personalIncomeRange, setPersonalIncomeRange] = useState([2000, 5000])
  const [familyIncomeRange, setFamilyIncomeRange] = useState([2000, 5000])
  const [ageType, setAgeType] = useState('-')
  const [childAgeRange, setChildAgeRange] = useState([1, 17])
  const [childrenCriterias, setChildrenCriterias] = useState([])
  const [ageRequirement, setAgeRequirement] = useState(false)
  const [educationDegreeCriteria, setEducationDegreeCriteria] = useState([])
  const [childGender, setChildGender] = useState(null)
  const [educationDegrees, setEducationDegrees] = useState([])
  const [educationDegreeID, setEducationDegreeID] = useState(null)
  const [cities, setCities] = useState([])
  const [regions, setRegions] = useState([])
  const [selectedRegion, setSelectedRegion] = useState(null)
  const [selectedCity, setSelectedCity] = useState(null)
  const [regionCriterias, setRegionCriterias] = useState([])
  const [cityCriterias, setCityCriterias] = useState([])

  const [requiredFields, setRequiredFields] = useState({
    martialStatus: true,
    personalIncome: false,
    familyIncome: false
  })

  const [sex, setSex] = useState(null)
  const [mstatus, setMstatus] = useState(null)
  const [generalCriteriaLoadingState, setGeneralCriteriaLoadingState] =
    useState(false)

  const { martialStatus, personalIncome, familyIncome } = requiredFields

  if (typeof InterestId == 'undefined') {
    return <>There is no selected item, please go back and pick an item.</>
  }

  useEffect(() => {
    axios
      .get(apiUrl(`ProductCriteria/GetProductGeneralCriterias/3/${InterestId}`))
      .then(({ data }) => {
        setCriteriaDetails(data)
        console.log(data)
        setRequiredFields({
          martialStatus: data.isMaritalStatusNecessary == 1 ? true : false,
          personalIncome: data.isPersonalIncomeNecessary == 1 ? true : false,
          familyIncome: data.isFamilyNecessary == 1 ? true : false
        })
        const defaultSexOptionIndex = options.sex.findIndex(
          (o) => o.value === data.Sex
        )
        const defaultMStatusOptionIndex = options.martialStatus.findIndex(
          (o) => o.value === data.MaritalStatus
        )
        setSex(options.sex[defaultSexOptionIndex])
        setMstatus(options.martialStatus[defaultMStatusOptionIndex])

        setAgeRange([data.MinAge, data.MaxAge])
        setPersonalIncomeRange([data.MinPersonelIncome, data.MaxPersonalIncome])
        setFamilyIncomeRange([data.MinFamilyIncome, data.MaxFamilyIncome])
      })
  }, [])

  useEffect(() => {
    switch (tabVal) {
      case 1:
        let regionsReq = axios.get(apiUrl('GetRegions'), {
            headers: { Authorization: `Bearer ${token}` }
          }),
          cityReq = axios.get(apiUrl('City'), {
            headers: { Authorization: `Bearer ${token}` }
          }),
          regionCriteriaReq = axios.get(
            apiUrl(`ProductCriteria/GetProductRegionCriterias/3/${InterestId}`),
            { headers: { Authorization: `Bearer ${token}` } }
          ),
          cityCriteriaReq = axios.get(
            apiUrl(`ProductCriteria/GetProductCityCriterias/3/${InterestId}`),
            { headers: { Authorization: `Bearer ${token}` } }
          )

        Promise.all([
          regionsReq,
          cityReq,
          regionCriteriaReq,
          cityCriteriaReq
        ]).then(([regionsRes, cityRes, regionCriteriaRes, cityCriteriaRes]) => {
          setRegions(regionsRes.data)
          setCities(cityRes.data)
          setRegionCriterias(regionCriteriaRes.data)
          setCityCriterias(cityCriteriaRes.data)
        })

        break
      case 2:
        let request1 = axios.get(
            apiUrl(
              `ProductCriteria/GetProductEducationDegreeCriterias/3/${InterestId}`
            ),
            { headers: { Authorization: `Bearer ${token}` } }
          ),
          request2 = axios.get(apiUrl('EducationDegree'), {
            headers: { Authorization: `Bearer ${token}` }
          })

        Promise.all([request1, request2]).then(([response1, response2]) => {
          setEducationDegreeCriteria(response1.data)
          setEducationDegrees(response2.data)
        })

        break
      case 3:
        axios
          .get(
            apiUrl(
              `ProductCriteria/GetProductChildrenCriterias/3/${InterestId}`
            ),
            { headers: { Authorization: `Bearer ${token}` } }
          )
          .then((res) => setChildrenCriterias(res.data))
        break
    }
  }, [tabVal])

  const handleChange = (event) => {
    setRequiredFields({
      ...requiredFields,
      [event.target.name]: event.target.checked
    })
  }

  const submitGeneralCriterias = async () => {
    if (!criteriaDetails) {
      return toast.error(
        'Kriter detayları çekilirken bir hata oluştu, mühendisine danış!'
      )
    }

    setGeneralCriteriaLoadingState(true)

    const payload = {
      ...criteriaDetails,
      isMaritalStatusNecessary: martialStatus ? 1 : 0,
      isPersonalIncomeNecessary: personalIncome ? 1 : 0,
      isFamilyNecessary: familyIncome ? 1 : 0,
      Sex: sex.value,
      MaritalStatus: mstatus.value,
      MinAge: ageRange[0],
      MaxAge: ageRange[1],
      MinFamilyIncome: familyIncomeRange[0],
      MaxFamilyIncome: familyIncomeRange[1],
      MinPersonelIncome: personalIncomeRange[0],
      MaxPersonalIncome: personalIncomeRange[1]
    }

    try {
      await axios.post(
        apiUrl('ProductCriteria/UpdateProductGeneralCriteria'),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )
      toast.success('Değişiklikleriniz başarıyla kaydedildi')
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabilirizc'
      )
      console.error('Error details: ', e)
    } finally {
      setGeneralCriteriaLoadingState(false)
    }
  }

  const deleteChildrenCriteriaRow = async (item) => {
    if (confirm('Silmek istediğine emin misin?')) {
      try {
        await axios({
          method: 'post',
          headers: {
            Authorization: `Bearer ${token}`
          },
          url: apiUrl(
            `ProductCriteria/DeleteProductChildrenCriteria/${item.CriteriaId}`
          )
        })

        setChildrenCriterias(
          childrenCriterias.filter((i) => i.CriteriaId !== item.CriteriaId)
        )

        toast.success('Kriter başarıyla silindi!')
      } catch (e) {
        toast.error(
          'Kriter silinirken bir hata oluştu, sayfayı yenileyip tekrar deneyebilirsiniz!'
        )
      }
    }
  }
  const deleteEducationCriteriaRow = async (item) => {
    if (confirm('Silmek istediğine emin misin?')) {
      try {
        await axios({
          method: 'post',
          headers: {
            Authorization: `Bearer ${token}`
          },
          url: apiUrl(
            `ProductCriteria/DeleteProductEducationDegreeCriteria/${item.CriteriaId}`
          )
        })

        setEducationDegreeCriteria(
          educationDegreeCriteria.filter(
            (i) => i.CriteriaId !== item.CriteriaId
          )
        )

        toast.success('Kriter başarıyla silindi!')
      } catch (e) {
        toast.error(
          'Kriter silinirken bir hata oluştu, sayfayı yenileyip tekrar deneyebilirsiniz!'
        )
      }
    }
  }
  const deleteRegionCriteriaRow = async (item) => {
    if (confirm('Silmek istediğine emin misin?')) {
      try {
        await axios({
          method: 'post',
          headers: {
            Authorization: `Bearer ${token}`
          },
          url: apiUrl(
            `ProductCriteria/DeleteProductRegionCriteria/${item.CriteriaId}`
          )
        })

        setRegionCriterias(
          regionCriterias.filter((i) => i.CriteriaId !== item.CriteriaId)
        )

        toast.success('Kriter başarıyla silindi!')
      } catch (e) {
        toast.error(
          'Kriter silinirken bir hata oluştu, sayfayı yenileyip tekrar deneyebilirsiniz!'
        )
      }
    }
  }
  const deleteCityCriteriaRow = async (item) => {
    if (confirm('Silmek istediğine emin misin?')) {
      try {
        await axios({
          method: 'post',
          headers: {
            Authorization: `Bearer ${token}`
          },
          url: apiUrl(
            `ProductCriteria/DeleteProductCityCriteria/${item.CriteriaId}`
          )
        })

        setCityCriterias(
          cityCriterias.filter((i) => i.CriteriaId !== item.CriteriaId)
        )

        toast.success('Kriter başarıyla silindi!')
      } catch (e) {
        toast.error(
          'Kriter silinirken bir hata oluştu, sayfayı yenileyip tekrar deneyebilirsiniz!'
        )
      }
    }
  }

  return (
    <Fragment>
      <Head>
        <title>Bonus Başlık Kriterleri</title>
      </Head>
      <Container
        title="Bonus Başlık Kriterleri"
        endContent={
          <Button color="secondary" onClick={back}>
            <BsArrowLeftShort size={24} /> Geri Git
          </Button>
        }
      >
        <Box sx={{ bgcolor: '#7828c8', borderRadius: 10 }}>
          <StyledTabs
            scrollButtons
            centered
            value={tabVal}
            onChange={(e, newValue) => {
              setTabVal(newValue)
            }}
            aria-label="Kriterler tab paneli"
          >
            {tabs.map((_tab, i) => (
              <StyledTab
                label={_tab}
                key={i}
                onClick={() =>
                  replace(
                    `/site-yonetimi/bonus-soru/kriterler/${InterestId}?tabId=${i}`
                  )
                }
              />
            ))}
          </StyledTabs>
        </Box>
        <TabPanel
          value={tabVal}
          index={0}
          className={generalCriteriaLoadingState ? disabledClass : ''}
        >
          <FormControl
            component="fieldset"
            variant="standard"
            color="secondary"
            sx={{ mt: 2, mb: 2, width: '100%' }}
          >
            <FormLabel component="legend" className="text-center w-full">
              Doldurulması zorunlu olan alanlar:
            </FormLabel>
            <FormGroup row className="flex justify-center items-center">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={martialStatus}
                    onChange={handleChange}
                    name="martialStatus"
                    color="secondary"
                  />
                }
                label="Medeni Durum"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={personalIncome}
                    onChange={handleChange}
                    name="personalIncome"
                    color="secondary"
                  />
                }
                label="Kişisel Gelir"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={familyIncome}
                    onChange={handleChange}
                    name="familyIncome"
                    color="secondary"
                  />
                }
                label="Aile Geliri"
              />
            </FormGroup>
            <FormHelperText sx={{ textAlign: 'center' }}>
              Seçtiğiniz alanlar zorunlu olarak işaretlenir.
            </FormHelperText>
          </FormControl>
          <Grid container spacing={3} columns={16} sx={{ flexGrow: 1 }}>
            <Grid xs={8}>
              <SelectBox
                options={options.sex}
                labelTxt="Cinsiyet"
                stateVal={sex}
                changeStateValue={setSex}
              />
            </Grid>
            <Grid
              xs={8}
              className={!requiredFields.martialStatus ? disabledClass : ''}
            >
              <SelectBox
                options={options.martialStatus}
                labelTxt="Medeni Durum"
                stateVal={mstatus}
                changeStateValue={setMstatus}
                value="tes"
              />
            </Grid>
          </Grid>
          <div className="flex justify-between items-center gap-10 py-4 mt-4 mb-4">
            <Range
              label="Yaş Aralığı"
              state={[ageRange, setAgeRange]}
              marks={{ min: 'Minimum Yaş', max: 'Maksimum Yaş' }}
              minMax={[18, 100]}
            />
            <Range
              label="Kişisel Gelir Aralığı"
              state={[personalIncomeRange, setPersonalIncomeRange]}
              marks={{ min: 'Minimum Gelir', max: 'Maksimum Gelir' }}
              minMax={[0, 40000]}
              disabled={!requiredFields.personalIncome}
            />
            <Range
              label="Aile Gelir Aralığı"
              state={[familyIncomeRange, setFamilyIncomeRange]}
              marks={{ min: 'Minimum Gelir', max: 'Maksimum Gelir' }}
              minMax={[0, 40000]}
              disabled={!requiredFields.familyIncome}
            />
          </div>

          <Button
            className="w-full bg-[#7828c8] mt-10"
            onClick={submitGeneralCriterias}
          >
            KAYDET
          </Button>
        </TabPanel>
        <TabPanel value={tabVal} index={1}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border-2 border-dashed rounded-xl border-purple-300 hover:border-[#7408a6] transition-all px-6 py-6">
              <SelectBox
                labelTxt="BÖLGE KRİTERİ__C__"
                options={
                  regions.length > 0 &&
                  regions.reduce((acc, val) => {
                    acc.push({
                      value: val.RegionId,
                      label: val.RegionName
                    })
                    return acc
                  }, [])
                }
                stateVal={selectedRegion}
                changeStateValue={setSelectedRegion}
              />
              <Button
                flat
                color="warning"
                className="w-full mt-4"
                disabled={!selectedRegion}
                onClick={async () => {
                  try {
                    const payload = {
                      CriteriaType: 3,
                      ProductRelationId: Number(InterestId),
                      RegionId: selectedRegion.value
                    }

                    await axios.post(
                      apiUrl('ProductCriteria/InsertProductRegionCriteria'),
                      payload,
                      { headers: { Authorization: `Bearer ${token}` } }
                    )

                    toast.success('Bölge kriteri başarıyla eklendi!')

                    const { data: newRegionTableData } = await axios.get(
                      apiUrl(
                        `ProductCriteria/GetProductRegionCriterias/3/${InterestId}`
                      ),
                      { headers: { Authorization: `Bearer ${token}` } }
                    )

                    setRegionCriterias(newRegionTableData)
                    setSelectedRegion(null)
                  } catch (e) {
                    console.error(e)
                    toast.error('Bölge kriteri eklenirken bir hata oluştu!')
                  }
                }}
              >
                <MdOutlineAddLocationAlt className="mr-2" />
                Bölge Kriteri Ekle
              </Button>
            </div>
            <div className="border-2 border-dashed rounded-xl border-purple-300 hover:border-[#7408a6] transition-all px-6 py-6">
              <SelectBox
                labelTxt="ŞEHİR KRİTERİ__C__"
                options={
                  cities.length > 0 &&
                  cities.reduce((acc, val) => {
                    acc.push({
                      value: val.CityId,
                      label: val.CityName
                    })
                    return acc
                  }, [])
                }
                stateVal={selectedCity}
                changeStateValue={setSelectedCity}
              />
              <Button
                flat
                color="success"
                className="w-full mt-4"
                disabled={!selectedCity}
                onClick={async () => {
                  try {
                    const payload = {
                      CriteriaType: 3,
                      ProductRelationId: Number(InterestId),
                      CityId: selectedCity.value,
                      __KEY__: nanoid(36)
                    }

                    await axios.post(
                      apiUrl('ProductCriteria/InsertProductCityCriteria'),
                      payload,
                      { headers: { Authorization: `Bearer ${token}` } }
                    )

                    toast.success('Şehir kriteri başarıyla eklendi!')

                    const { data: newCityTableData } = await axios.get(
                      apiUrl(
                        `ProductCriteria/GetProductCityCriterias/3/${InterestId}`
                      ),
                      { headers: { Authorization: `Bearer ${token}` } }
                    )

                    setCityCriterias(newCityTableData)
                    setSelectedCity(null)
                  } catch (e) {
                    console.error(e)
                    toast.error('Şehir kriteri eklenirken bir sorun oluştu!')
                  }
                }}
              >
                <TbLocationBroken
                  style={{ rotate: '45deg' }}
                  className="inline-block mr-2"
                />
                Şehir Kriteri Ekle
              </Button>
            </div>
            <div>
              <section className="py-8">
                <Text h4 size="$lg">
                  Mevcut Bölge Kriterleri{' '}
                  <small className="text-md text-slate-400 font-semibold inline-block -mt-2">
                    ({regionCriterias.length} satır)
                  </small>
                </Text>
                {regionCriterias.length > 0 ? (
                  <Table
                    compact
                    aria-label="Compact Table"
                    css={{
                      height: 'auto',
                      minWidth: '100%'
                    }}
                  >
                    <Table.Header>
                      <Table.Column>Bölge</Table.Column>
                      <Table.Column hideHeader>Aksiyonlar</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {regionCriterias.map((item) => (
                        <Table.Row key={item.CriteriaId}>
                          <Table.Cell>
                            {regions && typeof item.RegionId !== 'undefined'
                              ? regions.filter(
                                  (i) => i.RegionId == item.RegionId
                                )[0]?.RegionName
                              : 'Wait..'}
                          </Table.Cell>

                          <Table.Cell>
                            <div
                              className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-end py-2`}
                            >
                              <Tooltip content="Sil" color="error">
                                <MdOutlineDelete
                                  className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                  onClick={() => deleteRegionCriteriaRow(item)}
                                />
                              </Tooltip>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                ) : (
                  <div className="flex items-center justify-center h-20">
                    <strong>Gösterilecek veri yok.</strong>
                  </div>
                )}
              </section>
            </div>
            <div>
              <section className="py-8">
                <Text h4 size="$lg">
                  Mevcut Şehir Kriterleri{' '}
                  <small className="text-md text-slate-400 font-semibold inline-block -mt-2">
                    ({cityCriterias.length} satır)
                  </small>
                </Text>
                {cityCriterias.length > 0 ? (
                  <Table
                    compact
                    aria-label="Compact Table"
                    css={{
                      height: 'auto',
                      minWidth: '100%'
                    }}
                  >
                    <Table.Header>
                      <Table.Column>Şehir</Table.Column>
                      <Table.Column hideHeader>Aksiyonlar</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {cityCriterias.map((item) => (
                        <Table.Row key={item.CriteriaId}>
                          <Table.Cell>
                            {cities && typeof item.CityId !== 'undefined'
                              ? cities.filter((i) => i.CityId == item.CityId)[0]
                                  ?.CityName
                              : 'Wait..'}
                          </Table.Cell>

                          <Table.Cell>
                            <div
                              className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-end py-2`}
                            >
                              <Tooltip content="Sil" color="error">
                                <MdOutlineDelete
                                  className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                                  onClick={() => deleteCityCriteriaRow(item)}
                                />
                              </Tooltip>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                ) : (
                  <div className="flex items-center justify-center h-20">
                    <strong>Gösterilecek veri yok.</strong>
                  </div>
                )}
              </section>
            </div>
          </div>
        </TabPanel>
        <TabPanel value={tabVal} index={2}>
          <div className="border-2 border-dashed border-[#7408a6] rounded-lg p-8 my-2">
            <Text h4 size="$xl" className="flex items-center gap-2">
              <MdOutlineSchool /> Yeni Eğitim Seviyesi Ekle
            </Text>
            <form
              className="flex gap-8"
              onSubmit={async (e) => {
                e.preventDefault()

                const payload = {
                  EducationDegreeId: educationDegreeID.value,
                  ProductRelationId: Number(InterestId),
                  CriteriaType: 3
                }

                try {
                  await axios.post(
                    apiUrl(
                      'ProductCriteria/InsertProductEducationDegreeCriteria'
                    ),
                    payload,
                    {
                      headers: { Authorization: `Bearer ${token}` }
                    }
                  )

                  const { data: newEduTableData } = await axios.get(
                    apiUrl(
                      `ProductCriteria/GetProductEducationDegreeCriterias/3/${InterestId}`
                    ),
                    {
                      headers: { Authorization: `Bearer ${token}` }
                    }
                  )

                  setEducationDegreeCriteria(newEduTableData)
                  setEducationDegreeID(null)

                  toast.success(
                    'Yeni eğitim düzeyi kriteri başarıyla oluşturuldu!'
                  )
                } catch (e) {
                  console.error(e)
                  toast.error('Bir sorun oluştu!')
                }
              }}
            >
              <AsyncSelect
                theme={selectBoxTheme}
                styles={asyncSelectTheme}
                value={educationDegreeID}
                loadOptions={async () => {
                  try {
                    const { data } = await axios.get(
                      apiUrl('EducationDegree'),
                      {
                        headers: { Authorization: `Bearer ${token}` }
                      }
                    )

                    return data.reduce(
                      (acc, { EducationDegreeId, EducationDegreeName }) => {
                        acc.push({
                          label: EducationDegreeName,
                          value: EducationDegreeId
                        })
                        return acc
                      },
                      []
                    )
                  } catch (e) {
                    console.error('Fetch failed: ', e)
                  }
                }}
                defaultOptions
                className="flex-[3]"
                onChange={({ value: selectedEduDegreeId }) => {
                  const findEduObj = educationDegrees.filter(
                    (i) => i.EducationDegreeId === selectedEduDegreeId
                  )[0]

                  setEducationDegreeID({
                    value: findEduObj.EducationDegreeId,
                    label: findEduObj.EducationDegreeName
                  })
                }}
              />
              <Button
                color="secondary"
                type="submit"
                flat
                className="flex-[1]"
                disabled={!educationDegreeID}
              >
                <HiOutlineDocumentAdd className="mr-1" />
                KRİTER EKLE
              </Button>
            </form>
          </div>

          <section className="py-8">
            <Text h3>
              Mevcut Eğitim Düzeyi Kriterleri{' '}
              <small className="text-md text-slate-400 font-semibold inline-block -mt-2">
                ({educationDegreeCriteria.length} satır)
              </small>
            </Text>
            {educationDegreeCriteria.length > 0 ? (
              <Table
                compact
                aria-label="Compact Table"
                css={{
                  height: 'auto',
                  minWidth: '100%'
                }}
              >
                <Table.Header>
                  <Table.Column>Eğitim Düzeyi</Table.Column>
                  <Table.Column hideHeader>Aksiyonlar</Table.Column>
                </Table.Header>
                <Table.Body>
                  {educationDegreeCriteria.map((item) => (
                    <Table.Row key={item.CriteriaId}>
                      <Table.Cell>
                        {educationDegrees &&
                        typeof item.EducationDegreeId !== 'undefined'
                          ? educationDegrees.filter(
                              (i) =>
                                i.EducationDegreeId == item.EducationDegreeId
                            )[0]?.EducationDegreeName
                          : 'Wait..'}
                      </Table.Cell>

                      <Table.Cell>
                        <div
                          className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-end py-2`}
                        >
                          <Tooltip content="Sil" color="error">
                            <MdOutlineDelete
                              className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => deleteEducationCriteriaRow(item)}
                            />
                          </Tooltip>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-20">
                <strong>Gösterilecek veri yok.</strong>
              </div>
            )}
          </section>
        </TabPanel>
        <TabPanel value={tabVal} index={3}>
          <form
            className="flex flex-col gap-4 mb-4 px-4 py-8 overflow-hidden"
            style={{
              border: '2px dashed #7408a6',
              borderRadius: 12
            }}
            onSubmit={async (e) => {
              e.preventDefault()

              const payload = {
                Sex: childGender,
                AgeDataType: ageType.value,
                MinAge: childAgeRange[0],
                MaxAge: childAgeRange[1],
                isAgeNecessary: ageRequirement ? 1 : 0,
                ProductRelationId: Number(InterestId),
                CriteriaType: 3
              }

              try {
                await axios.post(
                  apiUrl('ProductCriteria/InsertProductChildrenCriteria'),
                  payload,
                  {
                    headers: { Authorization: `Bearer ${token}` }
                  }
                )

                const { data: newChildrenTableData } = await axios.get(
                  apiUrl(
                    `ProductCriteria/GetProductChildrenCriterias/3/${InterestId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                  )
                )

                setChildrenCriterias(newChildrenTableData)
                setChildGender(null)

                toast.success('Yeni çocuk kriteri başarıyla oluşturuldu!')
              } catch (e) {
                console.error(e)
                toast.error('Bir hata oluştu!')
              }
            }}
          >
            <Text
              h3
              className="text-center flex items-center gap-2 justify-center"
            >
              <MdChildCare />
              Yeni Çocuk Kriteri Ekle
            </Text>
            <div className="grid grid-cols-1 2xl:grid-cols-4 gap-16 items-center justify-center">
              <div className="flex justify-center flex-wr text-center">
                <Radio.Group
                  orientation="horizontal"
                  label="Cinsiyet"
                  value={childGender}
                  onChange={(event) => setChildGender(event)}
                >
                  <Radio value="E" color="secondary">
                    Erkek
                  </Radio>
                  <Radio value="K" color="secondary">
                    Kız
                  </Radio>
                  <Radio value="NA" color="secondary">
                    Önemsiz
                  </Radio>
                </Radio.Group>
              </div>

              <NextCheckbox
                color="secondary"
                className="flex justify-center w-full"
                onChange={(isChecked) => setAgeRequirement(isChecked)}
                checked={ageRequirement}
              >
                Yaş Gerekliliği
              </NextCheckbox>

              <div className={!ageRequirement ? disabledClass : ''}>
                <SelectBox
                  labelTxt="Yaş Tipi"
                  options={options.ageType}
                  stateVal={ageType}
                  changeStateValue={setAgeType}
                  disabled
                />
              </div>

              <div className="px-10">
                <Range
                  label={`${ageType?.value == 1 ? 'Ay' : 'Yaş'} Aralığı`}
                  state={[childAgeRange, setChildAgeRange]}
                  marks={{
                    min: `Minimum ${ageType?.value == 1 ? 'Ay' : 'Yıl'}`,
                    max: `Maksimum ${ageType?.value == 1 ? 'Ay' : 'Yıl'}`
                  }}
                  minMax={[1, ageType?.value == 1 ? 12 : 17]}
                  disabled={ageType === null || !ageRequirement}
                />
              </div>
            </div>
            <Button
              color="secondary"
              type="submit"
              className="mt-6"
              disabled={!childGender}
              flat
              shadow
              rounded
            >
              <FiSave className="mr-1" />
              KAYDET
            </Button>
          </form>
          <section className="py-8">
            <Text h3>
              Mevcut Çocuk Kriterleri{' '}
              <small className="text-md text-slate-400 font-semibold inline-block -mt-2">
                ({childrenCriterias.length} satır)
              </small>
            </Text>
            {childrenCriterias.length > 0 ? (
              <Table
                compact
                aria-label="Compact Table"
                css={{
                  height: 'auto',
                  minWidth: '100%'
                }}
              >
                <Table.Header>
                  <Table.Column align="center">Cinsiyet</Table.Column>
                  <Table.Column align="center">Yaş Tipi</Table.Column>
                  <Table.Column align="center">Minimum Yaş</Table.Column>
                  <Table.Column align="center">Maksimum Yaş</Table.Column>
                  <Table.Column align="center">Yaş Gerekliliği</Table.Column>
                  <Table.Column align="center" hideHeader>
                    Aksiyonlar
                  </Table.Column>
                </Table.Header>
                <Table.Body>
                  {childrenCriterias.map((item) => (
                    <Table.Row key={item.CriteriaId}>
                      <Table.Cell>
                        <div className="text-center">
                          {item.Sex === 'E'
                            ? 'Erkek'
                            : item.Sex === 'K'
                            ? 'Kız'
                            : 'Önemsiz'}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {item.isAgeNecessary == 1
                            ? item.AgeDataType == 1
                              ? 'Ay'
                              : 'Yıl'
                            : '-'}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {item.isAgeNecessary == 1 ? item.MinAge : '-'}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          {item.isAgeNecessary == 1 ? item.MaxAge : '-'}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="text-center">
                          <Badge
                            color={
                              item.isAgeNecessary == 1 ? 'secondary' : 'default'
                            }
                          >
                            {item.isAgeNecessary == 1
                              ? 'Gerekli'
                              : 'Gerekli Değil'}
                          </Badge>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div
                          className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                        >
                          <Tooltip content="Sil" color="error">
                            <MdOutlineDelete
                              className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              onClick={() => deleteChildrenCriteriaRow(item)}
                            />
                          </Tooltip>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-20">
                <strong>Gösterilecek veri yok.</strong>
              </div>
            )}
          </section>
        </TabPanel>
      </Container>
    </Fragment>
  )
}
