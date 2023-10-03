import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Input,
  Table,
  Tooltip,
  Modal,
  Text,
  Textarea
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { BiMessageSquareAdd, BiSave } from 'react-icons/bi'
import { BsPatchPlusFill } from 'react-icons/bs'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import { useEffect, useState } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useImageStore } from '@/store'
import ImagePicker from '@/components/custom/ImagePicker'

const UI = {
  add: {
    title: 'Marka Ekle',
    button: {
      icon: BsPatchPlusFill,
      text: 'Ekle'
    }
  },
  edit: {
    title: 'Markayı Düzenle',
    button: {
      icon: BiSave,
      text: 'Değişiklikleri Kaydet'
    }
  }
}

const BrandList = ({ data }) => {
  const t = 'Markalar'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [customers, setCustomers] = useState([])
  const [customerID, setCustomerID] = useState(null)
  const [brandName, setBrandName] = useState('')
  const [brandDetail, setBrandDetail] = useState('')
  const [deletableBrandID, setDeletableBrandID] = useState('')
  const [brands, setBrands] = useState(data)

  const [visible, setVisible] = useState(false)
  const [delVisible, setDelVisible] = useState(false)
  const [type, setType] = useState('add')

  const reloadData = async () => {
    try {
      const { data } = await axios.get(apiUrl('GetBrandsWithCustomer'), {
        headers: { Authorization: `Bearer ${token}` }
      })

      const { data: brands } = await axios.get(
        'https://dene-sene.net/api/GetBrands'
      )

      const withImages = data.reduce((acc, val) => {
        const findById = brands?.find((i) => i?.Id === val?.Id)
        const brandPhoto = findById?.BrandPhoto
        let obj = {}
        if (typeof brandPhoto !== 'undefined') {
          obj['BrandPhoto'] = brandPhoto
          //acc.push({ ...val, BrandPhoto: brandPhoto })
        }
        obj['BrandDetail'] = findById?.BrandDetail
        acc.push({ ...val, ...obj })

        return acc
      }, [])

      console.log(withImages)

      setBrands(withImages)
    } catch (error) {
      toast.error('Markalar Yüklenemiyor.')
      console.error(error)
    }
  }

  const ui = UI[type]

  const { isDataAvailable, postImage, setPreviewMode, reset } = useImageStore()

  const [extra, setExtra] = useState(null)

  const payload = {
    CustomerId: customerID,
    Name: brandName,
    BrandPhoto: null,
    BrandDetail: brandDetail
  }

  const handleBrandSubmit = async () => {
    if (extra !== null) {
      payload.BrandPhoto = extra.photo
    }

    try {
      const { data } = await axios[extra !== null ? 'put' : 'post'](
        extra === null
          ? `https://dene-sene.net/api/AddBrand`
          : `https://dene-sene.net/api/UpdateBrand/${extra.id}`,
        payload
      )

      const brandId = data?.Id

      if (type === 'add') {
        if (isDataAvailable && typeof brandId === 'undefined') {
          toast.error(
            'Marka resmi yüklenirken bir hata oluştu, lütfen tekrar yüklemeyi deneyiniz.'
          )
        } else {
          if (
            isDataAvailable &&
            !(await postImage('/UploadBrandPhoto?id=' + brandId))
          ) {
            toast.error('Seçtiğiniz resim ilgili markaya eklenemedi.')
          }
        }

        toast.success('Yeni Marka Başarıyla Eklendi.')
      }

      if (type === 'edit') {
        if (isDataAvailable && typeof extra?.id === 'undefined') {
          toast.error(
            'Marka resmi yüklenirken bir hata oluştu, lütfen tekrar yüklemeyi deneyiniz.'
          )
        } else {
          if (
            isDataAvailable &&
            !(await postImage('/UploadBrandPhoto?id=' + extra.id))
          ) {
            toast.error('Marka Resmi Güncellenemedi.')
          }
        }

        toast.success('Değişiklikleriniz başarıyla kaydedildi')
      }
      
    } catch (e) {
      toast.error('Bir Sorun Oluştu.')
    } finally {
      await reloadData()
      closeHandler()
    }
  }

  const closeHandler = () => {
    setCustomerID(null)
    setBrandName(null)
    setExtra(null)
    setVisible(false)
    setBrandDetail(null)
    reset()
  }

  const closeDelHandler = () => {
    setDelVisible(false)
  }

  const fetchData = async () => {
    try {
      const { data } = await axios.get(apiUrl('GetCustomersIdAndName'), {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })

      setCustomers(
        data?.reduce((acc, { CustomerName, CustomerId }) => {
          acc.push({
            label: CustomerName,
            value: CustomerId
          })

          return acc
        }, [])
      )
    } catch (e) {
      toast.error('Bir Sorun Oluştu.')
      console.error(e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <>
            <Button
              icon={<BiMessageSquareAdd size={20} fill="currentColor" />}
              color="secondary"
              flat
              onClick={() => {
                setType('add')
                setVisible(true)
              }}
            >
              Marka Ekle
            </Button>
          </>
        }
      >
        <Modal
          closeButton
          blur
          aria-labelledby="modal-title"
          open={delVisible}
          onClose={closeDelHandler}
        >
          <Modal.Body className="flex items-center justify-center">
            <Text id="modal-title" size={18}>
              Silmek istediğinize emin misiniz?
            </Text>
          </Modal.Body>
          <Modal.Footer className="flex items-center justify-center">
            <Button auto flat color="error" onPress={closeDelHandler}>
              Vazgeç
            </Button>
            <Button
              auto
              flat
              color="warning"
              onPress={async () => {
                try {
                  await axios.delete(apiUrl(`Brand/${deletableBrandID}`), {
                    headers: { Authorization: 'Bearer ' + token }
                  })

                  toast.success('Marka Başarıyla Silindi.')
                } catch (e) {
                  toast.error('Marka Silinemedi.')
                } finally {
                  await reloadData()
                  closeDelHandler()
                }
              }}
            >
              Eminim
            </Button>
          </Modal.Footer>
        </Modal>
        <Modal onClose={closeHandler} open={visible} closeButton blur>
          <Modal.Header>
            <h4 className="text-[#7408a6] dark:text-purple-300 tracking-wide">
              {ui.title}
            </h4>
          </Modal.Header>
          <Modal.Body>
            <Autocomplete
              fullWidth
              disablePortal
              options={customers}
              onChange={(e) => {
                const { textContent } = e.target

                if (textContent.length > 0) {
                  const { value } = customers.find(
                    (c) => c.label === textContent
                  )

                  setCustomerID(value)
                } else {
                  setCustomerID(null)
                }
              }}
              defaultValue={
                customers.find((i) => i.value === customerID)?.label ?? ''
              }
              color="purple"
              renderInput={(params) => (
                <TextField {...params} label={'Müşteri'} color="secondary" />
              )}
            />
            <Input
              bordered
              placeholder="Marka Adı"
              color="secondary"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
            />
            <Textarea
              bordered
              status="secondary"
              label="Marka Açıklaması"
              value={brandDetail}
              labelPlacement="outside"
              placeholder="Marka Açıklaması giriniz. "
              onChange={(e) => setBrandDetail(e.target.value)}
            />
            <Text className="text-[#7408a6] dark:text-purple-300">
              Marka Resmi (Opsiyonel)
            </Text>

            <ImagePicker />

            <Button
              color="secondary"
              onClick={handleBrandSubmit}
              icon={<ui.button.icon size={20} />}
            >
              {ui.button.text}
            </Button>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
        <Table
          aria-label="Example table with static content"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column>Marka Adı</Table.Column>
            <Table.Column align="center">Müşteri Adı</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {brands.map((brand) => (
              <Table.Row key={brand?.Id}>
                <Table.Cell>
                  <div>{brand?.Name}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">{brand?.CustomerName}</div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            if (brand.BrandPhoto) {
                              setPreviewMode(
                                'https://api.dnsn.com.tr/FileManager/DNSN/BrandPhotos/' +
                                  brand.BrandPhoto
                              )
                            }
                            setCustomerID(brand?.CustomerId)
                            setBrandName(brand?.Name)
                            setBrandDetail(brand?.BrandDetail)
                            setExtra({
                              photo: brand?.BrandPhoto,
                              id: brand?.Id
                            })
                            setType('edit')
                            setVisible(true)
                          }}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableBrandID(brand.Id)
                          }}
                        />
                      </Tooltip>
                    </div>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Pagination
            shadow
            noMargin
            align="center"
            color="secondary"
            rowsPerPage={10}
          />
        </Table>
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  const ssrData = await getServerSideData('GetBrandsWithCustomer')
  const data = ssrData.props?.data
  const { data: brands } = await axios.get(
    'https://dene-sene.net/api/GetBrands'
  )

  const _prop = data.reduce((acc, val) => {
    const findById = brands?.find((i) => i?.Id === val?.Id)
    const brandPhoto = findById?.BrandPhoto
    let obj = {}
    if (typeof brandPhoto !== 'undefined') {
      obj['BrandPhoto'] = brandPhoto
      //acc.push({ ...val, BrandPhoto: brandPhoto })
    }
    obj['BrandDetail'] = findById?.BrandDetail
    acc.push({ ...val, ...obj })

    return acc
  }, [])

  return {
    props: {
      data: _prop
    }
  }
}

export default BrandList
