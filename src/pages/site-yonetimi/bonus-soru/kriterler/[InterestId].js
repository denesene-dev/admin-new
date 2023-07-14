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
import { BsArrowLeftShort } from 'react-icons/bs'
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
import axios from 'axios'
import { apiUrl, findAuthToken } from '@/utils'
import { toast } from 'react-toastify'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit } from 'react-icons/fi'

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
        className="text-slate-700 text-sm px-1 mb-3 block font-bold cursor-pointer"
        onClick={handleClick}
      >
        {labelTxt}
      </label>
      <Select
        {...props}
        placeholder="Seçiniz.."
        ref={selectRef}
        options={options}
        value={stateVal}
        onChange={(event) => {
          changeStateValue(event)
        }}
        theme={(theme) => ({
          ...theme,
          borderRadius: 10,
          colors: {
            ...theme.colors,
            primary25: '#7408a642',
            primary: '#7828c8'
          }
        })}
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

export default function KriterlerSayfasi() {
  const { query, back } = useRouter()
  const { InterestId } = query

  const [criteriaDetails, setCriteriaDetails] = useState({})
  const [token] = findAuthToken()
  const [tabVal, setTabVal] = useState(0)
  const [ageRange, setAgeRange] = useState([18, 40])
  const [personalIncomeRange, setPersonalIncomeRange] = useState([2000, 5000])
  const [familyIncomeRange, setFamilyIncomeRange] = useState([2000, 5000])
  const [ageType, setAgeType] = useState(null)
  const [childAgeRange, setChildAgeRange] = useState([1, 17])
  const [childrenCriterias, setChildrenCriterias] = useState([])
  const [ageRequirement, setAgeRequirement] = useState(null)
  const [childGender, setChildGender] = useState(null)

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
    if (tabVal === 3) {
      axios
        .get(
          apiUrl(`ProductCriteria/GetProductChildrenCriterias/3/${InterestId}`),
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then((res) => setChildrenCriterias(res.data))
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
      } catch (e) {
        toast.error(
          'Çocuk kriteri silinirken bir hata oluştu, sayfayı yenileyip tekrar deneyebilirsiniz!'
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
            <StyledTab label="Genel Kriterler" />
            <StyledTab label="Bölge-İl Kriterleri" />
            <StyledTab label="Eğitim Seviyesi Kriteri" />
            <StyledTab label="Çocuk Kriteri" />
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
        <TabPanel value={tabVal} index={3}>
          {/* Adding new row to table section */}
          <form
            className="flex flex-col gap-4 mb-4 px-4 py-8 overflow-hidden"
            style={{
              border: '2px dashed #7408a6',
              borderRadius: 12
            }}
            onSubmit={async (e) => {
              // TODO: Handle form submission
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

                setChildrenCriterias((prevState) => [...prevState, payload])

                toast.success('Yeni çocuk kriteri başarıyla oluşturuldu!')
              } catch (e) {
                console.error(e)
                toast.error('Hata!')
              }
            }}
          >
            <Text h3 className="text-center">
              Yeni Çocuk Kriteri Ekle
            </Text>
            <div className="grid grid-cols-1 2xl:grid-cols-4 gap-16 items-center justify-center">
              <div className="flex justify-center flex-wr text-center">
                <Radio.Group
                  orientation="horizontal"
                  label="Cinsiyet"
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
            <Button color="secondary" type="submit" className="mt-6">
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
