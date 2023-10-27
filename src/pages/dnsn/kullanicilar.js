import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Text,
  Input,
  Checkbox,
  Textarea
} from '@nextui-org/react'
import Image from 'next/image'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import s from '@/styles/table.module.css'
import { formatDate } from '@/pages/kutu/kutu-tanim'
import { useState, useEffect } from 'react'
import { TbUserPlus, TbUserMinus, TbUserEdit } from 'react-icons/tb'
import axios from 'axios'
import { toast } from 'react-toastify'
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  Typography
} from '@mui/material'
import PropTypes from 'prop-types'
import { useTheme } from '@mui/material/styles'
import { FiEdit3, FiSave } from 'react-icons/fi'

const DNSN = ({ data }) => {
  const t = 'DNSN Kullanıcı Paneli'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [token] = findAuthToken()
  const [visible, setVisible] = useState(false)
  const [cVisible, setCVisible] = useState(false)
  const [customerUsers, setCustomerUsers] = useState([])
  const [groups, setGroups] = useState([])
  const [cGroups, setCGroups] = useState([])
  const [aUserName, setAUserName] = useState('')
  const [aName, setAName] = useState('')
  const [aPassword, setAPassword] = useState('')
  const [aPhoneNumber, setAPhoneNumber] = useState('')
  const [aMail, setAMail] = useState('')
  const [customer, setCustomer] = useState('')
  const [cUserName, setCUserName] = useState('')
  const [cName, setCName] = useState('')
  const [cPassword, setCPassword] = useState('')
  const [cPhoneNumber, setCPhoneNumber] = useState('')
  const [cMail, setCMail] = useState('')

  const handler = () => setVisible(true)
  const cHandler = () => setCVisible(true)

  const closeHandler = () => {
    setVisible(false)
    setCVisible(false)
  }

  const [value, setValue] = useState(0)

  const payload = {
    Groups: [],
    User: {
      UserId: null,
      UserName: aUserName,
      FullName: aName,
      EmailAddress: aMail,
      PhoneNumber: aPhoneNumber,
      Password: aPassword,
      LastPaswordChangeDate: '',
      Groups: []
    }
  }

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const getCustomerUsers = async () => {
    const { data } = await axios.get(apiUrl(`Customer/GetUsers`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setCustomerUsers(data)
  }

  const getCustomerGroups = async () => {
    const { data } = await axios.get(apiUrl(`Customer/GetGroups`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setCustomerUsers(data)
  }
  useEffect(() => {
    getCustomerUsers()
    getCustomerGroups()
  }, [])

  const addAdminUser = async () => {
    try {
      await axios.post(apiUrl(`PostUser`), payload, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Yeni Admin Kullanıcısı başarıyla eklendi!')
    } catch (err) {
      toast.error('Admin üyesi oluşturulamadı!')
    }
  }

  const getGroups = async () => {
    const { data } = await axios.get(apiUrl(`GetGroups`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setGroups(data)
  }
  useEffect(() => {
    getGroups()
  }, [])

  function TabPanel(props) {
    const { children, value, index, ...other } = props

    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`full-width-tabpanel-${index}`}
        aria-labelledby={`full-width-tab-${index}`}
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

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Admin Kullanıcısı Ekle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <div className="grid grid-cols-2 gap-5">
            <Input
              clearable
              bordered
              rounded
              fullWidth
              color="secondary"
              label="Kullanıcı Adı"
              placeholder="Kullanıcı Adı"
              value={aUserName}
              onChange={(e) => setAUserName(e.target.value)}
            />
            <Input
              clearable
              bordered
              rounded
              fullWidth
              color="secondary"
              label="Şifre"
              type="password"
              placeholder="Şifre"
              value={aPassword}
              onChange={(e) => setAPassword(e.target.value)}
            />
          </div>
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Adı Soyadı"
            placeholder="Adı Soyadı"
            value={aName}
            onChange={(e) => setAName(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="E-Posta Adresi"
            placeholder="örn@adres.com"
            value={aMail}
            onChange={(e) => setAMail(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Telefon Numarası"
            placeholder="Telefon Numarası"
            value={aPhoneNumber}
            onChange={(e) => setAPhoneNumber(e.target.value)}
          />
          <Text color="secondary">Gruplar</Text>
          <div className="grid grid-cols-3">
            {groups.map((g) => (
              <Checkbox
                key={g.GroupId}
                isRounded
                value={g.GroupId}
                color="secondary"
                size="sm"
              >
                {g.GroupName}
              </Checkbox>
            ))}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button flat color="secondary" onClick={addAdminUser}>
              <FiSave className="mr-2" />
              KAYDET
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={cVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Müşteri Kullanıcısı Ekle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <div className="grid grid-cols-2 gap-5">
            <Input
              clearable
              bordered
              rounded
              fullWidth
              color="secondary"
              label="Kullanıcı Adı"
              placeholder="Kullanıcı Adı"
              value={cUserName}
              onChange={(e) => setCUserName(e.target.value)}
            />
            <Input
              clearable
              bordered
              rounded
              fullWidth
              color="secondary"
              label="Şifre"
              type="password"
              placeholder="Şifre"
              value={cPassword}
              onChange={(e) => setCPassword(e.target.value)}
            />
          </div>
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Adı Soyadı"
            placeholder="Adı Soyadı"
            value={cName}
            onChange={(e) => setCName(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="E-Posta Adresi"
            placeholder="örn@adres.com"
            value={cMail}
            onChange={(e) => setCMail(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Telefon Numarası"
            placeholder="Telefon Numarası"
            value={cPhoneNumber}
            onChange={(e) => setCPhoneNumber(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button flat color="secondary">
              <FiSave className="mr-2" />
              KAYDET
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Container textHead={t}>
        <Tabs
          textColor="secondary"
          indicatorColor="secondary"
          value={value}
          onChange={handleChange}
          centered
        >
          <Tab label="ADMİN" />
          <Tab label="MÜŞTERİ" />
        </Tabs>

        <TabPanel value={value} index={0}>
          <Button flat color="secondary" className="mb-4" onClick={handler}>
            <TbUserPlus className="mr-2" size={20} />
            Kullanıcı Ekle
          </Button>
          {data.length > 0 ? (
            <Table
              aria-label="Example table with static content"
              css={{
                height: 'auto',
                minWidth: '100%'
              }}
            >
              <Table.Header>
                <Table.Column>Ad Soyad</Table.Column>
                <Table.Column align="center">Kullanıcı Adı</Table.Column>
                <Table.Column align="center">E-Posta</Table.Column>
                <Table.Column align="center">Telefon</Table.Column>
                <Table.Column align="center">
                  Son Şifre Değişim Tarihi
                </Table.Column>
                <Table.Column align="center">Aksiyonlar</Table.Column>
              </Table.Header>
              <Table.Body>
                {data.map((user) => (
                  <Table.Row key="1">
                    <Table.Cell>{user.FullName}</Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.UserName}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.EmailAddress}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.PhoneNumber}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">
                        {formatDate(user.LastPaswordChangeDate)}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div
                        className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip content="Düzenle" color="primary">
                          <FiEdit3
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => onEdit(item)}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <TbUserMinus
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => onAddOption(item)}
                          />
                        </Tooltip>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          ) : (
            <div className="border-2 border-dashed border-[#7408a6] text-center rounded-2xl">
              <p className="text-slate-900 font-semibold text-xl p-12">
                DNSN Admin Platformuna hiçbir kullanıcı tanımlamadınız!
              </p>
            </div>
          )}
        </TabPanel>
        <TabPanel value={value} index={1}>
          <Button flat color="secondary" className="mb-4" onClick={cHandler}>
            <TbUserPlus className="mr-2" size={20} />
            Müşteri Ekle
          </Button>
          {customerUsers.length > 0 ? (
            <Table
              aria-label="Example table with static content"
              css={{
                height: 'auto',
                minWidth: '100%'
              }}
            >
              <Table.Header>
                <Table.Column>Ad Soyad</Table.Column>
                <Table.Column align="center">Kullanıcı Adı</Table.Column>
                <Table.Column align="center">E-Posta</Table.Column>
                <Table.Column align="center">Telefon</Table.Column>
                <Table.Column align="center">Müşteri</Table.Column>
                <Table.Column align="center">Aksiyonlar</Table.Column>
              </Table.Header>
              <Table.Body>
                {customerUsers.map((user) => (
                  <Table.Row key="1">
                    <Table.Cell>{user.Name}</Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.UserCode}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.Email}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.MobilePhone}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.CustomerName}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div
                        className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip content="Düzenle" color="primary">
                          <FiEdit3
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => onEdit(item)}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <TbUserMinus
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => onAddOption(item)}
                          />
                        </Tooltip>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          ) : (
            <div className="border-2 border-dashed border-[#7408a6] text-center rounded-2xl">
              <p className="text-slate-900 font-semibold text-xl p-12">
                DNSN Müşteri Platformuna hiçbir kullanıcı tanımlamadınız!
              </p>
            </div>
          )}
        </TabPanel>
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  checkCookie(ctx)

  return await getServerSideData('GetUsers')
}

export default DNSN
