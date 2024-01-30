import * as React from 'react'
import Head from 'next/head'
import ContentLayout from '@/components/layout/content'

// Utils
import {
  checkCookie,
  BASE_URL,
  apiUrl,
  findAuthToken,
  dotnetFetcher
} from '@/utils'
import { SkeletonView, editorSettings } from '@/utils/text-editor'

import axios from 'axios'
import { toast } from 'react-toastify'
import { Editor } from '@tinymce/tinymce-react'
import useDarkMode from '@/hooks/useDarkMode'
import { Button, Text } from '@nextui-org/react'

// Mui
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import ArrowIcon from '@/icons/ArrowIcon'

const TextEditor = () => {
  const isDark = useDarkMode()
  const [token] = findAuthToken()

  const [selectedId, setSelectedId] = React.useState(0)
  const [adminTexts, setAdminTexts] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [content, setContent] = React.useState('')
  const [trigger, setTrigger] = React.useState(false)

  const editor = React.useRef(null)
  const contentCSS = [`${BASE_URL}/editor.css`]

  if (isDark) {
    contentCSS.push('dark')
  }

  React.useEffect(() => {
    /*$fetch('GetWhatIsDnsnsAdminTexts').then((res) => {
      setAdminTexts(res)
    })*/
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

  const saveEditor = async () => {
    setLoading(true)

    const updateVal = editor.current.getContent()
    const { __typeId } = adminTexts.find(
      (textItem) => textItem.textId === selectedId
    )

    const body = {
      Text: updateVal,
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

  return (
    <React.Fragment>
      <Head>
        <title>Text Editor - Admin</title>
      </Head>

      <ContentLayout
        title="Text Editor"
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
              className="transition-all"
            >
              <Editor
                apiKey={process.env.NEXT_PUBLIC_TEXT_EDITOR_APP_ID}
                init={{
                  ...editorSettings,
                  skin: `oxide${isDark ? '-dark' : ''}`,
                  content_css: contentCSS
                }}
                onInit={(evt, _editor) => {
                  editor.current = _editor
                }}
                disabled={loading}
                initialValue={content}
              />
            </div>
            <Button
              color="gradient"
              size="lg"
              css={{ m: '32px auto 0 auto' }}
              auto
              ghost
              disabled={loading}
              onClick={saveEditor}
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
