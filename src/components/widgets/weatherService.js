import * as React from 'react'
import { Card, Text } from '@nextui-org/react'
import { CloudIcon, DangerIcon, useWeatherInfo } from '@/hooks/geoHooks'
import Image from 'next/image'
import { toast } from 'react-toastify'
import { Skeleton, Stack } from '@mui/material'

const WeatherService = () => {
  const [response, setResponse] = React.useState({})
  const [loading, setLoading] = React.useState(false)
  const [retry, setRetry] = React.useState(false)

  const getData = async () => {
    const stored = sessionStorage.getItem('weather_details') ?? false

    if (!stored) {
      try {
        // eslint-disable-next-line
        const weatherDetails = await useWeatherInfo()
        sessionStorage.setItem(
          'weather_details',
          JSON.stringify(weatherDetails)
        )
        return { ...weatherDetails, ok: 1 }
      } catch (e) {
        return {
          ok: 0,
          error: 'access_denied'
        }
      }
    }

    return { ...JSON.parse(stored), ok: 1 }
  }

  const WeatherView = ({ data }) => (
    <div className="flex items-center justify-between gap-1 p-3">
      <Image
        src={data.iconSource}
        width={20}
        height={20}
        alt="weather_icon"
        className="weather-icon"
      />
      <div className="flex flex-col px-1">
        <Text size="$xs">{data.city}</Text>
        <Text b size="$lg" css={{ letterSpacing: '-.035em', mt: '-8px' }}>
          {data.temperature + data.unit}
        </Text>
      </div>
    </div>
  )

  const View = () => {
    if (loading) {
      return (
        <Stack direction="row" className="flex items-center p-3" spacing={1}>
          <Skeleton variant="circular" width={30} height={30} />
          <Stack spacing={0.5}>
            <Skeleton variant="rounded" width={40} height={10} />
            <Skeleton variant="rounded" width={40} height={10} />
          </Stack>
        </Stack>
      )
    }

    if (!response?.ok ?? 0) {
      const hasError = (() =>
        response?.error && response.error === 'access_denied')()

      const BaseResponse = ({ icon, label, color }) => (
        <React.Fragment>
          <icon.content size={icon?.size ?? 18} color={color} />
          <Text
            b
            css={{
              fs: '$xs',
              whiteSpace: 'nowrap',
              color
            }}
          >
            {label}
          </Text>
        </React.Fragment>
      )

      return (
        <div
          className="flex h-full items-center gap-2 p-3"
          onClick={() => setRetry((prev) => !prev)}
        >
          <BaseResponse
            icon={{
              content: hasError ? DangerIcon : CloudIcon
            }}
            label={
              hasError ? 'Konuma erişilemiyor' : 'Hava durumunu etkinleştir'
            }
            color={hasError ? 'rgb(239 68 68)' : 'inherit'}
          />
        </div>
      )
    }

    return <WeatherView data={response} />
  }

  // TODO : Remove this when we have a better solution for the issue
  React.useEffect(() => {
    setLoading(true)
    getData()
      .then((response) => setResponse(response))
      .finally(() => setLoading(false))
  }, [retry])

  React.useEffect(() => {
    if (response?.ok === 0) {
      toast.error('Konum izni alınamadı!')
    }
  }, [response])

  return (
    <div className="h-full py-3">
      <Card
        variant="bordered"
        css={{
          w: 'auto',
          h: '100%'
        }}
        className="flex items-start justify-center select-none cursor-pointer"
        isPressable
        isHoverable
      >
        <View />
      </Card>
    </div>
  )
}

export default WeatherService
