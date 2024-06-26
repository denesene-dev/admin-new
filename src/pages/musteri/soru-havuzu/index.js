import { useUserData } from '@/hooks/user'
import QuonBankClient from '@/utils/quonbank-ins'
import {
  Badge,
  Table,
  Text,
  Tooltip,
  useAsyncList,
  useCollator
} from '@nextui-org/react'
import { motion } from 'framer-motion'
import Head from 'next/head'
import Image from 'next/image'
import {
  MdArrowRightAlt,
  MdCategory,
  MdClose,
  MdEdit,
  MdHistory,
  MdOutlineManageHistory,
  MdOutlinePublishedWithChanges,
  MdStars,
  MdSupervisorAccount
} from 'react-icons/md'
import * as beachVacation from '@/lottie-animations/beach-vacation.json'
import * as emptyHistory from '@/lottie-animations/empty-history.json'
import dynamic from 'next/dynamic'
import { CircularProgress, Drawer, IconButton } from '@mui/material'
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineOppositeContent,
  TimelineSeparator,
  timelineOppositeContentClasses
} from '@mui/lab'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react'
import { IoMdSwitch } from 'react-icons/io'
import { TbCategoryMinus, TbCategoryPlus } from 'react-icons/tb'
import { FaArrowRight } from 'react-icons/fa'
import { limitString } from '@/utils'
import { SiGooglegemini } from 'react-icons/si'
import { useRouter } from 'next/router'

const Lottie = dynamic(() => import('react-lottie'), { ssr: false })

const MainContext = createContext({})

const historyBlockIcons = {
  QUESTION_TEXT_CHANGE: MdEdit,
  POINT_EARNING_TYPE_CHANGE: MdStars,
  STATUS_CHANGE: IoMdSwitch,
  CATEGORY_REMOVED: TbCategoryMinus,
  ADDED_CATEGORY: TbCategoryPlus,
  CATEGORY_CHANGE: MdCategory
}

const AnimatedElement = ({ children, delay, duration = 0.5 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration, delay }}
  >
    {children}
  </motion.div>
)

const DataTable = () => {
  const { showDrawer } = useContext(MainContext)
  const router = useRouter()

  const collator = useCollator({ numeric: true })
  const columns = [
    { name: 'Sıra Numarası', uid: 'QuestionId', allowsSorting: true },
    { name: 'Soru Başlığı', uid: 'QuestionText', allowsSorting: true },
    { name: 'Aktif/Pasif', uid: 'IsActive', allowsSorting: false },
    { name: 'Kategori', uid: 'CategoryText', allowsSorting: false },
    { name: 'Oluşturanın Adı', uid: 'CreatorName', allowsSorting: false },
    { name: 'Oluşturulma Tarihi', uid: 'CreatedAt', allowsSorting: false },
    { name: 'Aksiyonlar', uid: 'Actions', allowsSorting: false }
  ]
  async function load({ signal, cursor }) {
    // If no cursor is available, then we're loading the first page.
    // Otherwise, the cursor is the next URL to load, as returned from the previous page.
    const { data: results } = await QuonBankClient.get(
      cursor || '/getQuestions',
      {
        signal
      }
    )
    return {
      items: results.data,
      cursor: results.meta.nextPageUrl
    }
  }
  async function sort({ items, sortDescriptor }) {
    return {
      items: items.sort((a, b) => {
        let first = a[sortDescriptor.column]
        let second = b[sortDescriptor.column]
        let cmp = collator.compare(first, second)
        if (sortDescriptor.direction === 'descending') {
          cmp *= -1
        }
        return cmp
      })
    }
  }
  const list = useAsyncList({ load, sort })

  function renderCell(key, item) {
    let returnJsx = null
    const content = item[key]
    switch (key) {
      case 'IsActive':
        returnJsx = (
          <Badge
            color={item.IsActive ? 'secondary' : 'default'}
            className="ml-4 cursor-default"
            enableShadow
          >
            {item.IsActive ? 'Aktif' : 'Pasif'}
          </Badge>
        )
        break

      case 'CreatorName':
        returnJsx = (
          <Badge
            color={item.CreatorType === 1 ? 'secondary' : 'warning'}
            className="cursor-default"
          >
            <MdSupervisorAccount className="mr-2" /> {limitString(content, 10)}
          </Badge>
        )
        break

      case 'CreatedAt':
        returnJsx = new Date(content).toLocaleString('tr-TR')
        break

      case 'CategoryText':
        returnJsx = (
          <Badge color="primary" title={content} className="cursor-default">
            {item.CategoryCreatorType === 3 ? (
              <SiGooglegemini className="mr-1" />
            ) : null}
            {limitString(content, 14)}
          </Badge>
        )
        break

      case 'Actions':
        returnJsx = (
          <div className="h-[40px] w-auto inline-flex items-center gap-x-2 rounded-xl dark:bg-white/10">
            <Tooltip content="Tarihçeyi gör" color="secondary">
              <IconButton
                color="secondary"
                onClick={() => showDrawer(item.QuestionId)}
              >
                <MdOutlineManageHistory size={24} />
              </IconButton>
            </Tooltip>

            <Tooltip content="Soruya git" color="secondary">
              <IconButton
                color="secondary"
                onClick={() =>
                  router.push(`/musteri/soru-havuzu/soru-${item.QuestionId}`)
                }
              >
                <MdArrowRightAlt size={24} />
              </IconButton>
            </Tooltip>
          </div>
        )
        break

      default:
        returnJsx = content
        break
    }
    return returnJsx
  }

  return (
    <Table
      css={{ minWidth: '100%', height: 'calc($space$14 * 10)' }}
      sortDescriptor={list.sortDescriptor}
      onSortChange={list.sort}
      color="secondary"
      shadow={false}
      bordered
    >
      <Table.Header columns={columns}>
        {(column) => (
          <Table.Column key={column.uid} allowsSorting={column.allowsSorting}>
            {column.name}
          </Table.Column>
        )}
      </Table.Header>
      <Table.Body
        items={list.items}
        loadingState={list.loadingState}
        onLoadMore={list.loadMore}
      >
        {(item) => (
          <Table.Row key={item.QuestionId}>
            {(key) => <Table.Cell>{renderCell(key, item)}</Table.Cell>}
          </Table.Row>
        )}
      </Table.Body>
    </Table>
  )
}

function useQuestionChanges() {
  const [open, setOpen] = useState(false)
  const [id, setId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [history, setHistory] = useState([])

  const getHistory = useCallback(
    async (signal) => {
      try {
        setIsLoading(true)
        const { data } = await QuonBankClient.get(
          `/question/${id}/getHistory`,
          {
            signal
          }
        )
        setHistory(data)
        setIsLoading(false)
      } catch (e) {
        console.error(e)
      }
    },
    [id]
  )

  useEffect(() => {
    const abortController = new AbortController()

    if (id) {
      getHistory(abortController.signal)
    }

    return () => {
      abortController.abort()
    }
  }, [id])

  const showDrawer = (id) => {
    setId(id)
    setOpen(true)
  }

  const closeDrawer = () => {
    setId(null)
    setOpen(false)
  }

  const DrawerElem = () => (
    <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
      <div className="relative sm:w-[500px] px-8 sm:px-0">
        <IconButton
          className="absolute"
          style={{ top: 12, right: 12 }}
          onClick={closeDrawer}
        >
          <MdClose />
        </IconButton>
        {isLoading ? (
          <div className="h-screen grid place-items-center">
            <div className="inline-flex flex-col items-center justify-center gap-2">
              <CircularProgress color="secondary" />
              <Text className="opacity-90 tracking-tighter" h6>
                Lütfen bekleyin
              </Text>
            </div>
          </div>
        ) : (
          <>
            {!history.length ? (
              <div className="flex flex-col items-center justify-center mt-10">
                <Lottie
                  options={{ animationData: emptyHistory, loop: false }}
                  width={200}
                  height={200}
                />

                <Text h4>Soru değişikliği kaydı bulunamadı.</Text>
                <Text p>
                  Seçtiğiniz soruya ait herhangi bir düzenlemeye ulaşılamadı.
                </Text>
              </div>
            ) : (
              <>
                <Text
                  className="flex items-center gap-2 tracking-[-2px] p-4"
                  h3
                >
                  <MdOutlinePublishedWithChanges />
                  Düzenleme Geçmişi
                </Text>

                <Timeline
                  sx={{
                    [`& .${timelineOppositeContentClasses.root}`]: {
                      flex: 0.2
                    }
                  }}
                >
                  {history.map((row, index) => (
                    <TimelineItem key={index}>
                      <TimelineOppositeContent color="textSecondary" />
                      <TimelineSeparator>
                        <TimelineDot />
                        {history.length - 1 !== index ? (
                          <TimelineConnector />
                        ) : null}
                      </TimelineSeparator>
                      <TimelineContent className="cursor-default">
                        <div className="mb-2">
                          <Badge size="xs" color="success">
                            <MdHistory className="mr-2" />{' '}
                            <span className="capitalize">
                              {row.Fingerprint.TimeAgo}
                            </span>
                          </Badge>
                          <Badge
                            size="xs"
                            color={
                              row.Fingerprint.UpdaterType === 1
                                ? 'secondary'
                                : 'warning'
                            }
                          >
                            <MdSupervisorAccount className="mr-1" />{' '}
                            {row.Fingerprint.ChangeMadeBy}
                          </Badge>
                        </div>

                        {row.Blocks.map((actionBlock, key) => {
                          const ActionIcon =
                            historyBlockIcons[actionBlock.Action]
                          return (
                            <div key={key} className="mb-2 py-2">
                              <div className="flex items-center justify-start gap-x-2 mb-1">
                                <span className="bg-dnsn-purple/5 rounded-full p-1 inline-flex items-center justify-center">
                                  <ActionIcon
                                    size={18}
                                    height={18}
                                    className="text-dnsn-purple"
                                  />
                                </span>

                                <Text
                                  className="tracking-tighter mb-0 font-medium"
                                  h5
                                >
                                  {actionBlock.Entry}
                                </Text>
                              </div>

                              {actionBlock.Action ===
                                'QUESTION_TEXT_CHANGE' && (
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: actionBlock.HtmlDiff
                                  }}
                                  className="html-diff-block"
                                />
                              )}

                              {[
                                'POINT_EARNING_TYPE_CHANGE',
                                'STATUS_CHANGE'
                              ].includes(actionBlock.Action) && (
                                <div className="change-compare">
                                  <Text className="text-zinc-500" span>
                                    {actionBlock.Values.old}
                                  </Text>

                                  <FaArrowRight color="#444" />

                                  <Text className="text-black" span>
                                    {actionBlock.Values.new}
                                  </Text>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </TimelineContent>
                    </TimelineItem>
                  ))}
                </Timeline>
              </>
            )}
          </>
        )}
      </div>
    </Drawer>
  )

  return { showDrawer, DrawerElem }
}

export default function QuonBank() {
  const user = useUserData()
  const { DrawerElem, showDrawer } = useQuestionChanges()

  return (
    <>
      <Head>
        <title>Soru Havuzu - DNSN Admin</title>
      </Head>

      <DrawerElem />

      <MainContext.Provider value={{ showDrawer }}>
        <div className="relative p-4">
          <motion.div
            initial={{ opacity: 0.25, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="absolute top-[-280px] left-[-350px] z-10"
          >
            <Image
              src="/images/colorful-ellipses.svg"
              alt="Blurred & Colorful Ellipses"
              width={720}
              height={600}
            />
          </motion.div>
          <main className="relative z-20">
            <div className="py-4 mb-6">
              <AnimatedElement>
                <Text
                  className="text-3xl font-medium tracking-tighter mb-1.5 "
                  h3
                >
                  Soru havuzuna hoş geldin,{' '}
                  <span className="font-bold text-dnsn-purple">
                    {user.FullName}.
                  </span>
                </Text>
              </AnimatedElement>
            </div>

            <AnimatedElement delay={0.25}>
              <DataTable />
            </AnimatedElement>

            <Lottie
              options={{ animationData: beachVacation }}
              style={{
                pointerEvents: 'none',
                position: 'fixed',
                bottom: 50,
                right: 50,
                opacity: 0.7,
                zIndex: -1
              }}
              height={120}
              width={120}
            />
          </main>
        </div>
      </MainContext.Provider>
    </>
  )
}
