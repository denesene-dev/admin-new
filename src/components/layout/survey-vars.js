import * as React from 'react'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import { Text } from '@nextui-org/react'
import { TabPanel } from '../modals/boxdef'
import axios from 'axios'

const getNodeApiData = async (ep) => {
  const { data } = await axios.get('https://dene-sene.net/api' + ep)
  return data
}

export default function SurveyVars({ formState }) {
  const [value, setValue] = React.useState(0)
  const [interestID, setInterestID] = React.useState(0)
  const [personalQs, setPersonalQs] = React.useState([])
  const [interestQs, setInterestQs] = React.useState([])
  const [interests, setInterests] = React.useState([])
  const [surveyQs, setSurveyQs] = React.useState([])

  const { PreServeyId: surveyId } = formState

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  React.useEffect(() => {
    const endPoints = ['GetInterestHeaders', 'GetPersonalInterestQuestions']

    const allFetches = endPoints.map((e) => getNodeApiData(e))

    Promise.all(allFetches).then(([headers, personalQuestions]) => {
      setPersonalQs(personalQuestions)
      setInterests(headers)
    })
  }, [])

  React.useEffect(() => {
    if (surveyId !== null) {
      getNodeApiData(`/criteria/GetQuestionsByInterestId/${surveyId}`).then(
        (response) => setSurveyQs(response)
      )
    }
  }, [surveyId])

  React.useEffect(() => {
    if (interestID !== null) {
      getNodeApiData(`/criteria/GetQuestionsByInterestId/${interestID}`).then(
        (response) => setInterestQs(response)
      )
    }
  }, [interestID])

  return (
    <div id="survey-vars">
      <div>
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: 'background.paper',
            display: 'flex'
          }}
        >
          <Tabs
            orientation="vertical"
            variant="scrollable"
            value={value}
            textColor="secondary"
            indicatorColor="secondary"
            onChange={handleChange}
            aria-label="Vertical tabs example"
            sx={{ borderRight: 1, borderColor: 'divider' }}
          >
            <Tab label="KİŞİSEL ÖZELLİKLER" />
            <Tab label="İLGİ ALANLARI" />
            <Tab label="ÖN ANKET" />
          </Tabs>
          <TabPanel value={value} index={0}>
            Kişisel Özellikler
          </TabPanel>
          <TabPanel value={value} index={1}>
            İlgi Alanları
          </TabPanel>
          <TabPanel value={value} index={2}>
            {typeof surveyId === 'number' ? (
              <></>
            ) : (
              <Text h4>
                Filtrelemek istediğini DNSN Kutu için herhangi bir Ön Anket
                seçimi yapılmamıştır!
              </Text>
            )}
          </TabPanel>
        </Box>
      </div>

      {/* # QUESTION_POOL */}
      <div></div>
    </div>
  )
}
