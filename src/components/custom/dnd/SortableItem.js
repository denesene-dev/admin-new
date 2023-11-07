import React, { useContext } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { UsersContext } from '@/pages/dnsn/rol-tanimlari'
import { Badge } from '@nextui-org/react'

export function Item(props) {
  const { id } = props

  const users = useContext(UsersContext)
  const { Name } = users.all.find((user) => user.UserId === id) ?? {}
  const [inUsers] = users.partial

  const isInUser = inUsers.some((u) => u.UserId === id)

  return (
    <div className="draggable-grid-item bg-white dark:bg-white/10 rounded-3xl select-none w-full shadow-inner font-semibold flex items-center justify-between my-4 py-3 px-5">
      {Name}

      <Badge
        isSquared
        color={isInUser ? 'secondary' : 'warning'}
        variant="flat"
        className="ml-5"
      >
        {isInUser ? 'Admin' : 'Müşteri'}
      </Badge>
    </div>
  )
}

export default function SortableItem(props) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: props.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Item id={props.id} />
    </div>
  )
}
