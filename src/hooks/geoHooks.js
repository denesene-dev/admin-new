import axios from 'axios'
import { CgDanger } from 'react-icons/cg'
import { TiWeatherCloudy } from 'react-icons/ti'

export const useGeoLocation = async () => {
  try {
    if ('geolocation' in navigator) {
      return await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const locationData = {
              lat: pos.coords.latitude,
              lon: pos.coords.longitude
            }

            resolve(locationData)
          },
          (err) => {
            if (err.code === 1) {
              reject(new Error('GeoLocation access denied!'))
            }
          },
          {
            enableHighAccuracy: true,
            maximumAge: 7 * 24 * 60 * 60 * 1000 // 7 days
          }
        )
      })
    } else {
      throw new Error('Geolocation is not supported by your browser')
    }
  } catch (e) {
    console.warn(e)
  }
}

const request = async (posDetails) => {
  const appId = process.env.NEXT_PUBLIC_WEATHER_APP_ID
  const apiUrl = 'https://api.openweathermap.org/data/2.5/weather'

  try {
    const { data } = await axios.get(
      `${apiUrl}?lat=${posDetails.lat}&lon=${posDetails.lon}&appid=${appId}`
    )

    return data
  } catch (e) {
    console.warn(e)
  }
}

const SKY_TYPES = {
  en: [
    'clear sky',
    'few clouds',
    'overcast clouds',
    'scattered clouds',
    'broken clouds',
    'shower rain',
    'rain',
    'thunderstorm',
    'snow',
    'mist'
  ],
  tr: [
    'Güneşli',
    'Az Bulutlu',
    'Çok Bulutlu (Kapalı)',
    'Alçak Bulutlu',
    'Yer Yer Açık Bulutlu',
    'Sağanak Yağmurlu',
    'Yağmurlu',
    'Gök Gürültülü Fırtına',
    'Karlı',
    'Puslu'
  ]
}

const editResponse = (res) => {
  const { name: city, main, weather } = res
  const { icon, description } = weather[0]
  const temperature = main.temp

  const skyTypeIndex = SKY_TYPES['en'].findIndex((item) => item === description)
  const skyType = SKY_TYPES['tr'][skyTypeIndex]

  return {
    city,
    temperature: Math.round(temperature - 273.15),
    unit: '°C',
    iconSource: `https://openweathermap.org/img/wn/${icon}@2x.png`,
    skyType
  }
}

export const useWeatherInfo = () => {
  const weatherInfo = new Promise(async (resolve, reject) => {
    try {
      // eslint-disable-next-line
      const currentPos = await useGeoLocation()

      if (typeof currentPos !== 'undefined') {
        const weatherInfo = await request(currentPos)
        resolve(editResponse(weatherInfo))
      } else {
        reject('error')
      }
    } catch (e) {
      reject('error')
    }
  })

  return weatherInfo
}

export { CgDanger as DangerIcon, TiWeatherCloudy as CloudIcon }
