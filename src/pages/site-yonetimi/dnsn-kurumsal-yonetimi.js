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

import useDarkMode from '@/hooks/useDarkMode'
import { Button, Text } from '@nextui-org/react'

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

const TextEditor = () => {
  const isDark = useDarkMode()
  const [token] = findAuthToken()

  const [selectedId, setSelectedId] = React.useState(0)
  const [adminTexts, setAdminTexts] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [content, setContent] = React.useState('')
  const [trigger, setTrigger] = React.useState(false)

  const contentCSS = [`${BASE_URL}/editor.css`]
  const { title } = adminTexts.find((i) => i.textId === selectedId) ?? {}

  if (isDark) {
    contentCSS.push('dark')
  }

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

  const quillModules = {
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

  const quillFormats = [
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

  const handleEditorChange = (newContent) => {
    setContent(newContent)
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
