import { Text } from '@nextui-org/react'

export default function RevisionInfo({ info }) {
  const { creation, update } = info

  return (
    <div className="grid grid-cols-2 gap-3">
      <p>
        <div>
          <p className="text-center font-semibold border-b border-solid rounded-xl text-[#7408a6] border-[#7408a6]">
            Potansiyel Müşteri Kayıt
          </p>
          <p className="text-center py-2">
            {
              <p className="text-center py-2 text-[#7408a6]">
                {new Date(creation.time).toLocaleString('tr-TR')}
              </p>
            }
          </p>
        </div>
      </p>
      <p>
        <div>
          <p className="text-center font-semibold border-b border-solid rounded-xl text-[#7408a6] border-[#7408a6]">
            Potansiyel Müşteri Kayıt
          </p>
          <p className="text-center py-2">
            {
              <p className="text-center py-2 text-[#7408a6]">
                {new Date(update?.time).toLocaleString('tr-TR')}
              </p>
            }
          </p>
        </div>
      </p>
    </div>
  )
}
