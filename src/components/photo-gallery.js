import { Badge, Button, Loading, Modal, Table, Text } from '@nextui-org/react'
import { MdRemoveCircle, MdUpload, MdUploadFile } from 'react-icons/md'
import { useCallback, useEffect, useState } from 'react'
import { ERROR_MESSAGES } from '@/utils'
import { toast } from 'react-toastify'
import axios, { isCancel } from 'axios'
import Image from 'next/image'
import Link from 'next/link'

const DeleteItemModal = ({ open, closeHandler, handleRemove }) => (
  <Modal width="500px" onClose={closeHandler} open={open} closeButton>
    <Modal.Body className="py-5">
      <Text h5>Kaldırmak istediğinize emin misiniz?</Text>
      <div className="grid grid-cols-2 gap-4">
        <Button onClick={closeHandler}>Vazgeç</Button>
        <Button color="error" onClick={handleRemove}>
          Sil
        </Button>
      </div>
    </Modal.Body>
  </Modal>
)

function UploadPhotoModal({ open, closeHandler, boxId }) {
  const [isLoading, setIsLoading] = useState(false)
  const [previews, setPreviews] = useState([])
  const [files, setFiles] = useState([])

  const handleFilesChange = (event) => {
    const selectedFiles = event.target.files
    if (!selectedFiles.length) return

    setFiles(selectedFiles)

    // Generate image previews
    const previewsArray = Array.from(selectedFiles).map((file) => {
      return URL.createObjectURL(file)
    })
    setPreviews(previewsArray)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsLoading(true)

    try {
      // Create a FormData object
      const formData = new FormData()

      // Append multiple files to FormData
      for (let i = 0; i < files.length; i++) {
        formData.append('photos[]', files[i])
      }

      // Make the POST request
      const response = await axios.post(
        `https://m.dnsn.com.tr/box/${boxId}/photo-gallery/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      toast.success(response.data)
      onClose()
    } catch (error) {
      toast.error('Fotoğraflar karşıya yüklenemedi')
      console.error('Error uploading files:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const onClose = () => {
    closeHandler()
    setFiles([])
    setPreviews([])
  }

  return (
    <Modal width="500px" onClose={onClose} open={open} closeButton>
      <Modal.Body className="py-5">
        <Text className="text-center" h3>
          Fotoğraf Yükle
        </Text>

        <form onSubmit={handleSubmit}>
          <Button className="relative w-full mb-4">
            <input
              type="file"
              multiple
              onChange={handleFilesChange}
              className="absolute top-0 left-0 w-full h-full cursor-pointer appearance-none opacity-0"
            />
            Fotoğrafları {files.length ? 'Değiştirin' : 'Seçin'}
          </Button>

          <div className="grid place-items-center">
            <div className="flex gap-2 flex-wrap">
              {previews.map((preview, index) => (
                <Image
                  key={index}
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  width={100}
                  height={100}
                  className="rounded-xl object-cover border border-solid border-[#7408a6]/40"
                />
              ))}
            </div>
          </div>

          {files.length ? (
            <Button
              type="submit"
              color="secondary"
              disabled={isLoading}
              icon={<MdUploadFile />}
              className="w-full mt-4"
              shadow
            >
              {isLoading ? 'Yükleniyor...' : 'Fotoğrafları Yükle'}
            </Button>
          ) : null}
        </form>
      </Modal.Body>
    </Modal>
  )
}

/**
 * This component offers a photo gallery to keep the physical box photos
 * only one place and organize them synchronously
 * @param {number} boxId Id of the box
 * @returns {JSX.Element}
 */
export default function PhotoGallery({ boxId }) {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [objects, setObjects] = useState(null)
  const [photoId, setPhotoId] = useState(null)

  const getData = useCallback(
    async (signal) => {
      setIsLoading(true)
      try {
        const { data } = await axios.get(
          `https://m.dnsn.com.tr/box/${boxId}/photo-gallery/photos`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
            },
            signal
          }
        )
        setObjects(data)
      } catch (error) {
        if (!isCancel(error)) {
          console.error(error)
          toast.error(ERROR_MESSAGES.default)
        }
      } finally {
        setIsLoading(false)
      }
    },
    [boxId]
  )

  const getLocalizedDateString = useCallback((iso) => {
    const date = new Date(iso.substring(0, iso.length - 1))
    return date.toLocaleString('tr-TR')
  }, [])

  const closeDeleteModal = async () => {
    getData().catch(() => {})
    setDeleteModalOpen(false)
    setPhotoId(null)
  }

  const closeUploadModal = async () => {
    getData().catch(() => {})
    setUploadModalOpen(false)
  }

  const handleRemove = async () => {
    try {
      const { data } = await axios.delete(
        `https://m.dnsn.com.tr/box/photo-gallery/${photoId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      toast.success(data.message)
    } catch (e) {
      console.error(error)
      toast.error(ERROR_MESSAGES.default)
    } finally {
      closeDeleteModal()
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    getData(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  return (
    <>
      <DeleteItemModal
        open={deleteModalOpen}
        closeHandler={closeDeleteModal}
        handleRemove={handleRemove}
      />

      <UploadPhotoModal
        closeHandler={closeUploadModal}
        open={uploadModalOpen}
        boxId={boxId}
      />

      {isLoading || !objects ? (
        <div className="grid place-items-center min-h-[400px]">
          <Loading color="secondary">Yükleniyor</Loading>
        </div>
      ) : (
        <>
          <div className="flex justify-end mb-4">
            <Button
              onClick={() => setUploadModalOpen(true)}
              icon={<MdUpload />}
              color="secondary"
            >
              Fotoğraf Yükle
            </Button>
          </div>

          <Table
            shadow={false}
            color="secondary"
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
            bordered
          >
            <Table.Header>
              <Table.Column>#</Table.Column>
              <Table.Column>Ön İzleme</Table.Column>
              <Table.Column>Oluşturanın Adı</Table.Column>
              <Table.Column>Oluşturulma Tarihi</Table.Column>
              <Table.Column></Table.Column>
            </Table.Header>
            <Table.Body items={objects}>
              {(item) => (
                <Table.Row key={item.PhotoId}>
                  <Table.Cell>
                    <div className="px-4 font-semibold">{item.PhotoId}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="relative w-[100px] h-[100px]">
                      <Link href={item.SourceURL} target="_blank">
                        <Image
                          src={item.ThumbnailURL}
                          alt="img"
                          className="rounded-xl select-none object-cover"
                          fill
                        />
                      </Link>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge color="secondary">{item.FullName}</Badge>
                  </Table.Cell>
                  <Table.Cell>
                    {getLocalizedDateString(item.CreatedAt)}
                  </Table.Cell>
                  <Table.Cell>
                    <Button
                      color="error"
                      icon={<MdRemoveCircle />}
                      onClick={() => {
                        setPhotoId(item.PhotoId)
                        setDeleteModalOpen(true)
                      }}
                      bordered
                    >
                      Kaldır
                    </Button>
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
            <Table.Pagination shadow noMargin align="center" rowsPerPage={3} />
          </Table>
        </>
      )}
    </>
  )
}
