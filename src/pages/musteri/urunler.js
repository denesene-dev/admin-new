import { Button, Input, Table, Tooltip, Modal, Text } from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import Container from '@/components/layout/content'
import { FaCube, FaCubes } from 'react-icons/fa'
import { MdOutlineDelete } from 'react-icons/md'
import s from '@/styles/table.module.css'
import { FiEdit2 } from 'react-icons/fi'
import { toast } from 'react-toastify'
import Head from 'next/head'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import {
  Fragment,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState
} from 'react'
import axios from 'axios'
import { Alert } from '@mui/material'
import AddProduct from '@/components/layout/add-product'
import EditProduct from '@/components/layout/edit-product'
import Image from 'next/image'

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)
  return { props: {} }
}

const HEADER_ITEMS = [
  'Ürün Adı',
  'Ürün Satış Adı',
  'Ağırlık',
  'Yükseklik',
  'Genişlik',
  'Uzunluk',
  'Renk',
  'Ürün Resmi',
  'Aksiyonlar'
]

const initialmodal = {
  isVisible: false,
  headerText: '',
  action: () => {},
  content: null
}

export const TableCtx = createContext([])

const NoResults = ({ v }) => (
  <section>
    <Alert severity="error">
      <strong>{v.value}</strong> araması ile eşleşen herhangi bir ürün
      bulunamadı, lütfen farklı bir arama yapmayı deneyin veya{' '}
      <u onClick={v.reset} className="cursor-pointer">
        filtreyi sıfırlayın.
      </u>
    </Alert>
  </section>
)

const TableView = ({ list, editFnc, deleteFnc }) => {
  return (
    <Table
      css={{
        height: 'auto',
        minWidth: '100%'
      }}
    >
      <Table.Header>
        {HEADER_ITEMS.map((item, idx) => (
          <Table.Column
            align={idx !== 1 && idx !== 0 ? 'center' : ''}
            key={idx}
          >
            {item}
          </Table.Column>
        ))}
      </Table.Header>
      <Table.Body>
        {list.map((p) => (
          <Table.Row key={p?.ProductId}>
            <Table.Cell>
              <div className="font-semibold">{p?.ProductName}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="font-semibold">{p?.ProductSalesName}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{p?.Weight}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{p?.Height}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{p?.Width}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{p?.Length}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">{p?.Color}</div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">
                {p?.ProductPhoto === null ? (
                  <div
                    className={`mx-auto cursor-default flex gap-2 w-max px-4  transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                  >
                    <Tooltip
                      content="Bu ürüne ait herhangi bir resim veritabanımızda bulunamadı! Düzenleyerek tekrar resim yüklemesi yapınız!"
                      color="secondary"
                    >
                      <Image
                        className="rounded-xl"
                        src={'/images/logobutton.svg'}
                        alt="BoxImage"
                        width={50}
                        height={50}
                      />
                    </Tooltip>
                  </div>
                ) : (
                  <div
                    className={`mx-auto cursor-default flex gap-2 w-max px-4  transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                  >
                    <Tooltip
                      content={
                        <Image
                          className="rounded-xl"
                          src={`https://api.dnsn.com.tr/FileManager/DNSN/ProductPhotos/${p.ProductPhoto}`}
                          alt="BoxImage"
                          width={200}
                          height={175}
                        />
                      }
                      color="secondary"
                    >
                      <Image
                        className="rounded-xl"
                        src={`https://api.dnsn.com.tr/FileManager/DNSN/ProductPhotos/${p.ProductPhoto}`}
                        alt="BoxImage"
                        width={50}
                        height={50}
                      />
                    </Tooltip>
                  </div>
                )}
              </div>
            </Table.Cell>
            <Table.Cell>
              <div className="text-center">
                <div className="table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2">
                  <Tooltip content="Düzenle" color="primary">
                    <FiEdit2
                      className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                      onClick={() => editFnc(p)}
                    />
                  </Tooltip>
                  <Tooltip content="Sil" color="error">
                    <MdOutlineDelete
                      className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                      onClick={() => deleteFnc(p)}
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
        color="secondary"
        align="center"
        rowsPerPage={10}
      />
    </Table>
  )
}

const ProductsPage = () => {
  const t = 'Ürünler'
  const pageTitle = title(t)
  const [token] = findAuthToken()

  const [modal, setModal] = useState(initialmodal)
  const [isLoading, setIsLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const isCTAModal = modal.headerText.length !== 0
  const [data, setData] = useState([])

  const fetchList = async () => {
    try {
      const response = await axios.get(apiUrl('Product'), {
        headers: { Authorization: 'Bearer ' + token }
      })
      setData(response.data)
    } catch (err) {
      toast.error('Veri alınamadı!')
      console.error(err)
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  const list =
    search.length === 0
      ? data
      : search.length > 0 && searchResults.length > 0
      ? searchResults
      : []

  const closeModal = () => {
    setModal(initialmodal)
    fetchList()
  }

  const modalProps = () => ({
    open: modal.isVisible,
    width: isCTAModal ? '500px' : '90%',
    preventClose: true,
    blur: true,
    closeButton: true,
    onClose: closeModal
  })

  const modalButtonsProps = (color, fn) => ({
    className: isLoading ? 'pointer-event-none' : '',
    flat: true,
    auto: true,
    color,
    onPress: fn
  })

  const deleteProduct = (productInfo) => {
    setModal({
      isVisible: true,
      headerText: `<strong style="color:#7408a6;">${productInfo?.ProductName}</strong> ürününü silmek istediğinize emin misiniz?`,
      action: async () => {
        setIsLoading(true)
        try {
          await axios.delete(apiUrl(`Product/${productInfo?.ProductId}`), {
            headers: {
              Authorization: 'Bearer ' + token
            }
          })

          toast.success('Ürün başarıyla silindi!')
          window.location.reload()
        } catch (e) {
          toast.error(`Ürün silinirken bir sorunla karşılaştık: ${e.message}`)
        } finally {
          setIsLoading(false)
        }
      },
      content: null
    })
  }

  const editProduct = (productInfo) => {
    setModal((prevState) => ({
      ...prevState,
      isVisible: true,
      content: <EditProduct info={productInfo} />
    }))
  }

  const openProductModal = () => {
    setModal((prevState) => ({
      ...prevState,
      isVisible: true,
      content: <AddProduct />
    }))
  }

  const handleSearch = (evt) => {
    const { value } = evt.target

    const typedValue = value.trim().toLowerCase()
    const searchList = data.map((i) => i?.ProductName?.toLowerCase())
    const findProducts = searchList.filter((item) => item.includes(typedValue))

    const findProductsObject = data.filter((i) =>
      findProducts.includes(i?.ProductName?.toLowerCase())
    )

    setSearchResults(
      typedValue.length > 0 && findProductsObject.length > 0
        ? findProductsObject
        : []
    )

    setSearch(value)
  }

  const resetSearch = () => {
    setSearch('')
    setSearchResults([])
  }

  return (
    <Fragment>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Modal {...modalProps()}>
        {modal.isVisible ? (
          <Modal.Body className="flex items-center justify-center">
            {isCTAModal ? (
              <Text
                size={24}
                dangerouslySetInnerHTML={{ __html: modal.headerText }}
              />
            ) : (
              modal.content
            )}
          </Modal.Body>
        ) : null}
        {modal.isVisible && isCTAModal && (
          <Modal.Footer
            className={`grid grid-cols-2 gap-4 ${
              isLoading ? 'opacity-40' : ''
            }`}
          >
            <Button {...modalButtonsProps('error', closeModal)}>Vazgeç</Button>
            <Button {...modalButtonsProps('success', modal.action)}>
              Evet
            </Button>
          </Modal.Footer>
        )}
      </Modal>
      <Container
        title={t}
        endContent={
          <>
            <div>
              <Input
                underlined
                contentLeft={<FaCube className="text-[#7408a6]" />}
                placeholder="Ürün Arayın"
                type="search"
                value={search}
                onChange={handleSearch}
              />
            </div>
            <Button
              icon={<FaCubes size={20} fill="currentColor" />}
              color="secondary"
              onPress={openProductModal}
              flat
            >
              Ürün Ekle
            </Button>
          </>
        }
      >
        {search.length > 0 && searchResults.length === 0 ? (
          <NoResults
            v={{
              value: search,
              reset: resetSearch
            }}
          />
        ) : (
          <TableView
            list={list}
            editFnc={editProduct}
            deleteFnc={deleteProduct}
          />
        )}
      </Container>
    </Fragment>
  )
}

export default ProductsPage
