import Container from '@/components/layout/content'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { Text } from '@nextui-org/react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useState } from 'react'
import TurkeyMap from 'turkey-map-react'
/*
  Üye/Ürün eşleşmesine göre demografik analizler, ön anket analizi de burada
  olacak.
*/

const DemographicPreAnalaysis = () => {
  const { push: navigate } = useRouter()
  return (
    <>
      <Text className="text-center" h2>
        Demografik veri analizi için il seçiniz.
      </Text>
      <TurkeyMap
        customStyle={{ hoverColor: '#7408a6', idleColor: '#666' }}
        onClick={({ id }) =>
          navigate(`/musteri/proje-analizleri/proje-on-analiz/sehir/${id}`)
        }
        showTooltip
      />
    </>
  )
}

export default function ProjectPreAnalyzes() {
  const [analyzeType, setAnalyzeType] = useState(1)

  return (
    <Container
      title="Proje Ön Analizleri"
      endContent={
        <FormControl fullWidth>
          <InputLabel id="analyze-type-select-label">Analiz Türü</InputLabel>
          <Select
            labelId="analyze-type-select-label"
            id="analyze-type-select"
            value={analyzeType}
            label="Analiz türü"
            onChange={(event) => setAnalyzeType(event.target.value)}
          >
            <MenuItem value={1}>Demografik üye/ürün eşleşmesi</MenuItem>
            <MenuItem value={2}>Ön anket analizleri</MenuItem>
          </Select>
        </FormControl>
      }
    >
      <Head>
        <title>Proje Ön Analizleri | DNSN Admin</title>
      </Head>

      {analyzeType > 1 ? (
        <Text>Survey analysis</Text>
      ) : (
        <DemographicPreAnalaysis />
      )}
    </Container>
  )
}
