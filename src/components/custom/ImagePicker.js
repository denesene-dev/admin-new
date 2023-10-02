import * as React from 'react'

import { Button, Tooltip } from '@nextui-org/react'
import Image from 'next/image'
import { BiInfoCircle } from 'react-icons/bi'
import { TbArrowsExchange, TbTrashX } from 'react-icons/tb'
import { MdInfoOutline } from 'react-icons/md'
import { useImageStore } from '@/store'
import GlobeIcon from '@/icons/GlobeIcon'

const IconView = (props) => (
  <Button
    className="!p-0 w-full h-[30px] border-solid"
    icon={<props.icon size={20} />}
    flat
    color={props.color}
    onPress={props.onPress}
  >
    {props.label}
  </Button>
)

const BlurredOverlay = ({ state, dir = 'row' }) => (
  <div
    className="absolute top-0 left-0 w-full h-full z-10 transition-opacity backdrop-blur-3xl rounded-tl-xl rounded-bl-xl flex items-center justify-center gap-2"
    style={{
      backgroundColor: 'rgba(255,255,255,.45)',
      opacity: state ? '100' : '0',
      flexDirection: dir
    }}
  >
    <span className="font-bold text-xs tracking-[3px] text-slate-700">
      BURAYA
    </span>
    <span className="font-bold text-xs tracking-[3px] text-slate-700">
      BIRAKIN
    </span>
  </div>
)

const ImagePicker = () => {
  const [preview, setPreview] = React.useState(null)
  const [isDragging, setIsDragging] = React.useState(false)

  const { setBinaryData, isDataAvailable, previewMode, reset } = useImageStore()
  const inputRef = React.useRef(null)

  const imagePreviewLink = previewMode.isEnabled
    ? previewMode.imageUrl
    : 'data:image/jpeg;base64,' + btoa(preview)

  const setImage = React.useCallback(
    (file) => {
      const formData = new FormData()
      const fileReader = new FileReader()

      fileReader.onload = (e) => {
        if (e.target) {
          setPreview(e.target.result)
        }
      }

      fileReader.readAsBinaryString(file)

      formData.append('image', file)
      setBinaryData(formData)
    },
    [setPreview, setBinaryData]
  )

  const handleChange = React.useCallback(
    (event) => {
      const files = event.target.files

      if (files !== null && files.length > 0) {
        setImage(files[0])
      }
    },
    [setImage]
  )

  const handleSwitch = React.useCallback(() => {
    let cursor = inputRef.current

    if (cursor !== null) {
      let input = cursor
      input.click()
    }
  }, [inputRef])

  const handleFileDrop = React.useCallback(
    (event) => {
      event.preventDefault()
      const allowedTypes = ['image/jpeg', 'image/png']
      const file = event.dataTransfer.files[0]

      if (file && allowedTypes.includes(file.type)) {
        setImage(file)
        setIsDragging(false)
      }
    },
    [setImage, setIsDragging]
  )

  const handleDragEnter = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    setIsDragging(false)
  }

  return (
    <React.Fragment>
      {isDataAvailable || previewMode.isEnabled ? (
        <div>
          <div
            className="border border-solid border-gray-200 dark:border-white/20 dark:bg-black/80 shadow overflow-hidden rounded-xl my-2 mx-auto"
            id="image-picker"
          >
            <div
              className="relative"
              style={{ gridArea: 'image' }}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
            >
              <BlurredOverlay state={isDragging} dir="column" />
              <input
                type="file"
                className="appearance-none opacity-0 absolute top-0 left-0 w-full h-full z-20 cursor-pointer"
                ref={inputRef}
                onChange={handleChange}
                onDrop={handleFileDrop}
              />
              <Image
                src={imagePreviewLink}
                alt="preview_of_image"
                className="object-contain"
                fill
                loading={'lazy'}
              />
            </div>
            <div
              className="w-full h-full py-3 flex flex-col px-4 justify-center"
              style={{ gridArea: 'controllers' }}
            >
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xl text-center tracking-tighter mb-2 leading-5">
                Fotoğraf Seçildi
              </h3>
              {previewMode.isEnabled && (
                <span className="text-xs text-center bg-zinc-200 dark:bg-zinc-950 rounded-lg px-3 font-medium leading-3 text-slate-600 dark:text-slate-500 inline-flex items-center justify-center">
                  <MdInfoOutline size={26} /> Önceden yüklenmiş fotoğraf
                  önizleniyor.
                </span>
              )}
              <div className="w-full py-1 px-2.5 mt-1.5 inline-flex gap-3 flex-col items-center justify-center">
                <IconView
                  color="primary"
                  label="Değiştir"
                  icon={TbArrowsExchange}
                  onPress={handleSwitch}
                />
                <IconView
                  color="error"
                  label="Kaldır"
                  icon={TbTrashX}
                  onPress={reset}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="group mt-2">
          <div className="relative h-[56px] px-8 w-full bg-[#7408a6]/10 rounded-lg flex items-center gap-3 border-2 border-dashed transition-colors duration-150 border-[#7408a6]/50 group-hover:border-purple-900 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/30 dark:group-hover:border-purple-400">
            {/*rgb(192 132 252*/}
            <BlurredOverlay state={isDragging} />
            {/*<Image
              width={28}
              height={28}
              className='object-contain'
              alt="image_icon"
              src="/images/image_ico.svg"
            />*/}

            <GlobeIcon
              width={28}
              height={28}
            />

            <span className="text-purple-900 dark:text-purple-400 font-semibold tracking-tighter">
              Fotoğraf Seçin veya Sürükleyin
            </span>
            <input
              type="file"
              onChange={handleChange}
              className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer z-20"
              accept="image/png, image/jpeg"
              onDrop={handleFileDrop}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
            />
          </div>
        </div>
      )}
      <small className="leading-none font-medium text-[11px] tracking-tight text-purple-900 dark:text-purple-300 inline-flex items-center justify-start gap-1.5 py-2">
        <BiInfoCircle size={20} />
        Fotoğraf boyutu en fazla 2MB olmalıdır ve yalnızca png/jpeg formatları
        desteklenmektedir.
      </small>
    </React.Fragment>
  )
}

export default ImagePicker
