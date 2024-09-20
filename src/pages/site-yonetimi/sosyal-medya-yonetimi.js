import Container from '@/components/layout/content'
import {
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField
} from '@mui/material'
import { Button, Card, Modal, Text } from '@nextui-org/react'
import axios from 'axios'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { TbEdit, TbLink, TbTrash } from 'react-icons/tb'
import { toast } from 'react-toastify'

const CACHE_KEY = 'availableSocialMediaPlatformsCache'
const CACHE_DURATION = 60 * 60 * 1000

const icons = {
  1: '/images/icons/social-media/fb.svg',
  2: '/images/icons/social-media/ig.svg',
  3: '/images/icons/social-media/linkedin.svg',
  4: '/images/icons/social-media/x.svg',
  5: '/images/icons/social-media/yt.svg'
}

export default function SocialMediaManagement() {
  const [selectedPlatformId, setSelectedPlatformId] = useState('')
  const [url, setUrl] = useState('')
  const [visible, setVisible] = useState(false)
  const [deletionModalVisible, setDeletionModalVisible] = useState(false)
  const [availablePlatforms, setAvailablePlatforms] = useState(null)
  const [currentAccountId, setCurrentAccountId] = useState(null)
  const [accounts, setAccounts] = useState(null)
  const [method, setMethod] = useState('post')

  const getActiveAccounts = async (signal) => {
    try {
      const { data } = await axios.get('https://m.dnsn.com.tr/smp/active', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        },
        signal
      })
      setAccounts(data)
      return data
    } catch (error) {
      console.error('Failed when getting active accounts:', error)
    }
  }

  const setCacheData = (data) => {
    const cacheObject = {
      data,
      timestamp: Date.now()
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheObject))
  }

  const checkCacheExpire = () => {
    const cachedItem = localStorage.getItem(CACHE_KEY)
    if (!cachedItem) return null

    const parsedItem = JSON.parse(cachedItem)
    const { timestamp } = parsedItem

    if (Date.now() - timestamp > CACHE_DURATION) {
      localStorage.removeItem(CACHE_KEY)
      return false
    }
    return true
  }

  const getCachedData = () => {
    if (checkCacheExpire()) {
      return JSON.parse(localStorage[CACHE_KEY]).data
    }
    return null
  }

  const getAvailableSocialMediaPlatforms = async () => {
    const cachedData = getCachedData()

    if (cachedData) {
      console.log('Using cached data')
      return cachedData
    }

    try {
      const { data } = await axios.get('https://m.dnsn.com.tr/smp/platforms')
      setCacheData(data)
      return data
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Lütfen daha sonra tekrar deneyiniz')
    }
  }

  const handler = async () => {
    setMethod('post')
    setAvailablePlatforms(await getAvailableSocialMediaPlatforms())
    setVisible(true)
  }

  const handleEdit = async ({ id, url }) => {
    setMethod('put')
    setAvailablePlatforms(await getAvailableSocialMediaPlatforms())
    setVisible(true)
    setCurrentAccountId(id)
    setUrl(url)
  }

  const closeHandler = () => {
    setVisible(false)
    setSelectedPlatformId('')
    setUrl('')
  }

  const handleChange = (event) => {
    setSelectedPlatformId(event.target.value)
  }

  const addAccount = async () => {
    try {
      const { data } = await axios.post(
        'https://m.dnsn.com.tr/smp/acc',
        {
          platform_id: selectedPlatformId,
          link: url
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      if (checkCacheExpire()) {
        const old = JSON.parse(localStorage[CACHE_KEY])
        const updated = old.data.filter(
          (i) => i.social_media_platform_id !== selectedPlatformId
        )
        setCacheData(updated)
      }
      getActiveAccounts()
      console.log('Process done:', data)
    } catch (error) {
      console.error(error)
      toast.error('Lütfen tüm alanları doğru doldurduğunuzdan emin olun!')
    } finally {
      closeHandler()
    }
  }

  const openDeletionPromptModal = (accountId) => {
    setCurrentAccountId(accountId)
    setDeletionModalVisible(true)
  }

  const closeDeletionModal = () => {
    setCurrentAccountId(null)
    setDeletionModalVisible(false)
  }

  const removeAccount = async () => {
    try {
      await axios.delete(`https://m.dnsn.com.tr/smpid/${currentAccountId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      })
      toast.success('Sosyal medya platformu başarıyla kaldırıldı!')

      if (checkCacheExpire()) {
        try {
          const { data } = await axios.get(
            'https://m.dnsn.com.tr/smp/platforms'
          )
          setCacheData(data)
        } catch (error) {
          console.error('Error fetching data:', error)
        }
      }
      getActiveAccounts()
    } catch (error) {
      console.error(error)
      toast.error('Hata: Daha sonra tekrar deneyiniz')
    } finally {
      closeDeletionModal()
    }
  }

  const editAccountLink = async () => {
    try {
      await axios.put(
        `https://m.dnsn.com.tr/smpid/${currentAccountId}`,
        {
          link: url
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      toast.success('Sosyal medya linki başarıyla düzenlendi!')
      getActiveAccounts()
    } catch (error) {
      console.error(error)
      toast.error('Hata: Daha sonra tekrar deneyiniz')
    } finally {
      closeHandler()
    }
  }

  useEffect(() => {
    const reqController = new AbortController()
    getActiveAccounts(reqController.signal)
    return () => reqController.abort()
  }, [])

  return (
    <>
      <Modal open={visible} onClose={closeHandler} closeButton>
        <Modal.Header>
          <Text h5>
            {method === 'post'
              ? 'Yeni sosyal medya platformu ekle'
              : 'Linki düzenle'}
          </Text>
        </Modal.Header>
        <Modal.Body>
          {availablePlatforms ? (
            <div className="flex flex-col gap-4">
              {method === 'post' && (
                <FormControl fullWidth>
                  <InputLabel id="demo-simple-select-label">
                    Platform Seçin
                  </InputLabel>
                  <Select
                    value={selectedPlatformId}
                    label="Platform Seçin"
                    onChange={handleChange}
                    color="secondary"
                  >
                    {availablePlatforms.map((platform) => (
                      <MenuItem
                        value={platform.social_media_platform_id}
                        key={platform.social_media_platform_id}
                      >
                        {platform.platform_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              <TextField
                label="URL"
                color="secondary"
                variant="filled"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          ) : (
            <div className="grid place-items-center">
              <CircularProgress color="secondary" />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button auto flat color="error" onPress={closeHandler}>
            Kapat
          </Button>
          <Button
            auto
            onPress={method === 'post' ? addAccount : editAccountLink}
          >
            Kaydet
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal open={deletionModalVisible} onClose={closeDeletionModal}>
        <Modal.Header>
          <Text h5>
            Sosyal medya platformunu yayından kaldırmak istediğinize emin
            misiniz?
          </Text>
        </Modal.Header>
        <Modal.Footer>
          <Button color="secondary" onPress={closeDeletionModal} auto flat>
            Vazgeç
          </Button>
          <Button color="error" onPress={removeAccount} auto>
            Kaldır
          </Button>
        </Modal.Footer>
      </Modal>

      <Container
        title="Sosyal Medya Yönetimi"
        endContent={<Button onClick={handler}>Platform Ekle</Button>}
      >
        <Head>
          <title>Sosyal Medya Yönetimi | DNSN Admin</title>
        </Head>

        <section>
          {accounts ? (
            <>
              {accounts.length ? (
                <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
                  {accounts.map((account) => (
                    <Card key={account.id}>
                      <Card.Header className="justify-between">
                        <div className="inline-flex gap-4">
                          <span className="relative inline-block w-10 h-10">
                            <Image
                              src={icons[account.platform_id]}
                              alt=""
                              fill
                            />
                          </span>
                          <Text className="mb-0" h3>
                            {account.platform_name}
                          </Text>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            className="min-w-fit"
                            color="warning"
                            onClick={() =>
                              handleEdit({ id: account.id, url: account.link })
                            }
                            flat
                          >
                            <TbEdit size={18} />
                          </Button>
                          <Button
                            className="min-w-fit"
                            color="error"
                            onClick={() => openDeletionPromptModal(account.id)}
                            flat
                          >
                            <TbTrash size={18} />
                          </Button>
                        </div>
                      </Card.Header>
                      <Card.Body>
                        <Link
                          href={account.link}
                          className="flex items-center gap-2 line-clamp-1 hover:underline"
                          target="_blank"
                        >
                          <TbLink /> {account.link}
                        </Link>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              ) : (
                <Text className="text-center" h4>
                  Henüz hiç sosyal medya hesabı eklemediniz.
                </Text>
              )}
            </>
          ) : (
            <div className="grid place-items-center h-48">
              <CircularProgress color="secondary" />
            </div>
          )}
        </section>
      </Container>
    </>
  )
}
