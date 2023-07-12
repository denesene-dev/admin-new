import { useRouter } from 'next/router'
import Container from '@/components/layout/content'
import { Button } from '@nextui-org/react'
import { BsArrowLeftShort } from 'react-icons/bs'
import { styled } from '@mui/material/styles'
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
import { Fragment, forwardRef, useState } from 'react'
import Head from 'next/head'
import { Grid } from '@mui/joy'
import Select from 'react-select'

const options = {
  sex: [
    { value: 'k', label: 'Kadın' },
    { value: 'e', label: 'Erkek' },
    { value: 'o', label: 'Önemsiz' }
  ],
  martialStatus: [
    { value: '__unknown__', label: 'Bekar' },
    { value: '__unknown__', label: 'Evli' },
    { value: '__unknown__', label: 'Önemsiz' }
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
    maxWidth: 40,
    width: '100%',
    backgroundColor: '#635ee7'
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

const SelectBox = ({ options, labelTxt, ...props }) => {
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
        onChange={(event) => console.log(event)}
        theme={(theme) => ({
          ...theme,
          borderRadius: 10,
          colors: {
            ...theme.colors,
            primary25: '#7408a642',
            primary: '#7408a6'
          }
        })}
      />
    </div>
  )
}

const IOSSlider = styled(Slider)(({ theme }) => ({
  color: theme.palette.mode === 'dark' ? '#3880ff' : '#7408a6',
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

const Range = ({ label, state, marks, minMax }) => {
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

export default function KriterlerSayfasi() {
  const { query, back } = useRouter()
  const { InterestId } = query

  const [tabVal, setTabVal] = useState(0)
  const [ageRange, setAgeRange] = useState([18, 37])
  const [personalIncomeRange, setPersonalIncomeRange] = useState([2000, 5000])
  const [familyIncomeRange, setFamilyIncomeRange] = useState([2000, 5000])
  const [requiredFields, setRequiredFields] = useState({
    martialStatus: false,
    personalIncome: false,
    familyIncome: false,
    educationDegree: false
  })

  const { martialStatus, personalIncome, familyIncome, educationDegree } =
    requiredFields

  if (typeof InterestId == 'undefined') {
    return <>There is no selected item, please go back and pick an item.</>
  }

  const handleChange = (event) => {
    setRequiredFields({
      ...requiredFields,
      [event.target.name]: event.target.checked
    })
  }

  return (
    <Fragment>
      <Head>
        <title>Kriterler ~~ Admin</title>
      </Head>
      <Container
        title="Kriterler"
        endContent={
          <Button color="secondary" onClick={back}>
            <BsArrowLeftShort size={24} /> Geri Git
          </Button>
        }
      >
        <Box sx={{ bgcolor: '#2e1534', borderRadius: 10 }}>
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
        <TabPanel value={tabVal} index={0}>
          <div className="flex justify-between items-center gap-10 py-4 mb-4">
            <Range
              label="Yaş Aralığı"
              state={[ageRange, setAgeRange]}
              marks={{ min: 'Minimum Yaş', max: 'Maksimum Yaş' }}
            />
            <Range
              label="Kişisel Gelir Aralığı"
              state={[personalIncomeRange, setPersonalIncomeRange]}
              marks={{ min: 'Minimum Gelir', max: 'Maksimum Gelir' }}
              minMax={[0, 10000]}
            />
            <Range
              label="Aile Gelir Aralığı"
              state={[familyIncomeRange, setFamilyIncomeRange]}
              marks={{ min: 'Minimum Gelir', max: 'Maksimum Gelir' }}
              minMax={[0, 10000]}
            />
          </div>
          <Grid container spacing={3} columns={16} sx={{ flexGrow: 1 }}>
            <Grid xs={8}>
              <SelectBox options={options.sex} labelTxt="Cinsiyet.." />
            </Grid>
            <Grid xs={8}>
              <SelectBox
                options={options.martialStatus}
                labelTxt="Medeni Durum.."
              />
            </Grid>
          </Grid>
          <FormControl
            component="fieldset"
            variant="standard"
            color="secondary"
            sx={{ my: 4 }}
          >
            <FormLabel component="legend">
              Doldurulması zorunlu olan alanlar:
            </FormLabel>
            <FormGroup row>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={martialStatus}
                    onChange={handleChange}
                    name="martialStatus"
                    color="secondary"
                  />
                }
                label="Evlilik Durumu"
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
              <FormControlLabel
                control={
                  <Checkbox
                    checked={educationDegree}
                    onChange={handleChange}
                    name="educationDegree"
                    color="secondary"
                  />
                }
                label="Eğitim Seviyesi"
              />
            </FormGroup>
            <FormHelperText>
              Seçtiğiniz alanlar zorunlu olarak işaretlenir.
            </FormHelperText>
          </FormControl>
          <Button className="w-full bg-[#2e1534]">Kaydet</Button>
        </TabPanel>
      </Container>
    </Fragment>
  )
}
