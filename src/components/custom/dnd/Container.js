import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

import SortableItem from './SortableItem'
import Image from 'next/image'
import { Text } from '@nextui-org/react'

export default function Container(props) {
  const { id, items } = props

  const { setNodeRef } = useDroppable({
    id
  })

  return (
    <SortableContext
      id={id}
      items={items}
      strategy={verticalListSortingStrategy}
    >
      <div
        ref={setNodeRef}
        className={`${
          id === 'root'
            ? 'flex gap-x-2.5 gap-y-1.5 flex-wrap items-no-margin'
            : ''
        } shadow-xl rounded-xl p-5 container-gradient-${
          id !== 'root' ? 'blue' : 'orange'
        }`}
      >
        {items.length > 0 ? (
          items.map((id) => <SortableItem key={id} id={id} />)
        ) : (
          <div className="w-full text-center text-sm font-bold p-4 border-dashed  text-slate-700 border-slate-700 border-2 bg-white/50 dark:bg-white/20 dark:text-slate-900 rounded-2xl">
            {id === 'root' ? (
              <div className="flex items-center justify-center gap-2">
                <Image
                  width={135}
                  height={135}
                  alt="illustration"
                  src="/images/youareallset.svg"
                />

                <Text className="max-w-sm leading-7" h4>
                  Tüm kullanıcılarınızın rol yetkilendirilmesini tamamladınız!
                </Text>
              </div>
            ) : (
              'Bu role atanmış herhangi bir kullanıcı bulunmamaktadır!'
            )}
          </div>
        )}
      </div>
    </SortableContext>
  )
}
