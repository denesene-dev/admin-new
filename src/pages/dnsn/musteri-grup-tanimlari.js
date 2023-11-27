// * Utilities
import { dotnetFetcher, limitString } from '@/utils'
import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useState
} from 'react'

// * Components
import LayoutContainer from '@/components/layout/content'
import { Button, Text, Tooltip } from '@nextui-org/react'

// * Icons
import { AiOutlineUsergroupAdd } from 'react-icons/ai'
import { TbInfoCircle, TbX } from 'react-icons/tb'

// * Dnd-Kit
import {
  useDroppable,
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import Head from 'next/head'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { nanoid } from 'nanoid'

const PageContext = createContext(null)

export default function AdminGroups({ result, ctxVal }) {
  const [items, setItems] = useState(result ?? {})
  const [activeId, setActiveId] = useState()
  const [tempIds, setTempIds] = useState(ctxVal?.uniqueIDs)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  const genCtxVal = useCallback(() => {
    let ref = { ...ctxVal }
    delete ref.uniqueIDs

    const manipulateItems = (arrayName, action, elements) => {
      setItems((prevData) => {
        const newData = { ...prevData }
        if (action === 'add') {
          newData[arrayName] = [...newData[arrayName], ...elements]
        } else if (action === 'remove') {
          newData[arrayName] = newData[arrayName].filter(
            (item) => !elements.includes(item)
          )
        }
        return newData
      })
    }

    const delTempId = ($$id) => {
      if (tempIds.some((o) => o.id === $$id)) {
        const delIt = tempIds.filter((o) => o.id !== $$id)
        setTempIds(delIt)
      }
    }

    ref.items = [items, manipulateItems]
    ref.tempIds = [tempIds, delTempId]
    return ref
  }, [items, ctxVal])

  const getDroppables = useCallback(() => {
    let itemsRef = { ...items }
    delete itemsRef.users
    return itemsRef
  }, [items])

  const droppables = Object.entries(getDroppables())
  const contextValues = genCtxVal()

  return (
    <LayoutContainer
      title="Müşteri Grupları"
      endContent={
        <Button flat color="secondary">
          <AiOutlineUsergroupAdd className="mr-2" size={22} />
          Grup Oluştur
        </Button>
      }
    >
      <Head>
        <title>Müşteri Grupları | DNSN Admin</title>
      </Head>

      <PageContext.Provider value={contextValues}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <section className="mb-4">
            <Text h3>Müşteri Kullanıcıları</Text>
            <Droppable id="users" items={items?.users} />
          </section>

          <ResponsiveMasonry
            columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3, 1200: 4 }}
          >
            <Masonry>
              {droppables.map(([key, val], idx) => (
                <div id={key} className="p-4" key={idx}>
                  <GroupContainer id={key} items={val} />
                </div>
              ))}
            </Masonry>
          </ResponsiveMasonry>

          <DragOverlay>
            {activeId ? (
              <div className="opacity-60">
                <Item id={activeId} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </PageContext.Provider>
    </LayoutContainer>
  )

  function findContainer(id) {
    if (id in items) {
      return id
    }

    return Object.keys(items).find((key) => items[key].includes(id))
  }

  function handleDragStart(event) {
    const { active } = event
    const { id } = active

    setActiveId(id)
  }

  function handleDragOver(event) {
    const { active, over, draggingRect } = event
    const { id } = active
    const { id: overId } = over

    // Find the containers
    const activeContainer = findContainer(id)
    const overContainer = findContainer(overId)

    if (
      !activeContainer ||
      !overContainer ||
      activeContainer === overContainer
    ) {
      return
    }

    setItems((prev) => {
      const activeItems = prev[activeContainer]
      const overItems = prev[overContainer]

      // Find the indexes for the items
      const activeIndex = activeItems.indexOf(id)
      const overIndex = overItems.indexOf(overId)

      let newIndex
      if (overId in prev) {
        // We're at the root droppable of a container
        newIndex = overItems.length + 1
      } else {
        const isBelowLastItem =
          over &&
          overIndex === overItems.length - 1 &&
          draggingRect?.offsetTop > over.rect.offsetTop + over.rect.height

        const modifier = isBelowLastItem ? 1 : 0

        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1
      }

      return {
        ...prev,
        [activeContainer]: [
          ...prev[activeContainer].filter((item) => item !== active.id)
        ],
        [overContainer]: [
          ...prev[overContainer].slice(0, newIndex),
          items[activeContainer][activeIndex],
          ...prev[overContainer].slice(newIndex, prev[overContainer].length)
        ]
      }
    })
  }

  function handleDragEnd(event) {
    const { active, over } = event
    const { id } = active
    const { id: overId } = over

    //const { users } = ctxVal.users ?? {}

    const activeContainer = findContainer(id)
    const overContainer = findContainer(overId)

    if (
      !activeContainer ||
      !overContainer ||
      activeContainer !== overContainer
    ) {
      return
    }

    const activeIndex = items[activeContainer].indexOf(active.id)
    const overIndex = items[overContainer].indexOf(overId)

    /* const where = active.data.current.sortable.containerId
    const destinationItems = items[where].filter((_id) => _id !== overId)

    const destUserItemVals = destinationItems.map((item) => {
      console.log(item)
      const { value } = tempIds.find((o) => o.id === item)
      return value
    })

    console.log(destUserItemVals) */

    if (activeIndex !== overIndex) {
      setItems((items) => ({
        ...items,
        [overContainer]: arrayMove(items[overContainer], activeIndex, overIndex)
      }))
    }

    setActiveId(null)
  }
}

export async function getServerSideProps() {
  const { data: groups } = await dotnetFetcher.get('/GetCustomerGroups')
  const { data: users } = await dotnetFetcher.get('/GetCustomerUsers')

  let result = {},
    uniqueIDs = []

  result.users = users.map(({ UserId }) => {
    const genId = nanoid()
    uniqueIDs.push({ id: genId, value: UserId })
    return genId
  })

  const Users = users.map(({ GroupIds: gid, ...others }) => ({
    ...others,
    GroupIds: typeof gid !== 'string' ? [] : JSON.parse(gid)
  }))

  for (const { GroupId } of groups) {
    let assignedUsers = []

    Users.map(({ GroupIds, UserId }) => {
      if (GroupIds.includes(GroupId)) {
        const asGenId = nanoid()
        uniqueIDs.push({ id: asGenId, value: UserId })
        assignedUsers.push(asGenId)
      }
    })

    result[`droppable-${GroupId}`] = assignedUsers
  }

  return {
    props: { result, ctxVal: { uniqueIDs, users, groups } }
  }
}

const GroupContainer = ({ id, items }) => {
  const { groups } = useContext(PageContext)

  const { GroupName, GroupDescription } = groups.find(
    (group) => id === `droppable-${group.GroupId}`
  )

  return (
    <Fragment>
      <div className="flex items-center justify-between mb-3">
        <Text h4>{GroupName}</Text>
        <div className="flex items-center">
          <p className="mr-2">Grup Açıklaması:</p>
          <Tooltip content={GroupDescription} color="secondary">
            <TbInfoCircle className="hover:text-[#7408a6] go" size={22} />
          </Tooltip>
        </div>
      </div>

      <Droppable id={id} items={items} />
    </Fragment>
  )
}

/* Dnd Kit */

function Droppable({ id, items }) {
  const { setNodeRef } = useDroppable({ id })
  const { groups } = useContext(PageContext)

  const gradient =
    id !== 'users' ? 'container-gradient-customer' : 'container-gradient-yellow'

  let styles = 'p-3 rounded-xl'

  if (id === 'users') {
    styles += ' flex flex-wrap gap-x-4'
  }

  styles += ' ' + gradient

  const { GroupId } =
    groups.find((group) => id === `droppable-${group.GroupId}`) ?? {}

  return (
    <SortableContext
      id={id}
      items={items}
      strategy={verticalListSortingStrategy}
    >
      <div ref={setNodeRef} className={styles}>
        {items.length > 0 ? (
          <>
            {items.map((_id, i) => (
              <SortableItem id={_id} key={i} gid={GroupId} />
            ))}
          </>
        ) : (
          <>
            <div className="text-center border-2 border-dashed border-white rounded-xl p-4 font-semibold text-white">
              Bu gruba atanmış herhangi bir kullanıcı bulunmamaktadır.
            </div>
          </>
        )}
      </div>
    </SortableContext>
  )
}

function RemoveUserButton({ id, groupId }) {
  const { tempIds, items } = useContext(PageContext)

  const [_, __] = tempIds
  const [$, $$] = items

  const handleClick = async () => {
    // make an async call
    const { value: userId } = _.find((o) => o.id === id)
    console.log(`Removed user #${userId} from group #${groupId}`)

    // and finally..
    $$(`droppable-${groupId}`, 'remove', [id])
    __(id)
  }

  return (
    <Tooltip content="Gruptan Çıkar" color="error">
      <button
        type="button"
        onClick={handleClick}
        className="bg-white transition-colors hover:border-slate-400 duration-200  inline-flex items-center justify-center min-w-[32px] w-[32px] h-[32px] rounded-full"
      >
        <TbX color="red" />
      </button>
    </Tooltip>
  )
}

function SortableItem({ id, gid }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id })

  const items = useContext(PageContext)?.items[0]

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    flex: 1
  }

  function findKeyById(id) {
    for (const key in items) {
      if (Array.isArray(items[key]) && items[key].includes(id)) {
        return key
      }
    }
    return null
  }

  const isAssigned = findKeyById(id) !== 'users'

  return (
    <div className="flex items-center justify-between px-1 gap-3">
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <Item id={id} />
      </div>

      {isAssigned && <RemoveUserButton id={id} groupId={gid} />}
    </div>
  )
}

function Item({ id }) {
  const { tempIds, users } = useContext(PageContext)

  const { value: userID } = tempIds[0].find((o) => o.id === id)
  const { Name } = users.find((u) => u.UserId === userID)

  return (
    <div
      title={id}
      className="draggable-grid-item bg-white dark:bg-white/10 rounded-3xl select-none w-full shadow-inner font-semibold flex items-center justify-between my-4 py-3 px-5"
    >
      {limitString(Name, 20)}
    </div>
  )
}
