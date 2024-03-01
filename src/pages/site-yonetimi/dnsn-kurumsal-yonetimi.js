import * as React from 'react'
import Head from 'next/head'
import ContentLayout from '@/components/layout/content'
import dynamic from 'next/dynamic'

// Utils
import {
  checkCookie,
  BASE_URL,
  apiUrl,
  findAuthToken,
  dotnetFetcher
} from '@/utils'
import { SkeletonView } from '@/utils/text-editor'

import { Button, Text, Card } from '@nextui-org/react'
import Link from 'next/link'
import {
  Grow,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText
} from '@mui/material'

import {
  FaCheck,
  FaCheckCircle,
  FaRegCheckCircle,
  FaRegStar,
  FaStar
} from 'react-icons/fa'

// Mui
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import ArrowIcon from '@/icons/ArrowIcon'

// NEW EDITOR
const QuillEditor = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css'
import { toast } from 'react-toastify'
import axios from 'axios'

export const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image'],
    [{ align: [] }],
    [{ color: [] }],
    ['code-block'],
    ['clean']
  ]
}

export const quillFormats = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'blockquote',
  'list',
  'bullet',
  'link',
  'image',
  'align',
  'color',
  'code-block'
]

const ToolHelperStorageName = 'donotshow-texteditor-toolhelper'

const TextEditor = () => {
  const [token] = findAuthToken()

  const [selectedId, setSelectedId] = React.useState(0)
  const [adminTexts, setAdminTexts] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [content, setContent] = React.useState('')
  const [trigger, setTrigger] = React.useState(false)
  const [open, setOpen] = React.useState(true)

  const { title } = adminTexts.find((i) => i.textId === selectedId) ?? {}

  React.useEffect(() => {
    dotnetFetcher.get('/dnsn-corporate').then((res) => setAdminTexts(res.data))
  }, [trigger])

  React.useEffect(() => {
    const findSelectedTextObject = adminTexts.find(
      (i) => i.textId === selectedId
    )
    if (findSelectedTextObject) {
      setContent(findSelectedTextObject.htmlContent)
    }
  }, [selectedId])

  const save = async () => {
    setLoading(true)

    const { __typeId } = adminTexts.find(
      (textItem) => textItem.textId === selectedId
    )

    const body = {
      Text: content,
      WhatIsDnsnTextTypeId: __typeId,
      WhatIsDnsnsTextId: ''
    }

    try {
      const res = await axios.post(apiUrl('UpdateWhatIsDnsnsText'), body, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (res.status === 204) {
        toast.success('Başarıyla güncellendi!')
        setTrigger((prevVal) => !prevVal)
      } else {
        throw new Error('An error occurred while updating post..')
      }
    } catch (e) {
      toast.error('Değişiklikler kaydedilemedi')
      console.error(e.message)
    }

    setLoading(false)
  }

  const Selecter = () => {
    const handleChange = (event) => {
      setSelectedId(event.target.value)
    }

    return (
      <FormControl color="secondary" variant="filled" sx={{ minWidth: 240 }}>
        <InputLabel id="selecter">Düzenlenecek Sayfa</InputLabel>
        <Select
          labelId="selecter"
          id="selecter"
          value={selectedId}
          color="secondary"
          label="Seçin"
          onChange={handleChange}
        >
          <MenuItem value={0}>Seçin</MenuItem>
          {adminTexts.map(({ textId, title }) => (
            <MenuItem value={textId} key={textId}>
              {title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    )
  }

  const handleEditorChange = (newContent) => {
    setContent(newContent)
  }

  const ToolHelper = () => {
    React.useEffect(() => {
      if (localStorage.getItem(ToolHelperStorageName) == 1 && open) {
        setOpen(false)
      }
    }, [])

    const handleCopyClick = async (textToCopy) => {
      try {
        await navigator.clipboard.writeText(`!#${textToCopy}#!`)
        toast.success('Başarıyla Kopyalandı!')
        console.log('Text copied to clipboard:', textToCopy)
      } catch (err) {
        console.error('Unable to copy text to clipboard:', err)
      }
    }

    return (
      <>
        <section className="p-5 md:p-10 bg-slate-100 rounded-xl shadow py-20">
          <div className="inline-flex gap-2 mb-2 justify-end w-full px-4 pb-2">
            <button
              className="text-sm underline text-blue-500"
              onClick={() => {
                setOpen(false)
                localStorage.setItem(ToolHelperStorageName, 1)
              }}
            >
              Bir Daha Gösterme
            </button>

            <button
              className="text-sm underline text-red-500 font-bold ml-2"
              onClick={() => setOpen(false)}
            >
              Kapat
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <Card isHoverable variant="bordered">
              <Card.Body>
                <Text h4>Editörde yıldız ikonlarının kullanımı.</Text>
                <Text p>
                  Yıldız ikonunu 4 farklı varyantı ile birlikte kullanabilmek
                  için bazı özel şekiller belirlenmiştir. Aşağıda hangi
                  şekillerin{' '}
                  <Link href="https://dene-sene.com" target="_blank">
                    dene-sene.com
                  </Link>
                  &apos;da nasıl görüntüleneceği gösterilmektedir. Lütfen şu
                  adımları uygulayınız:
                  <ul>
                    <li>
                      <Text p>
                        <b>1.</b> Kullanmak istediğiniz ikonu listeden bulun ve
                        tıklayın.
                      </Text>
                    </li>

                    <li>
                      <Text p>
                        <b>2.</b> İkonun kullanılmasını istediğiniz yeri
                        aşağıdaki editörden bulun ve yapıştırın.
                      </Text>
                    </li>
                  </ul>
                  Hepsi bu kadar 🎉
                </Text>
              </Card.Body>
            </Card>

            <Card isHoverable variant="bordered">
              <Card.Body>
                <Text h4>Yıldız İkonları</Text>

                <List
                  sx={{ width: '100%', bgcolor: 'background.paper' }}
                  component="nav"
                >
                  <ListItemButton
                    onClick={() => handleCopyClick('mor_yildiz_1')}
                  >
                    <ListItemIcon>
                      <FaStar color="#7408a6" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Mor İçi Dolu Yıldız" />
                  </ListItemButton>

                  <ListItemButton
                    onClick={() => handleCopyClick('mor_yildiz_2')}
                  >
                    <ListItemIcon>
                      <FaRegStar color="#7408a6" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Mor Çizgi Yıldızı" />
                  </ListItemButton>

                  <ListItemButton
                    onClick={() => handleCopyClick('turuncu_yildiz_1')}
                  >
                    <ListItemIcon>
                      <FaStar color="#ff4800" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Turuncu Çizgi Yıldızı" />
                  </ListItemButton>

                  <ListItemButton
                    onClick={() => handleCopyClick('turuncu_yildiz_2')}
                  >
                    <ListItemIcon>
                      <FaRegStar color="#ff4800" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Turuncu Çizgi Yıldızı" />
                  </ListItemButton>
                </List>
              </Card.Body>
            </Card>

            <Card isHoverable variant="bordered">
              <Card.Body>
                <Text h4>Diğer İkonlar</Text>

                <List
                  sx={{ width: '100%', bgcolor: 'background.paper' }}
                  component="nav"
                >
                  <ListItemButton
                    onClick={() => handleCopyClick('turuncu_tik_1')}
                  >
                    <ListItemIcon>
                      <FaCheckCircle color="#ff4800" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Turuncu Tik İşareti 1" />
                  </ListItemButton>

                  <ListItemButton
                    onClick={() => handleCopyClick('turuncu_tik_2')}
                  >
                    <ListItemIcon>
                      <FaRegCheckCircle color="#ff4800" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Turuncu Tik İşareti 2" />
                  </ListItemButton>

                  <ListItemButton onClick={() => handleCopyClick('mor_tik_1')}>
                    <ListItemIcon>
                      <FaCheckCircle color="#7408a6" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Mor Tik İşareti 1" />
                  </ListItemButton>

                  <ListItemButton onClick={() => handleCopyClick('mor_tik_2')}>
                    <ListItemIcon>
                      <FaRegCheckCircle color="#7408a6" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Mor Tik İşareti 2" />
                  </ListItemButton>

                  <ListItemButton
                    onClick={() => handleCopyClick('turuncu_tik')}
                  >
                    <ListItemIcon>
                      <FaCheck color="#ff4800" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Turuncu Tik" />
                  </ListItemButton>

                  <ListItemButton onClick={() => handleCopyClick('mor_tik')}>
                    <ListItemIcon>
                      <FaCheck color="#7408a6" size={24} />
                    </ListItemIcon>
                    <ListItemText primary="Mor Tik" />
                  </ListItemButton>
                </List>
              </Card.Body>
            </Card>
          </div>
        </section>
      </>
    )
  }

  return (
    <React.Fragment>
      <Head>
        <title>{title ?? 'Text Editor'} - Admin</title>
      </Head>

      <ContentLayout
        title={
          title ? `${title} sayfasının içeriğini düzenleyin.` : 'Text Editor'
        }
        endContent={
          <SkeletonView data={[...adminTexts]} whenLoad={<Selecter />} />
        }
      >
        {selectedId > 0 ? (
          <React.Fragment>
            {open && <ToolHelper />}

            <div
              style={{
                opacity: loading ? '75%' : '100%',
                transform: loading ? 'scale(0.9)' : 'scale(1)'
              }}
              className="transition-all my-10"
            >
              <QuillEditor
                value={content}
                onChange={handleEditorChange}
                modules={quillModules}
                formats={quillFormats}
                className="w-full h-[70%] mt-10 bg-white"
              />
            </div>
            <Button
              color="gradient"
              size="lg"
              css={{ m: '32px auto 0 auto' }}
              auto
              ghost
              disabled={loading}
              onClick={save}
            >
              Değişiklikleri Kaydet
            </Button>
          </React.Fragment>
        ) : (
          <div className="absolute top-2 right-16 leading-6 flex flex-row-reverse items-end gap-4">
            <ArrowIcon />
            <Text h4>
              Düzenlemek için <br />
              sayfa seçin.
            </Text>
          </div>
        )}
      </ContentLayout>
    </React.Fragment>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  return { props: {} }
}

export default TextEditor
