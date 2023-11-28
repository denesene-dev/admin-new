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

const DROPPABLE_PREFIX = 'droppable'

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
      title="Admin Grupları"
      endContent={
        <Button flat color="secondary">
          <AiOutlineUsergroupAdd className="mr-2" size={22} />
          Grup Oluştur
        </Button>
      }
    >
      <Head>
        <title>Admin Grupları | DNSN Admin</title>
      </Head>

      <PageContext.Provider value={contextValues}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <section className="mb-4 grid grid-cols-2 gap-8">
            <div>
              <Text h3>Admin Kullanıcıları</Text>
              <Droppable id="users" items={items?.users} />
            </div>
            <div>
              <Text h3 className="text-[#7408a6]">
                DNSN Admin Grupları
              </Text>
              <Text>
                DNSN Admin Grupları ekranı,{' '}
                <span className="text-[#7408a6] underline font-semibold">
                  a.dnsn.com.tr
                </span>{' '}
                içerisinde bulunan Admin Kullanıcılarının hangi gruplara dahil
                olacağını belirlemek ve bu gruplar aracılığıyla rollenip hangi
                sayfalara erişebileceğini belirlemeniz için oluşturulmuş bir
                ekrandır.
              </Text>
            </div>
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

    const overContainerItems = items[overContainer]

    const { value: activeItemUserId } = tempIds.find((o) => o.id === activeId)

    const overContainerUserIDs = overContainerItems.map((item) => {
      const { value } = tempIds.find((o) => o.id === item)
      return value
    })

    const isAssignedBefore = overContainerUserIDs.includes(activeItemUserId)

    if (isAssignedBefore) {
      return
    }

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

      /**
       * This func returns a group id of the container by
       *
       * @param {string} full
       * @returns {string} gid
       */
      const getGid = (full) => {
        if (typeof full !== 'string')
          console.error('Please make sure that the `full` param is a string')
        return Number(full.slice(DROPPABLE_PREFIX.length + 1))
      }

      const activeContainerGid = getGid(activeContainer)

      const payload = {
        uid: activeItemUserId,
        to: getGid(overContainer)
      }

      if (activeContainerGid > 0) {
        payload.from = activeContainerGid
      }

      dotnetFetcher
        .post('/auth/AdminGroupManagement', payload)
        .then(({ data }) => {
          if (data.status === 200) {
            console.log(
              '%200-POST-AdminGroupManagement',
              'color:green;font-size:20px;'
            )
          } else {
            console.log(
              '%200-POST-AdminGroupManagement',
              'color:red;font-size:20px;'
            )
          }
        })

      let baseDiff = {
        ...prev,
        [overContainer]: [
          ...prev[overContainer].slice(0, newIndex),
          items[activeContainer][activeIndex],
          ...prev[overContainer].slice(newIndex, prev[overContainer].length)
        ]
      }

      if (activeContainer === 'users') {
        const genId = nanoid()

        setTempIds((prev) => [
          ...prev,
          {
            id: genId,
            value: activeItemUserId
          }
        ])

        return {
          ...baseDiff,
          [activeContainer]: [
            ...prev[activeContainer].filter((item) => item !== active.id),
            genId
          ]
        }
      }

      return {
        ...baseDiff,
        [activeContainer]: [
          ...prev[activeContainer].filter((item) => item !== active.id)
        ]
      }
    })
  }

  function handleDragEnd(event) {
    const { active, over } = event
    const { id } = active
    const { id: overId } = over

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
  const { data: groups } = await dotnetFetcher.get('/GetAdminGroups')
  const { data: users } = await dotnetFetcher.get('/GetAdmins')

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
      if (Array.isArray(GroupIds) && GroupIds.includes(GroupId)) {
        const asGenId = nanoid()
        uniqueIDs.push({ id: asGenId, value: UserId })
        assignedUsers.push(asGenId)
      }
    })

    result[`${DROPPABLE_PREFIX}-${GroupId}`] = assignedUsers
  }

  return {
    props: { result, ctxVal: { uniqueIDs, users, groups } }
  }
}

const GroupContainer = ({ id, items }) => {
  const { groups } = useContext(PageContext)

  const { GroupName, GroupDescription } = groups.find(
    (group) => id === `${DROPPABLE_PREFIX}-${group.GroupId}`
  )

  return (
    <Fragment>
      <div className="flex items-center justify-between mb-3">
        <Text h4>{GroupName}</Text>
        <div className="flex items-center">
          <Text p className="mr-2 whitespace-nowrap" size="$sm">
            Grup Açıklaması:
          </Text>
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
    id !== 'users' ? 'container-gradient-admin' : 'container-gradient-orange'

  let styles = 'p-3 rounded-xl'

  if (id === 'users') {
    styles += ' flex flex-wrap gap-x-4'
  }

  styles += ' ' + gradient

  const warnText =
    id === 'users'
      ? 'Atanacak kullanıcı bulunamadı.'
      : 'Bu gruba atanmış herhangi bir kullanıcı bulunmamaktadır.'

  const { GroupId } =
    groups.find((group) => id === `${DROPPABLE_PREFIX}-${group.GroupId}`) ?? {}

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
          <div className="text-center border-2 border-dashed border-white rounded-xl p-4 font-semibold text-white text-sm">
            {warnText}
          </div>
        )}
      </div>
    </SortableContext>
  )
}

function RemoveUserButton({ id, groupId }) {
  const { tempIds, items } = useContext(PageContext)

  const [_, __] = tempIds
  const [, $$] = items

  const handleClick = async () => {
    // make an async call
    const { value: userId } = _.find((o) => o.id === id)
    console.log(`Removed user #${userId} from group #${groupId}`)

    const payload = {
      uid: userId,
      gid: groupId
    }

    const { status } = await dotnetFetcher.put(
      '/auth/revokeUserPermission',
      payload
    )

    if (status === 200) {
      console.log(
        '%200-DELETE-AdminGroupManagement',
        'color:green;font-size:20px;'
      )
    } else {
      console.log(
        '%400-DELETE-AdminGroupManagement',
        'color:red;font-size:20px;'
      )
    }

    // and finally..
    $$(`${DROPPABLE_PREFIX}-${groupId}`, 'remove', [id])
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
  const { FullName } = users.find((u) => u.UserId === userID)

  return (
    <div
      title={id}
      className="draggable-grid-item bg-white dark:bg-white/10 rounded-3xl select-none w-full shadow-inner font-semibold flex items-center justify-between my-4 py-3 px-5"
    >
      {limitString(FullName, 20)}
    </div>
  )
}
