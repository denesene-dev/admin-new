import Head from 'next/head'
import Container from '@/components/layout/content'
import { Button, Input, Table, Tooltip, Modal, Text } from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { BiMessageSquareAdd, BiSave } from 'react-icons/bi'
import { BsPatchPlusFill } from 'react-icons/bs'
import { MdOutlineDelete } from 'react-icons/md'
import { FiEdit2 } from 'react-icons/fi'
import { useEffect, useState, useLayoutEffect } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import axios from 'axios'
import { toast } from 'react-toastify'
import { hideSidebar } from '@/components/modals/helpers'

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
  const [deletableBrandID, setDeletableBrandID] = useState('')

  const [visible, setVisible] = useState(false)
  const [delVisible, setDelVisible] = useState(false)
  const [type, setType] = useState('add')

  const ui = UI[type]

  useLayoutEffect(() => {
    hideSidebar(visible)
  }, [visible])

  const handleFileChange = (event) => {
    const file = event.target.files[0]

    const formData = new FormData()
    const fileReader = new FileReader()

    fileReader.onload = (event) => {
      const result = event.target.result
      setPreview(result)
    }

    fileReader.readAsBinaryString(file)

    formData.append('image', file)
    setBinaryData(formData)
  }

  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState(null)

  const [extra, setExtra] = useState(null)

  const payload = {
    Id: null,
    CustomerId: customerID,
    Name: brandName,
    BrandPhoto: null
  }

  const handleBrandSubmit = async () => {
    if (extra !== null) {
      payload.Id = extra.id
      payload.BrandPhoto = extra.photo
    }
    try {
      const { data } = await axios[extra !== null ? 'put' : 'post'](
        apiUrl(`Brand/${extra?.id ?? ''}`),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )

      const brandId = data?.Id

      if (binaryData && typeof brandId !== 'undefined') {
        await axios.post(apiUrl(`UploadBrandPhoto?id=${brandId}`), binaryData, {
          headers: { Authorization: 'Bearer ' + token }
        })
      }

      toast.success('Değişiklikleriniz başarıyla kaydedildi')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz!'
      )
      console.error('Error details: ', e)
    }
  }

  const closeHandler = () => {
    setCustomerID(null)
    setBrandName(null)
    setBinaryData(null)
    setPreview(null)
    setExtra(null)
    setVisible(false)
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
      // handle error
      toast.error('Fetch atılamadı')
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
            {/* <div>
              <Input
                underlined
                contentLeft={
                  <TbBrandComedyCentral className="text-[#7408a6]" />
                }
                placeholder="Marka Arayın"
                type="search"
              />
            </div> */}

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
                await axios.delete(apiUrl(`Brand/${deletableBrandID}`), {
                  headers: { Authorization: 'Bearer ' + token }
                })

                toast.success('Marka başarıyla silindi!')
                window.location.reload()
              }}
            >
              Eminim
            </Button>
          </Modal.Footer>
        </Modal>
        <Modal onClose={closeHandler} open={visible} closeButton blur>
          <Modal.Header>
            <h4 className="text-[#7408a6]">{ui.title}</h4>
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
            <Text className="text-[#7408a6]">Marka Resmi (Opsiyonel)</Text>
            <div
              className="flex justify-between w-full"
              style={{
                padding: binaryData !== null ? '0 1em' : '0',
                height: binaryData !== null ? '150px' : 'auto',
                alignItems: binaryData !== null ? 'center' : 'flex-start'
              }}
            >
              <input type="file" onChange={handleFileChange} />
              {preview && (
                <div className="w-[250px] h-full overflow-hidden rounded-2xl">
                  <img
                    src={`data:image/jpeg;base64,${btoa(preview)}`}
                    alt="Uploaded"
                    className="object-fit w-full h-full"
                  />
                </div>
              )}
            </div>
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
            {data.map((brand) => (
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
                            setCustomerID(brand?.CustomerId)
                            setBrandName(brand?.Name)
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
        </Table>
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);
  if (!isAuthorized) return { props: {} }; 

  const ssrData = await getServerSideData('GetBrandsWithCustomer')
  const data = ssrData.props?.data
  const { data: brands } = await axios.get(apiUrl('Brand'))

  const _prop = data.reduce((acc, val) => {
    const findById = brands?.find((i) => i?.Id === val?.Id)
    const brandPhoto = findById?.BrandPhoto

    if (typeof brandPhoto !== 'undefined') {
      acc.push({ ...val, BrandPhoto: brandPhoto })
    }

    return acc
  }, [])

  return {
    props: {
      data: _prop
    }
  }
}

export default BrandList
