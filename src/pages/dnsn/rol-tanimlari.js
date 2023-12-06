import React, { createContext, useState } from 'react'

import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'

import s from '@/styles/table.module.css'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import LayoutContainer from '@/components/layout/content'

import Head from 'next/head'
import Container from '@/components/custom/dnd/Container'
import { Item } from '@/components/custom/dnd/SortableItem'
import { dotnetFetcher } from '@/utils'
import {
  Text,
  Tooltip,
  Badge,
  Button,
  Modal,
  Input,
  Textarea
} from '@nextui-org/react'
import { TbInfoCircle, TbTrash } from 'react-icons/tb'
import { FaTheaterMasks } from 'react-icons/fa'
import { FiSave, FiEdit2 } from 'react-icons/fi'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { toast } from 'react-toastify'
import { useRouter } from 'next/router'

export const UsersContext = createContext(null)

const DROPPABLE_PREFIX = 'droppable'

export default function RoleDefs({ data, result }) {
  const [items, setItems] = useState({
    root: [],
    ...result
  })
  const [activeId, setActiveId] = useState()
  const [arVisible, setARVisible] = useState(false)
  const [uVisible, setUVisible] = useState(false)
  const router = useRouter()

  const closeARHandler = () => {
    setARVisible(false)
    setUVisible(false)
    setURName('')
    setURDesc('')
  }

  const [rName, setRName] = useState('')
  const [urName, setURName] = useState('')
  const [rDesc, setRDesc] = useState('')
  const [urDesc, setURDesc] = useState('')
  const [roleId, setRoleId] = useState(null)

  const rPayload = {
    RoleName: rName,
    RoleDescription: rDesc
  }

  const urPayload = {
    RoleName: urName,
    RoleDescription: urDesc
  }

  const addRole = async () => {
    try {
      await dotnetFetcher.post(`/AddRole`, rPayload)
      toast.success('Rol başarıyla eklendi!')
      window.location.reload()
    } catch (err) {
      toast.error('Rol oluşturulamadı!')
    }
  }

  const updateRole = async () => {
    try {
      await dotnetFetcher.put(`/UpdateRole/${roleId}`, urPayload)
      toast.success('Rol başarıyla güncellendi!')
      window.location.reload()
    } catch (err) {
      toast.error('Rol güncellenemedi!')
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )
  const { externalUsers, internalUsers, roles } = data

  return (
    <LayoutContainer
      title="Roller"
      endContent={
        <Button flat color="secondary" onClick={() => setARVisible(true)}>
          <FaTheaterMasks className="mr-3" size={20} />
          Rol Ekle
        </Button>
      }
    >
      <Head>
        <title>Roller | DNSN Admin Paneli</title>
      </Head>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={uVisible}
        onClose={closeARHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Rol Düzenle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Rol Adı"
            placeholder="Rol Adı"
            value={urName}
            onChange={(e) => setURName(e.target.value)}
          />
          <Textarea
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Rol Açıklaması"
            placeholder="Rol Açıklaması"
            value={urDesc}
            onChange={(e) => setURDesc(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button flat color="secondary" onClick={updateRole}>
              <FiEdit2 className="mr-2" />
              DÜZENLE
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={arVisible}
        onClose={closeARHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Rol Ekle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Rol Adı"
            placeholder="Rol Adı"
            value={rName}
            onChange={(e) => setRName(e.target.value)}
          />
          <Textarea
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Rol Açıklaması"
            placeholder="Rol Açıklaması"
            value={rDesc}
            onChange={(e) => setRDesc(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button flat color="secondary" onClick={addRole}>
              <FiSave className="mr-2" />
              KAYDET
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <UsersContext.Provider
        value={{
          all: [...internalUsers, ...externalUsers],
          partial: [internalUsers, externalUsers],
          state: [items, setItems]
        }}
      >
        <div className="flex flex-col gap-10">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div>
              <div className="grid xl:grid-cols-2 gap-8 mb-10">
                <div className="px-6">
                  <Text h3>DNSN Rol Tanımları</Text>
                  <Text>
                    DNSN Rol Tanımlamaları a.dnsn.com.tr içerisinde bulunan
                    kullanıcıların hangi sayfalara erişebileceğini ve bu
                    kullanıcıların yetkilerini belirlemek için
                    oluşturulmuştur.Atanmamış Kullanıcılar yetkilendirilmemiş
                    kullanıcılardır. Kullanıcıların yanında bulunan{' '}
                    <Badge isSquared color="secondary" variant="flat">
                      Admin
                    </Badge>{' '}
                    ve{' '}
                    <Badge isSquared color="warning" variant="flat">
                      Müşteri
                    </Badge>{' '}
                    kullanıcıların Admin Kullanıcısı veya Müşteri Kullanıcısı
                    olduğunu belirtir. Kullanıcıları bir gruptan ötekine sürükle
                    bırak yaparak yetkilerini arttırıp azaltabilirsiniz.
                  </Text>
                  <Text className="text-sm text-gray-400 font-semibold">
                    &#8226; Sürükle bırak yapıldıktan sonra biten her işlem
                    veritabanında otomatik olarak işlenir ve yetkilendirme
                    yapılır.
                  </Text>
                </div>
                <div className="p-4">
                  <Text className="mb-3" h3>
                    Atanmamış Kullanıcılar
                  </Text>

                  <Container
                    id="root"
                    items={items.root}
                    context={UsersContext}
                  />
                </div>
              </div>

              <ResponsiveMasonry
                columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3, 1200: 4 }}
              >
                <Masonry>
                  {Object.entries(items).map(([id, items]) => {
                    const roleId = Number(id[id.length - 1])
                    const { RoleId, RoleName, RoleDescription } =
                      roles.find(({ RoleId }) => RoleId === roleId) ?? {}

                    if (id === 'root') return

                    return (
                      <div className="p-4" key={id}>
                        <div className="flex justify-between gap-2 items-center mb-4">
                          <Text className="w-full mb-0" h3>
                            {RoleName}
                          </Text>

                          <div className="grid grid-cols-3 items-center gap-1">
                            <Tooltip
                              content={RoleDescription}
                              color="secondary"
                            >
                              <TbInfoCircle
                                className={`hover:text-[#7408a6] hover:scale-125 transition-all ${s['scale-onhover']}`}
                                size={21}
                              />
                            </Tooltip>
                            <Tooltip content="Düzenle" color="success">
                              <FiEdit2
                                className={`hover:text-green-500 hover:scale-125 transition-all ${s['scale-onhover']}`}
                                size={19}
                                onClick={() => {
                                  setRoleId(RoleId)
                                  setURName(RoleName)
                                  setURDesc(RoleDescription)
                                  setUVisible(true)
                                }}
                              />
                            </Tooltip>
                            <Tooltip content="Kaldır" color="error">
                              <TbTrash
                                className={`hover:text-red-500 hover:scale-125 transition-all ${s['scale-onhover']}`}
                                size={20}
                                onClick={async () => {
                                  try {
                                    await dotnetFetcher.delete(
                                      '/auth/role/' + roleId
                                    )
                                    toast.success('Başarıyla silindi!')
                                    router.reload()
                                  } catch (error) {
                                    toast.error('Başarısız')
                                  }
                                }}
                              />
                            </Tooltip>
                          </div>
                        </div>
                        <Container
                          id={id}
                          items={items}
                          context={UsersContext}
                        />
                      </div>
                    )
                  })}
                </Masonry>
              </ResponsiveMasonry>
            </div>

            <DragOverlay>
              {activeId ? (
                <div className="opacity-60">
                  <Item id={activeId} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </UsersContext.Provider>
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

    /**
     * This func returns a group id of the container by
     *
     * @param {string} full
     * @returns {string} gid
     */
    const getGid = (full) => {
      if (typeof full !== 'string')
        console.error('Please make sure that the `full` param is a string')
      return Number(full.slice(DROPPABLE_PREFIX.length))
    }

    const payload = {
      uid: activeId,
      roleId: getGid(overContainer)
    }

    const isAdminUser = data.internalUsers.some((o) => o.UserId === activeId)

    dotnetFetcher
      .put(`/auth/Update${isAdminUser ? 'Admin' : 'Customer'}UserRole`, payload)
      .then(({ status }) => {
        if (status !== 200) {
          toast.error('Kullanıcı rolü güncellenemedi.')
        }
      })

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
  try {
    const { data } = await dotnetFetcher.get('/getRolesData')

    const { externalUsers, internalUsers, roles } = data

    const groupedUsers = {}
    const nullRoleIdUsers = []

    ;[...internalUsers, ...externalUsers].forEach((user) => {
      const roleId = user.RoleId
      if (roleId === null) {
        nullRoleIdUsers.push(user.UserId)
      } else {
        if (!groupedUsers[roleId]) {
          groupedUsers[roleId] = []
        }
        groupedUsers[roleId].push(user.UserId)
      }
    })

    const allRoleIds = roles.map((role) => role.RoleId)

    const result = {}
    allRoleIds.forEach((roleId) => {
      result[`${DROPPABLE_PREFIX}${roleId}`] = groupedUsers[roleId] || []
    })
    result['root'] = nullRoleIdUsers

    return { props: { result, data } }
  } catch (error) {
    console.log(error)
    return {
      notFound: true
    }
  }
}
