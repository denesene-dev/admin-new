import { Editor } from '@tinymce/tinymce-react'
import { useRef, useState } from 'react'
import { Button } from '@nextui-org/react'
import { useCookies } from 'react-cookie'
import axios from 'axios'
import useDarkMode from '@/hooks/useDarkMode'
import { toast } from 'react-toastify'
import { BASE_URL } from '@/utils'

const TextEditor = ({ texts }) => {
  const isDark = useDarkMode()
  const editor = useRef(null)
  const selectedTextId = 2

  const [loading, setLoading] = useState(false)

  const [cookie] = useCookies('adminUser')
  const token = cookie?.adminUser

  // TODO: https://www.tiny.cloud/my-account/domains/
  const apiKey = '63d9aldw2m2hy9ayxtof8ubxqccx1i1ioutzq3wuesec3951'
  const contentCSS = [`${BASE_URL}/editor.css`]

  if (isDark) {
    contentCSS.push('dark')
  }

  const init = {
    plugins:
      'wordcount lists link image media table autoresize emoticons searchreplace fullscreen',
    toolbar:
      'undo redo | bold italic underline strikethrough | alignleft aligncenter alignright | link image media table numlist bullist | emoticons searchreplace fullscreen',
    link_default_target: '_blank',
    branding: false,
    skin: `oxide${isDark ? '-dark' : ''}`,
    content_css: contentCSS,
    font_family_formats: 'Montserrat=Montserrat'
  }

  const saveChanges = async () => {
    setLoading(true)
    const updateVal = editor.current.getContent()
    const body = {
      Text: updateVal,
      WhatIsDnsnTextTypeId: 3,
      WhatIsDnsnsTextId: ''
    }

    try {
      const updateEndpoint =
        process.env.NEXT_PUBLIC_API_URL + '/UpdateWhatIsDnsnsText'
      const res = await axios.post(updateEndpoint, body, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (res.status === 204) {
        toast.success('Başarıyla güncellendi!')
      } else {
        throw new Error('An error occurred while updating post..')
      }
    } catch (e) {
      toast.error('An error occurred, console logged')
      console.error(e.message)
    }
    setLoading(false)
  }

  return (
    <div className="flex items-center justify-center flex-col py-6">
      <h1 className="text-3xl mb-4">Text Editor Example</h1>
      <Editor
        apiKey={apiKey}
        init={init}
        onInit={(evt, _editor) => {
          editor.current = _editor
        }}
        initialValue={texts[selectedTextId]?.Text}
        disabled={loading}
      />
      <div className="flex items-end justify-end w-full mt-4 w-[800px] mx-auto">
        <Button
          color="gradient"
          size="lg"
          onPress={() => saveChanges()}
          auto
          disabled={loading}
        >
          Save Changes
        </Button>
      </div>
    </div>
  )
}

export async function getServerSideProps(context) {
  const uri = process.env.NEXT_PUBLIC_API_URL
  const res = await fetch(`${uri}/GetWhatIsDnsnsAdminTexts`)

  return {
    props: {
      texts: await res.json()
    }
  }
}

export default TextEditor
