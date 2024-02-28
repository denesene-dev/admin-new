import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { APP_URL, dotnetFetcher } from '@/utils'

import { useImmer } from 'use-immer'
import { useAutoAnimate } from '@formkit/auto-animate/react'

import { WithTooltip, sidebarItemIconPair } from '@/utils/sidebar'
import { Text, Button, Collapse, Grid, Badge } from '@nextui-org/react'
import styles from '@/styles/sidebar.module.css'
import {
  HiExternalLink,
  IoIosArrowBack,
  CollapseIcon,
  ExpandIcon,
  GoSearch,
  CgDanger,
  CloseIcon
} from '@/utils/sidebar'
import { useSidebarStore } from '@/store'
import { RxHome } from 'react-icons/rx'
import { nanoid } from 'nanoid'
import { Cookies } from 'react-cookie'
import { useRouter } from 'next/router'
import { isCancel } from 'axios'

const Sidebar = () => {
  const cookies = new Cookies()
  const [sidebarData, setSidebarData] = React.useState([])
  const [menuItems, setMenuItems] = React.useState([])
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = useImmer({
    key: '',
    results: [],
    status: null
  })
  const [animateRef] = useAutoAnimate()
  const [isLoading, setIsLoading] = React.useState(true)
  const router = useRouter()

  const { filter, toggle, reset } = useSidebarStore()

  const removeAllCookies = React.useCallback(() => {
    const allCookies = cookies.getAll()
    Object.keys(allCookies).forEach((cookieName) => {
      cookies.remove(cookieName)
    })
  }, [cookies])

  React.useEffect(() => {
    const controller = new AbortController()

    if (isLoading === false) setIsLoading(true)

    // Fetch data from API
    dotnetFetcher
      .get('/auth/sidebar-links', {
        headers: {
          Authorization: 'Bearer ' + localStorage.getItem('apiToken-v2')
        },
        signal: controller.signal
      })
      .then((res) => res.data)
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          // Start data conversion

          function rootItemConv(item) {
            const { link_id, text_content, children } = item

            const getIconObj = sidebarItemIconPair.find(
              (pair) => pair.link_id === link_id
            )

            if (typeof getIconObj === 'undefined') {
              throw new Error('Icon not found!')
            }

            let result = {
              id: link_id,
              name: text_content,
              icon: getIconObj.Icon,
              links: []
            }

            return [result, children]
          }

          const whenRootConvDone = data.map(rootItemConv)

          function makeChildrenConv(rootItem) {
            // root item syntax: [convertedRootItem, it's children]
            const [root, children] = rootItem
            let rootRef = { ...root }

            // make recursive function that converts children to specific syntax above
            function recursiveConv(children) {
              let result = []

              children.forEach((child) => {
                const { text_content, redirect_endpoint, children } = child

                let childItem = {
                  name: text_content,
                  to: redirect_endpoint
                }

                if (Array.isArray(children) && children.length > 0) {
                  childItem.children = recursiveConv(children)
                }

                result.push(childItem)
              })

              return result
            }

            rootRef.links = recursiveConv(children)
            return rootRef
          }

          const homepageBtn = {
            id: nanoid(),
            name: 'Ana Sayfa',
            icon: RxHome,
            isActive: true,
            type: 'button',
            to: '/'
          }

          const x = [homepageBtn, ...whenRootConvDone.map(makeChildrenConv)]

          // Set state
          setSidebarData(x)
          setMenuItems(x)
        }
      })
      .catch((err) => {
        if (!isCancel(err)) {
          localStorage.clear()
          removeAllCookies()
          router.push('/login')
        }
      })
      .finally(() => setIsLoading(false))

    return () => {
      controller.abort()
    }
  }, [])

  React.useEffect(() => {
    if (filter.length > 0 && !open) {
      setOpen(true)
    }

    setMenuItems(
      menuItems.map((val) => {
        if (filter.includes(val.id)) {
          return { ...val, expanded: true }
        } else {
          if (val?.type !== 'button' && val.expanded) {
            delete val.expanded
          }
        }
        return val
      })
    )
  }, [filter, search])

  React.useEffect(() => {
    const { results, status } = search

    if ((status === 'started' || status === 'finished') && results.length) {
      setMenuItems(results)
    } else if (
      (status !== 'no_results' && !results.length) ||
      status === 'cleared'
    ) {
      setMenuItems(sidebarData)
    } else {
      setMenuItems([])
    }
  }, [search])

  const handleMainGroupChange = React.useCallback((item) => {
    toggle(item.id)
  }, [])

  const handleOpenState = () => {
    setOpen(!open)
  }

  const expandMenuItem = (id) => {
    setOpen(true)
    const expandItem = menuItems.find((item) => item.id === id)
    const others = sidebarData.filter((item) => item.id !== id)

    const expanded = [
      ...others,
      {
        ...expandItem,
        expanded: true
      }
    ]

    setMenuItems(expanded.sort((a, b) => a.id - b.id))
  }

  const handleSearch = (e) => {
    const { value } = e.target

    if (value) {
      setSearch((draft) => {
        draft.status = 'started'
        draft.key = value
      })
      let results = []
      const lowercase = (str) => str.toLocaleLowerCase('tr-TR')
      const searchVal = lowercase(value.trim())

      sidebarData.forEach((item) => {
        const name = lowercase(item.name)
        const { links } = item

        // filter items by name
        if (name.includes(searchVal)) {
          results.push(item)
        }

        // filter items by subCategories
        if (typeof links !== 'undefined') {
          links?.forEach((link) => {
            const { children } = link

            if (
              lowercase(link?.name).includes(searchVal) &&
              results.findIndex((i) => i.id === item.id) === -1
            ) {
              results.push(item)
            }

            if (typeof children !== 'undefined') {
              children.forEach(({ name: childName }) => {
                if (
                  lowercase(childName).includes(searchVal) &&
                  results.findIndex((i) => i.id === item.id) === -1
                ) {
                  results.push(item)
                }
              })
            }
          })
        }
      })

      if (!results.length) {
        setSearch((draft) => {
          draft.status = 'no_results'
        })
        return
      } else {
        setSearch((draft) => {
          draft.results = results
        })
      }
    } else {
      setSearch((draft) => {
        draft.results = []
        draft.key = ''
      })
    }

    setSearch((draft) => {
      draft.status = 'finished'
    })
  }

  const whenSidebarOpen = {
    head: (
      <div href="/" className={styles['app_sidebar__head_branding']}>
        <Image
          src="/images/logobutton.svg"
          width={30}
          height={30}
          alt="logo"
          className="-mt-0.5"
        />
        <Text className="whitespace-nowrap font-bold tracking-tigher select-none">
          DNSN ADMIN
        </Text>
        <Text
          size="$xs"
          className="monospaced-font mb-0.5 text-gray-600 dark:text-gray-400"
        >
          v1.0
        </Text>
      </div>
    ),
    content: (
      <Grid.Container className="py-4">
        <Grid className="w-full">
          <Collapse.Group splitted className="p-0">
            {search.status === 'finished' && search.results.length > 0 && (
              <div className="mb-4">
                <Text size="revert" css={{ fontWeight: '600' }}>
                  {search.results.length} sonuç bulundu
                </Text>
              </div>
            )}
            {search.status === 'no_results' && (
              <div className="mb-4">
                <div className="flex items-center justify-center py-2 text-red-400">
                  <CgDanger />
                  <b className="bold leading-3 text-xs ml-2 selection:bg-red-100/50">
                    Aramanızla eşleşen sonuç yok
                  </b>
                </div>
                <Text
                  css={{
                    textAlign: 'center',
                    textDecoration: 'underline',
                    cursor: 'pointer'
                  }}
                  size="small"
                  onClick={() =>
                    setSearch((draft) => {
                      draft.key = ''
                      draft.status = 'cleared'
                    })
                  }
                >
                  Filtreyi Kaldır
                </Text>
              </div>
            )}
            <div ref={animateRef}>
              {menuItems.map((item) => {
                if (item?.type === 'button') {
                  return (
                    <Link href={item?.to ?? '/'} key={item.id}>
                      <Button
                        icon={
                          <item.icon
                            fill="currentColor"
                            className="text-xl ml-2"
                          />
                        }
                        className="w-full mb-2 text-base bg-purple-950"
                      >
                        {item.name}
                      </Button>
                    </Link>
                  )
                }

                return (
                  <Collapse
                    key={item.id}
                    contentLeft={<item.icon size={22} />}
                    title={<Text h5>{item.name}</Text>}
                    arrowIcon={<IoIosArrowBack />}
                    onChange={() => handleMainGroupChange(item)}
                    expanded={
                      menuItems.find((i) => i.id === item.id)?.expanded ?? false
                    }
                  >
                    <Button.Group
                      className="w-full overflow-hidden "
                      color="secondary"
                    >
                      <div className="flex flex-wrap gap-2">
                        {item.links.map(({ name, to, children }, i) => (
                          <React.Fragment key={i}>
                            {typeof children !== 'undefined' ? (
                              <Collapse
                                className="w-full"
                                title={<Text h6>{name}</Text>}
                                arrowIcon={<IoIosArrowBack />}
                              >
                                {children.map(
                                  ({ id, name, to: childrenLink }) => (
                                    <Link
                                      className="hover:text-[#9750DD] hover:underline hover:underline-offset-8 hover:animate-pulse sidebar-children-link"
                                      href={childrenLink}
                                      key={id}
                                    >
                                      {name}
                                      <br />
                                    </Link>
                                  )
                                )}
                              </Collapse>
                            ) : (
                              <Link
                                className="w-full"
                                href={to === null ? '/404' : to}
                              >
                                <Button
                                  light
                                  className="w-full hover:underline hover:underline-offset-3 text-base"
                                >
                                  {name}
                                </Button>
                              </Link>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </Button.Group>
                  </Collapse>
                )
              })}
            </div>
          </Collapse.Group>
        </Grid>
      </Grid.Container>
    ),
    footer: (
      <div>
        <Link
          href={APP_URL}
          target="_blank"
          className="text-xs flex items-center justify-center gap-1 hover:underline mb-2"
        >
          <HiExternalLink size={14} />
          <span>Siteyi görüntüle</span>
        </Link>
        <p className="text-xs text-center">
          &copy; {new Date().getFullYear()} DNSN - Tüm hakları saklıdır.
        </p>
      </div>
    )
  }

  const whenSidebarClose = {
    content: (
      <div className="w-full flex flex-col gap-6 py-6">
        {menuItems.map((item) => (
          <WithTooltip
            key={item.id}
            label={item.name}
            color={item?.type === 'button' ? 'secondary' : 'invert'}
            className={`${styles.sidebar__icon_btn} ${
              item?.type === 'button' ? styles.sidebar__active_btn : ''
            }`}
            id="sidebar-icon-btn"
            onClick={() => expandMenuItem(item.id)}
            link={item?.to ?? null}
          >
            <item.icon
              size={22}
              color={item?.isActive ? '#fff' : 'var(--color)'}
            />
          </WithTooltip>
        ))}
        <WithTooltip
          color="error"
          className={styles.sidebar__icon_gradient}
          label="Siteyi Görüntüle"
          link={APP_URL}
          external
        >
          <HiExternalLink />
        </WithTooltip>
      </div>
    )
  }

  const getContent = (key) =>
    open ? whenSidebarOpen[key] : whenSidebarClose[key]

  const clearSearchParams = () => {
    setSearch((d) => {
      d.key = ''
      d.results = []
      d.status = 'cleared'
    })
    reset()
  }

  return (
    <div
      className={styles['app_sidebar']}
      style={{
        '--sidebar-width': `${open ? '365' : '60'}px`,
        borderRadius: `${open ? '0' : '0 1.5em 1.5em 0'}`
      }}
      id="sidebar"
    >
      <div
        className={styles['app_sidebar__head']}
        id="sidebar-heading"
        style={{ justifyContent: open ? 'space-between' : 'center' }}
      >
        {getContent('head')}
        <div className={styles['app_sidebar__collapse_btn']}>
          <Button
            light
            icon={open ? <CollapseIcon size={28} /> : <ExpandIcon size={28} />}
            onPress={handleOpenState}
          />
        </div>
      </div>
      <div
        className="overflow-x-hidden overflow-y-auto hidden-scrollbar"
        style={{ padding: open ? '16px' : '16px 8px' }}
      >
        <div
          className="relative"
          style={
            !open
              ? {
                  margin: '0 auto',
                  width: '40px'
                }
              : {}
          }
        >
          {!open && (
            <div
              className={
                'absolute top-1/2 left-1/2 w-6 h-6 ' + styles['search-btn-bg']
              }
              id="search-btn-bg"
              style={{ transform: 'translate(-50%, -50%)' }}
            ></div>
          )}
          <label
            htmlFor="sidebar__search"
            className="absolute top-0 left-0 h-full inline-flex items-center justify-center cursor-pointer"
            onClick={() => !open && setOpen(true)}
            style={{
              width: open ? '36px' : '100%'
            }}
          >
            <GoSearch size={open ? 16 : 18} />
          </label>
          {open === false && search.results.length > 0 && (
            <Badge
              shadow
              size="xs"
              color="secondary"
              className="absolute -top-1.5 -right-1.5 pointer-event-none max-h-[20px]"
            >
              {search.results.length}
            </Badge>
          )}
          <input
            type="text"
            value={search.key}
            onChange={handleSearch}
            className={styles.sidebar__search}
            placeholder={open ? 'Menüde arayın..' : ''}
            id="sidebar__search"
            style={
              open
                ? {
                    padding: '6.5px 2.5rem 6.5px 38px'
                  }
                : {
                    boxShadow: '0 5px 10px 0 #7408a663',
                    padding: '8px'
                  }
            }
          />
          <div
            className={`${styles['close-icon']} absolute top-0 right-0 inline-flex items-center justify-center w-10 h-full rounded-[10px] select-none transition-all`}
            onClick={clearSearchParams}
            style={
              open && search.key.length > 0
                ? {
                    opacity: '100%',
                    pointerEvents: 'auto',
                    userSelect: 'auto',
                    transform: 'scale(1)'
                  }
                : {
                    opacity: '0',
                    pointerEvents: 'none',
                    userSelect: 'none',
                    transform: 'scale(0)'
                  }
            }
            id="clear-search-icon"
          >
            <CloseIcon size={20} />
          </div>
        </div>

        {getContent('content')}
        {getContent('footer')}
      </div>
    </div>
  )
}

export default Sidebar
