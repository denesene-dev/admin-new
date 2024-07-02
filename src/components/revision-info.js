import { Text } from '@nextui-org/react'

export default function RevisionInfo({ info }) {
  const { creation, update } = info

  return (
    <div className="py-4 mt-4">
      <Text h6>
        Kart kayıt bilgisi: {new Date(creation.time).toLocaleString('tr-TR')} -{' '}
        {creation.user}
      </Text>

      {update && (
        <Text h6>
          Kart son güncelleme bilgisi:{' '}
          {new Date(update.time).toLocaleString('tr-TR')} - {update.user}
        </Text>
      )}
    </div>
  )
}
