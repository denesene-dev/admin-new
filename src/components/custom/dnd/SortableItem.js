import React, { useContext } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { UsersContext } from '@/pages/dnsn/rol-tanimlari'
import { Badge, Tooltip } from '@nextui-org/react'
import { TbX } from 'react-icons/tb'
import { dotnetFetcher } from '@/utils'
import { toast } from 'react-toastify'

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

  const { state: ctxState, partial } = useContext(UsersContext)

  const [state, setState] = ctxState
  const [adminUsers] = partial

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    flex: 1
  }

  const isAssigned = !state.root.includes(props.id)

  async function handleClick() {
    try {
      const isAdminUser = adminUsers.some((u) => u.UserId === props.id)
      const reqEndpoint = `Update${isAdminUser ? 'Admin' : 'Customer'}UserRole`

      await dotnetFetcher.put('/auth/' + reqEndpoint, {
        uid: props.id,
        roleId: 0
      })

      const move = Object.entries(state).reduce((acc, [key, val]) => {
        if (key === 'root') {
          acc['root'] = [...val, props.id]
        } else {
          acc[key] = val.filter((id) => id !== props.id)
        }
        return acc
      }, {})

      setState(move)
    } catch (err) {
      console.error(err)
      toast.error('Başarısız!')
    }
  }

  return (
    <div className="flex items-center justify-between px-1 gap-3">
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <Item id={props.id} />
      </div>

      {isAssigned && (
        <Tooltip content="Gruptan Çıkar" color="error">
          <button
            type="button"
            onClick={handleClick}
            className="bg-red-100 transition-colors hover:border-slate-400 duration-200  inline-flex items-center justify-center min-w-[32px] w-[32px] h-[32px] rounded-full"
          >
            <TbX color="red" />
          </button>
        </Tooltip>
      )}
    </div>
  )
}
