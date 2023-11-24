// * Utilities
import { dotnetFetcher } from '@/utils'
import { useState } from 'react'

// * Components
import LayoutContainer from '@/components/layout/content'
import { Button } from '@nextui-org/react'

// * Icons
import { AiOutlineUsergroupAdd } from 'react-icons/ai'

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

export default function AdminGroups({ data }) {
  const [items, setItems] = useState({
    root: [],
    container1: [1],
    container2: [2, 3]
  })
  const [activeId, setActiveId] = useState()

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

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

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <Droppable id="root" items={items.root} />
        <Droppable id="container1" items={items.container1} />
        <Droppable id="container2" items={items.container2} />

        <DragOverlay>
          {activeId ? (
            <div className="opacity-60">
              <Item id={activeId} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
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
  const { data } = await dotnetFetcher.get('/getAdminGroups')
  return { props: { data } }
}

/* Dnd Kit */

function Droppable({ id, items }) {
  const { setNodeRef } = useDroppable({ id })

  return (
    <SortableContext
      id={id}
      items={items}
      strategy={verticalListSortingStrategy}
    >
      <div ref={setNodeRef} className="border p-3 rounded-lg border-solid">
        {items.length > 0 ? (
          <>
            {items.map((_id) => (
              <SortableItem id={_id} key={_id} />
            ))}
          </>
        ) : (
          <>
            <span>No Item Found.</span>
          </>
        )}
      </div>
    </SortableContext>
  )
}

function SortableItem({ id }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Item id={id} />
    </div>
  )
}

function Item({ id }) {
  return (
    <div className="draggable-grid-item bg-white dark:bg-white/10 rounded-3xl select-none w-full shadow-inner font-semibold flex items-center justify-between my-4 py-3 px-5">
      Item[{id}]
    </div>
  )
}
