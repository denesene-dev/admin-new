import Container from '@/components/layout/content'
import Head from 'next/head'
import mapCities from '@/data/map-cities.json'
import { Chip } from '@mui/material'
import { capitalizeFirstLetter } from '@/utils'
import ReactECharts from 'echarts-for-react'
export default function DemographicPreAnalaysisPage({ cityId }) {
  const pageTitle = `Proje Ön Analizleri ${capitalizeFirstLetter(
    cityId
  )} İli Demografik  Veri Analizi`
  return (
    <Container
      title={pageTitle}
      endContent={
        <Chip label={capitalizeFirstLetter(cityId)} color="secondary" />
      }
    >
      <Head>
        <title>{pageTitle} | DNSN Admin</title>
      </Head>

      <ReactECharts option={{ 

        title : {
          text: 'Cinsiyet Dağılımı',
          subtext: 'Ön eşleşmelerde katılım gösteren üyelerin cinsiyet dağılım grafiği.',
          left: 'center'
        },

        tooltip : {
          trigger: 'item'
        },

        legend: {
          orient: 'vertical',
          left: 'left'
        },

        series : [
          {
            name: 'Üye Sayısı',
            type: 'pie',
            radius: '50%',
            data: [
              {
                name: 'Erkek',
                value: 20000,
                itemStyle: {
                  color: "#00b4d8"
                }
              },
              {
                name: 'Kadın',
                value: 35000,
                itemStyle: {
                  color: "#fb6f92"
                }
              }
            ]
          }
        ],

        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }

      }} />
    </Container>
  )
}

export async function getServerSideProps(ctx) {
  const { cityId } = ctx.query
  if (!mapCities.find(({ id }) => cityId === id)) {
    return {
      notFound: true
    }
  }

  return {
    props: { cityId }
  }
}
