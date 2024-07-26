import { findAuthToken } from '@/utils'
import s from '@/styles/table.module.css'
import {
  Autocomplete,
  Box,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material'
import { Tooltip, Button, Table, Modal, Text } from '@nextui-org/react'
import axios from 'axios'
import { useState, useEffect } from 'react'
import { MdOutlineDelete } from 'react-icons/md'
import { toast } from 'react-toastify'
import Criterias from '@/components/layout/criterias'
import BoxMatcing from '../layout/box-matching'
import SurveyVars from '../layout/survey-vars'
import PhotoGallery from '../photo-gallery'
import { log } from 'next/dist/server/typescript/utils'
import BoxContent from '@/components/custom/box-content'

function TabPanel(props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  )
}

export default function NewBoxDetails({ formState, id, type }) {
  const [authToken] = findAuthToken()

  const [tabIndex, setTabIndex] = useState(0)
  const [products, setProducts] = useState([])
  const [preSurveys, setPreSurveys] = useState([])
  const [productSurveys, setProductSurveys] = useState([])
  const [boxContent, setBoxContent] = useState([])
  const [visible, setVisible] = useState()
  const [deletableBoxContentID, setDeletableBoxContentID] = useState()

  const [Quantity, setQuantity] = useState(0)
  const [selectedProductId, setSelectedProductId] = useState(null)
  const [selectedPreSurvey, setSelectedPreSurvey] = useState(null)
  const [selectedProductSurvey, setSelectedProductSurvey] = useState(null)

  const handleBoxFormSubmit = async (e) => {
    e.preventDefault()

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/InsertBoxContent`,
        {
          BoxId: id,
          PreServeyId: selectedPreSurvey,
          ProductId: selectedProductId,
          ProductServeyId: selectedProductSurvey,
          Quantity
        },
        {
          headers: { Authorization: 'Bearer ' + authToken }
        }
      )

      axios
        .get(`${process.env.NEXT_PUBLIC_API_URL}/GetBoxContents/${id}`)
        .then(({ data }) => {
          setBoxContent(data)
        })

      toast('Kutu içeriği başarıyla yüklenmiştir!')
    } catch (err) {
      console.error(err)
      toast.error('Form kaydedilemedi')
    } finally {
      setQuantity(0)
      setSelectedProductId(null)
      setSelectedPreSurvey(null)
      setSelectedProductSurvey(null)

      axios
        .get('https://m.dnsn.com.tr/isurvey/pre-surveys', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        })
        .then(({ data }) => setPreSurveys(data))
    }
  }

  const closeHandler = () => {
    setVisible(false)
  }

  useEffect(() => {
    axios
      .get(`https://m.dnsn.com.tr/product/all`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      })
      .then(({ data }) => {
        // prepare for select
        const $products = data?.reduce((acc, val) => {
          acc.push({
            label: val?.ProductName,
            value: val?.ProductId
          })
          return acc
        }, [])

        setProducts($products)
      })

    /*axios
      .get(
        `${process.env.NEXT_PUBLIC_API_URL}/GetBrandPreSurveys?brandId=undefined`
      )
      .then(({ data }) => {
        const $preSurveys = data?.reduce((acc, val) => {
          acc.push({
            label: val?.Name,
            value: val?.Id
          })
          return acc
        }, [])

        setPreSurveys($preSurveys)
      })*/

    axios
      .get('https://m.dnsn.com.tr/isurvey/pre-surveys', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      })
      .then(({ data }) => setPreSurveys(data))

    axios
      .get(
        `${process.env.NEXT_PUBLIC_API_URL}/GetBrandProductSurveys?brandId=undefined`
      )
      .then(({ data }) => {
        const $productSurveys = data?.reduce((acc, val) => {
          acc.push({
            label: val?.Name,
            value: val?.Id
          })
          return acc
        }, [])

        setProductSurveys($productSurveys)
      })
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/GetBoxContents/${id}`)
      .then(({ data }) => {
        setBoxContent(data)
      })
  }, [])

  const handleAutocompleteChange = (e, _, d) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { value } = _.find((i) => i.label === e.target.textContent)

      console.log(value)
      d(value)
      return
    }

    d(null)
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Modal
        closeButton
        blur
        aria-labelledby="modal-title"
        open={visible}
        onClose={closeHandler}
      >
        <Modal.Body className="flex items-center justify-center">
          <Text id="modal-title" size={18}>
            Silmek istediğinize emin misiniz?
          </Text>
        </Modal.Body>
        <Modal.Footer className="flex items-center justify-center">
          <Button auto flat color="error" onPress={closeHandler}>
            Vazgeç
          </Button>
          <Button
            auto
            flat
            color="warning"
            onPress={async () => {
              await axios.delete(
                `${process.env.NEXT_PUBLIC_API_URL}/DeleteBoxContent/${deletableBoxContentID}`
              )
              toast.success('DNSN Kutu içeriği başarıyla silindi!')
              window.location.reload()
            }}
          >
            Eminim
          </Button>
        </Modal.Footer>
      </Modal>
      <Tabs
        value={tabIndex}
        onChange={(_, nw) => setTabIndex(nw)}
        textColor="secondary"
        indicatorColor="secondary"
        centered={true}
      >
        <Tab value={0} label="FOTOĞRAF GALERİSİ" />
        <Tab value={1} label="KUTU İÇERİĞİ" />
        <Tab value={2} label="PROFİL KRİTERLERİ" />
        <Tab value={3} label="ANKET KRİTERLERİ" />
        <Tab value={4} label="ÖN EŞLEŞME" />
        <Tab value={5} label="SON EŞLEŞME" />
      </Tabs>
      <TabPanel value={tabIndex} index={0}>
        <PhotoGallery boxId={id} />
      </TabPanel>
      <TabPanel value={tabIndex} index={1}>
        <BoxContent id={id} />
        {/*<div className="border-2 rounded-xl border-dashed border-[#7408a6] p-10">
          <form onSubmit={handleBoxFormSubmit}>
            <h1 className="font-bold text-2xl mb-4 tracking-tihgt">
              Kutu İçerik Ekleme Formu
            </h1>
            <div className="grid grid-cols-4 gap-2">
              <Autocomplete
                disablePortal
                options={products}
                onChange={(e) =>
                  handleAutocompleteChange(e, products, setSelectedProductId)
                }
                color="secondary"
                value={selectedProductId}
                renderInput={(params) => (
                  <TextField {...params} label="Ürün Adı" />
                )}
              />
              <TextField
                label="Adet"
                type="number"
                variant="outlined"
                value={Quantity}
                onChange={(e) => {
                  setQuantity(Number(e.target.value))
                }}
              />
              <Autocomplete
                disablePortal
                options={preSurveys}
                value={selectedPreSurvey}
                onChange={(e) =>
                  handleAutocompleteChange(e, preSurveys, setSelectedPreSurvey)
                }
                color="secondary"
                renderInput={(params) => (
                  <TextField {...params} label="Ön Anket" />
                )}
              />
              <Autocomplete
                disablePortal
                value={selectedProductSurvey}
                options={productSurveys}
                onChange={(e) =>
                  handleAutocompleteChange(
                    e,
                    productSurveys,
                    setSelectedProductSurvey
                  )
                }
                color="secondary"
                renderInput={(params) => (
                  <TextField {...params} label="Ürün Anket" />
                )}
              />
            </div>
            <div className="w-full">
              <Button
                color="secondary"
                type="submit"
                className="w-full mt-4"
                disabled={Quantity === 0 || !selectedProductId}
              >
                KAYDET
              </Button>
            </div>
          </form>
        </div>
        <div className="mt-8">
          <h1 className="font-bold text-2xl mb-4 tracking-tihgt">
            Kutu İçeriği
          </h1>
          <Table
            aria-label="Example table with static content"
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
          >
            <Table.Header>
              <Table.Column align="center">Ürün Adı</Table.Column>
              <Table.Column align="center">Ön Anket</Table.Column>
              <Table.Column align="center">Ürün Anket</Table.Column>
              <Table.Column align="center">Adet</Table.Column>
              <Table.Column align="center">Aksiyonlar</Table.Column>
            </Table.Header>
            <Table.Body>
              {boxContent.map((content) => (
                <Table.Row key={content?.BoxContentId}>
                  <Table.Cell>
                    <div className="text-center">
                      {
                        products.find((i) => i?.value === content?.ProductId)
                          ?.label
                      }
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {
                        preSurveys.find(
                          (i) => i?.value === content?.PreServeyId
                        )?.label
                      }
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">
                      {
                        preSurveys.find(
                          (i) => i?.value === content?.PreServeyId
                        )?.label
                      }
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center">{content?.Quantity}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div
                      className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDeletableBoxContentID(content?.BoxContentId)
                            setVisible(true)
                          }}
                        />
                      </Tooltip>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>*/}
      </TabPanel>
      <TabPanel value={tabIndex} index={2}>
        <Criterias type={2} $id={id} />
      </TabPanel>
      <TabPanel value={tabIndex} index={3}>
        <SurveyVars formState={formState} boxId={id} type={type} />
      </TabPanel>
      <TabPanel value={tabIndex} index={4}>
        <BoxMatcing boxId={id} type="pre-match" />
      </TabPanel>
      <TabPanel value={tabIndex} index={5}>
        <BoxMatcing boxId={id} type="final-match" />
      </TabPanel>
    </Box>
  )
}
