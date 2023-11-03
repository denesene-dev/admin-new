import {Fragment, useState} from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor, TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import {dotnetFetcher} from "@/utils";
import Container from '@/components/layout/content'
import Head from 'next/head'
import {Badge} from "@nextui-org/react";
import {
  arrayMove,
  SortableContext, sortableKeyboardCoordinates, useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function Item(props) {
  const {id} = props;
  return <div>{id}</div>
}

function SortableItem(props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition
  } = useSortable({id: props.id});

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

function Draggable(props) {
  const {attributes, listeners, setNodeRef, transform} = useDraggable({
    id: props.id
  });
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`
  } : undefined;

  return (
    <button ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {props.children}
    </button>
  )
}

function Droppable({ id, items }) {
  const {setNodeRef} = useDroppable({
    id
  });

  return (
      <SortableContext id={id} items={items} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef}>
          {items.map((id) => (
              <SortableItem key={id} id={id} />
          ))}
        </div>
      </SortableContext>
  )
}

export default function RoleDefs({ data }) {
  const [items, setItems] = useState({
    root: ["1", "2", "3"],
    container1: ["4", "5", "6"],
    container2: ["7", "8", "9"],
    container3: []
  });
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
      useSensor(PointerSensor),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates
      }),
      useSensor(TouchSensor)
  );

  const { internalUsers, externalUsers, roles } = data;
  const allUsers = [...internalUsers, ...externalUsers];

  return (
      <Fragment>
        <Container title="Roller">
          <Head>
            <title>Roller | Admin Paneli</title>
          </Head>

          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <section className="flex flex-wrap gap-x-3 gap-y-2">
              {allUsers.map(user => (
                  <Draggable key={user.UserId} id={user.UserId}>
                    <Badge color={internalUsers.some(u => u.UserId === user.UserId) ? "secondary" : "warning"} size="lg" variant="flat">
                      {user.Name}
                    </Badge>
                  </Draggable>
              ))}
            </section>
          </DndContext>
        </Container>
      </Fragment>
  );

  function findContainer(id) {
    if (id in items) {
      return id;
    }

    return Object.keys(items).find(key => items[key].includes(id));
  }

  function handleDragStart(event) {
    const {active} = event;
    const {id} = active;

    setActiveId(id);
  }

  function handleDragOver(event) {
    const {active, over, draggingRect} = event;
    const {id} = active;
    const {id: overId} = over;
    
    // Find the containers
    const activeContainer = findContainer(id);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setItems(prev => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];

      // Find the indexes for the items
      const activeIndex = activeItems.indexOf(id);
      const overIndex = overItems.indexOf(overId);

      let newIndex;
      if (overId in prev) {
        // We're at the root of a container
        newIndex = overItems.length + 1;
      } else {
        const isBelowLastItem =
            over &&
            overIndex === overItems.length - 1 &&
            draggingRect.offsetTop > over.rect.offsetTop + over.rect.height;

        const modifier = isBelowLastItem ? 1 : 0;
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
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
      };
    });
  }

  function handleDragEnd(event) {
    const {over, active} = event;
    const {id} = active;
    const {id: overId} = over;

    const activeContainer = findContainer(id);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer !== overContainer) {
      return;
    }

    const activeIndex = items[activeContainer].indexOf(active.id);
    const overIndex = items[overContainer].indexOf(overId);

    if (activeIndex !== overIndex) {
      setItems(items => ({
        ...items,
        [overContainer]: arrayMove(items[overContainer], activeIndex, overIndex)
      }));
    }

    setActiveId(null);
  }
}

export async function getServerSideProps() {
  try {
    const {data} = await dotnetFetcher.get("/getRolesData");
    return { props:  { data } }
  } catch (error) {
    return {notFound: true}
  }
}