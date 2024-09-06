import { useCallback, useEffect, useState } from 'react'
import { Button, Collapse, Text } from '@nextui-org/react'
import {
  Autocomplete,
  TextField,
  Grid,
  List,
  Typography,
  ListItem,
  IconButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Paper,
  Stack,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material'
import { AnimatePresence, motion } from 'framer-motion'
import { RxCross2 } from 'react-icons/rx'
import { MdDoneOutline } from 'react-icons/md'
import { LuShoppingBasket } from 'react-icons/lu'
import { IoMdEye, IoMdTrash } from 'react-icons/io'
import ViewInArIcon from '@mui/icons-material/ViewInAr'
import Chip from '@mui/material/Chip'
import axios from 'axios'
import { toast } from 'react-toastify'

/**
 * Use this component inside an `AnimatePresence` component
 * to see animation.
 * @param children
 * @param delay
 * @returns {JSX.Element}
 * @constructor
 */
function AnimatedHorizontalStack({ children, delay }) {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      transition={{ duration: 0.5, delay }}
      className="w-full"
    >
      {children}
    </motion.div>
  )
}

/**
 * Detects and displays input errors from given state value.
 * @param value
 * @param fieldText
 * @returns {JSX.Element}
 * @constructor
 */
function ErrorDetector({ value, fieldText }) {
  const isValid = Boolean(value)

  return (
    <p
      className={`flex items-center gap-2 text-lg ${
        isValid ? 'text-green-500' : 'text-red-500'
      }`}
    >
      {isValid ? (
        <>
          <MdDoneOutline /> {fieldText} seçtiniz
        </>
      ) : (
        <>
          <RxCross2 /> {fieldText} seçimi yapmadınız
        </>
      )}
    </p>
  )
}

/**
 * Provides rich user experiences to handle
 * box content changes.
 * @param {number} id
 * @returns {JSX.Element}
 * @constructor
 */
export default function BoxContent({ id }) {
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [quantity, setQuantity] = useState(0)
  const [selectedPreSurvey, setSelectedPreSurvey] = useState(null)
  const [selectedProductSurvey, setSelectedProductSurvey] = useState(null)
  const [memory, setMemory] = useState([])
  const [expandedItemId, setExpandedItemId] = useState(null)
  const [preSurveys, setPreSurveys] = useState([])
  const [productSurveys, setProductSurveys] = useState([])
  const [products, setProducts] = useState([])
  const [boxContent, setBoxContent] = useState([])

  const handleSubmit = useCallback(
    (submitEvent) => {
      submitEvent.preventDefault()

      // Push new item into the collection
      setMemory((prevItems) => [
        ...prevItems,
        {
          id: crypto.randomUUID(),
          selectedProduct,
          quantity,
          selectedPreSurvey,
          selectedProductSurvey
        }
      ])

      // Reset the form state
      setSelectedProduct(null)
      setQuantity(0)
      setSelectedPreSurvey(null)
      setSelectedProductSurvey(null)
    },
    [selectedProduct, quantity, selectedPreSurvey, selectedProductSurvey]
  )

  const getBoxContent = useCallback(async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:3333/isurvey/admin/${id}/box-content`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      setBoxContent(data)
      return data
    } catch (e) {
      console.error('GET_ERROR:', e)
    }
  }, [id])

  const handleSave = useCallback(async () => {
    try {
      const items = memory.map((piece) => ({
        ProductId: piece.selectedProduct.value,
        Quantity: piece.quantity,
        PreServeyId: piece.selectedPreSurvey
          ? piece.selectedPreSurvey.value
          : null,
        ProductServeyId: piece.selectedProductSurvey
          ? piece.selectedProductSurvey.value
          : null
      }))

      await axios.post(
        `http://localhost:3333/isurvey/admin/${id}/box-content/save`,
        { items },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      setMemory([])
      getBoxContent()
      toast.success('Değişiklikler başarıyla kaydedildi!')
    } catch (e) {
      toast.error('Değişiklikler kaydedilemedi')
      console.error('SAVE ERROR:', e)
    }
  }, [memory])

  const getSurveys = useCallback(async (productId) => {
    try {
      const { data: preSurveys } = await axios.get(
        `http://localhost:3333/isurvey/admin/product/${productId}/unredeemed-pre-surveys`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      const { data: productSurveys } = await axios.get(
        `http://localhost:3333/isurvey/admin/product/${productId}/unredeemed-product-surveys`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
          }
        }
      )
      setPreSurveys(preSurveys)
      setProductSurveys(productSurveys)
    } catch (e) {
      console.error('GET SURVEYS FAILED:', e)
    }
  }, [])

  useEffect(() => {
    axios
      .get('http://localhost:3333/isurvey/admin/products', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('apiToken-v2')}`
        }
      })
      .then(({ data }) => setProducts(data))
    getBoxContent()
  }, [])

  useEffect(() => {
    if (selectedProduct) {
      // Send a get request
      getSurveys(selectedProduct.value)
    }
  }, [selectedProduct])

  return (
    <div>
      <section className="grid grid-cols-2 gap-8">
        <div className="bordered rounded-2xl py-10 px-6 !border-dnsn-purple">
          <Text className="mb-6" h3>
            Ürün Ekleyin
          </Text>

          <form onSubmit={handleSubmit}>
            <Autocomplete
              renderInput={(params) => (
                <TextField {...params} label="Ürün Seçin" color="secondary" />
              )}
              options={products}
              value={selectedProduct ? selectedProduct.value : null}
              inputValue={selectedProduct ? selectedProduct.label : ''}
              onChange={(event, newValue) => setSelectedProduct(newValue)}
              className="mb-4"
            />

            <AnimatePresence>
              {selectedProduct && (
                <>
                  <AnimatedHorizontalStack>
                    <TextField
                      label="Ürün Adedi"
                      color="secondary"
                      variant="outlined"
                      value={quantity}
                      inputProps={{ min: 1 }}
                      onChange={(event) =>
                        setQuantity(Number(event.target.value))
                      }
                      type="number"
                      fullWidth
                    />
                  </AnimatedHorizontalStack>

                  {quantity ? (
                    <>
                      <AnimatedHorizontalStack>
                        <Autocomplete
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Ön Anket Seçin"
                              color="secondary"
                            />
                          )}
                          value={
                            selectedPreSurvey ? selectedPreSurvey.value : null
                          }
                          inputValue={
                            selectedPreSurvey ? selectedPreSurvey.label : ''
                          }
                          options={preSurveys}
                          onChange={(event, newValue) =>
                            setSelectedPreSurvey(newValue)
                          }
                          className="my-4"
                        />
                      </AnimatedHorizontalStack>

                      <AnimatedHorizontalStack delay={0.25}>
                        <Autocomplete
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Ürün Anket Seçin"
                              color="secondary"
                            />
                          )}
                          value={
                            selectedProductSurvey
                              ? selectedProductSurvey.value
                              : null
                          }
                          inputValue={
                            selectedProductSurvey
                              ? selectedProductSurvey.label
                              : ''
                          }
                          options={productSurveys}
                          onChange={(event, newValue) =>
                            setSelectedProductSurvey(newValue)
                          }
                        />
                      </AnimatedHorizontalStack>
                    </>
                  ) : null}
                </>
              )}
            </AnimatePresence>

            <Button
              type="submit"
              color="secondary"
              className="w-full mt-4"
              disabled={!selectedProduct || !quantity}
              auto
              shadow
            >
              Gönder
            </Button>
          </form>

          <Collapse
            title="Ürün eklerken sorun mu yaşıyorsunuz? Sorunları görün."
            className="mt-4 small-sized-collapse-title flex flex-col gap-2"
          >
            <ErrorDetector value={selectedProduct} fieldText="Ürün" />
            <ErrorDetector value={quantity} fieldText="Ürün adedi" />
          </Collapse>
        </div>
        <div
          className="bordered py-10 px-6 rounded-b-2xl"
          style={{ borderTop: 'none' }}
        >
          {memory.length ? (
            <>
              <Typography
                className="flex items-center gap-2"
                variant="h6"
                component="div"
              >
                <LuShoppingBasket /> Eklenecek Ürünler ({memory.length})
              </Typography>
              <Grid className="mt-4" container>
                <AnimatePresence>
                  <List className="w-full" dense>
                    {memory.map((item, i) => (
                      <AnimatedHorizontalStack key={i}>
                        <Grid className="w-full" item>
                          <Paper variant="outlined" className="relative mb-2">
                            <ListItem
                              className="mb-0"
                              secondaryAction={
                                <div className="flex justify-end items-center">
                                  {(item.selectedPreSurvey ||
                                    item.selectedProductSurvey) && (
                                    <IconButton
                                      color="secondary"
                                      aria-label="expand"
                                      onClick={() =>
                                        setExpandedItemId((prevValue) => {
                                          if (prevValue === item.id) {
                                            return null
                                          }
                                          return item.id
                                        })
                                      }
                                    >
                                      <IoMdEye />
                                    </IconButton>
                                  )}

                                  <IconButton
                                    color="error"
                                    aria-label="delete"
                                    onClick={() =>
                                      setMemory((prevItems) =>
                                        prevItems.filter(
                                          ({ id }) => id !== item.id
                                        )
                                      )
                                    }
                                  >
                                    <IoMdTrash />
                                  </IconButton>
                                </div>
                              }
                            >
                              <ListItemAvatar>
                                <Avatar>
                                  <ViewInArIcon />
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={item.selectedProduct.label}
                                secondary={`${item.quantity} adet`}
                              />
                            </ListItem>

                            <AnimatePresence>
                              {expandedItemId === item.id ? (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="overflow-hidden w-full"
                                >
                                  <Stack
                                    direction="column"
                                    className="px-6 py-4"
                                    spacing={1}
                                  >
                                    {item.selectedPreSurvey && (
                                      <Chip
                                        label={`Ön Anket: ${item.selectedPreSurvey.label}`}
                                        color="success"
                                        variant="outlined"
                                      />
                                    )}
                                    {item.selectedProductSurvey && (
                                      <Chip
                                        label={`Ürün Anket: ${item.selectedProductSurvey.label}`}
                                        color="error"
                                        variant="outlined"
                                      />
                                    )}
                                  </Stack>
                                </motion.div>
                              ) : null}
                            </AnimatePresence>
                          </Paper>
                        </Grid>
                      </AnimatedHorizontalStack>
                    ))}
                  </List>
                </AnimatePresence>
              </Grid>
            </>
          ) : (
            <div className="flex justify-center flex-col h-full text-center font-semibold leading-5 text-dnsn-purple">
              Kutuya ekleyeceğiniz ürünler burada listelenecek.
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {memory.length ? (
          <AnimatedHorizontalStack>
            <Button
              color="secondary"
              className="w-full mt-4"
              onClick={handleSave}
            >
              Değişiklikleri Kaydet
            </Button>
          </AnimatedHorizontalStack>
        ) : null}
      </AnimatePresence>

      <Collapse title="Kutuya Eklediklerim" className="mt-4">
        <Text>
          {boxContent.length ? (
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 650 }} size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell align="right">Ürün Adı</TableCell>
                    <TableCell align="right">Adet</TableCell>
                    <TableCell align="right">Ön Anket</TableCell>
                    <TableCell align="right">Ürün Anket</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {boxContent.map((item) => (
                    <TableRow
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                      key={item.id}
                    >
                      <TableCell component="th" scope="row">
                        {item.id}
                      </TableCell>
                      <TableCell align="right">{item.product_name}</TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right">
                        {item.pre_survey_heading}
                      </TableCell>
                      <TableCell align="right">
                        {item.product_survey_heading}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Text>Kutunun içinde ürün bulunamadı.</Text>
          )}
        </Text>
      </Collapse>
    </div>
  )
}
