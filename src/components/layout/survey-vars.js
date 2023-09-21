import * as React from 'react'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import { TabPanel } from '../modals/boxdef'

export default function SurveyVars() {
  const [value, setValue] = React.useState(0)

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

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
            Ön Anket
          </TabPanel>
        </Box>
      </div>

      {/* # QUESTION_POOL */}
      <div></div>
    </div>
  )
}
