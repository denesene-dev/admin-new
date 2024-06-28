import Head from 'next/head'
import Container from '@/components/layout/content'
import {
  Button,
  Table,
  Tooltip,
  Modal,
  Text,
  Textarea,
  Input,
  Checkbox
} from '@nextui-org/react'
import { getServerSideData } from '@/utils/serverSideData'
import {
  apiUrl,
  checkCookie,
  dotnetFetcher,
  findAuthToken,
  title
} from '@/utils'
import s from '@/styles/table.module.css'
import { formatDate } from '@/pages/kutu/kutu-tanim'
import { useState, useEffect } from 'react'
import {
  TbUserPlus,
  TbUserMinus,
  TbUsers,
  TbTrash,
  TbInfoCircle
} from 'react-icons/tb'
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
import { FiEdit3, FiSave } from 'react-icons/fi'
import { FaTheaterMasks } from 'react-icons/fa'
import { MdOutlineTheaterComedy } from 'react-icons/md'
import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import OutlinedInput from '@mui/material/OutlinedInput'
import Chip from '@mui/material/Chip'

const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250
    }
  }
}

function getStyles(name, personName, theme) {
  return {
    fontWeight:
      personName.indexOf(name) === -1
        ? theme.typography.fontWeightRegular
        : theme.typography.fontWeightMedium
  }
}

const DNSN = ({ data }) => {
  const t = 'DNSN Kullanıcı Paneli'
  const pageTitle = title(t)
  const [delVisible, setDelVisible] = useState(false)
  const [delUserId, setDelUserId] = useState('')
  const [delUserName, setDelUserName] = useState('')
  const [gName, setGName] = useState('')
  const [gDesc, setGDesc] = useState('')
  const [editGID, setEditGID] = useState('')
  const [delCVisible, setDelCVisible] = useState(false)
  const [delCUserId, setDelCUserId] = useState('')
  const [delCUserName, setDelCUserName] = useState('')
  const [token] = findAuthToken()
  const [visible, setVisible] = useState(false)
  const [cVisible, setCVisible] = useState(false)
  const [ucVisible, setUCVisible] = useState(false)
  const [cgVisible, setCGVisible] = useState(false)
  const [addGVisible, setAddGVisible] = useState(false)
  const [addGType, setAddGType] = useState('add')
  const [gVisible, setGVisible] = useState(false)
  const [rVisible, setRVisible] = useState(false)
  const [arVisible, setARVisible] = useState(false)
  const [uVisible, setUVisible] = useState(false)
  const [customerUsers, setCustomerUsers] = useState([])
  const [groups, setGroups] = useState([])
  const [cGroups, setCGroups] = useState([])
  const [customers, setCustomers] = useState([])
  const [roles, setRoles] = useState([])
  const [pages, setPages] = useState([])
  const [aUserName, setAUserName] = useState('')
  const [aName, setAName] = useState('')
  const [aPassword, setAPassword] = useState('')
  const [aPhoneNumber, setAPhoneNumber] = useState('')
  const [aMail, setAMail] = useState('')
  const [uaUserName, setUAUserName] = useState('')
  const [uaName, setUAName] = useState('')
  const [uaPassword, setUAPassword] = useState('')
  const [uaPhoneNumber, setUAPhoneNumber] = useState('')
  const [uaMail, setUAMail] = useState('')
  const [uaPasswordChangeDate, setUAPasswordChangeDate] = useState('')
  const [UAUserID, setUAUserID] = useState('')
  const [customer, setCustomer] = useState('')
  const [cUserName, setCUserName] = useState('')
  const [cName, setCName] = useState('')
  const [cPassword, setCPassword] = useState('')
  const [cPhoneNumber, setCPhoneNumber] = useState('')
  const [cMail, setCMail] = useState('')
  const [uCustomer, setUCustomer] = useState('')
  const [ucUserName, setUCUserName] = useState('')
  const [ucName, setUCName] = useState('')
  const [ucPassword, setUCPassword] = useState('')
  const [ucPhoneNumber, setUCPhoneNumber] = useState('')
  const [ucMail, setUCMail] = useState('')
  const [ucPasswordChangeDate, setUCPasswordChangeDate] = useState('')
  const [UCUserID, setUCUserID] = useState('')
  const [rName, setRName] = useState('')
  const [rDesc, setRDesc] = useState('')
  const [selected, setSelected] = useState(true)

  const handler = () => setVisible(true)
  const cHandler = () => setCVisible(true)

  const closeHandler = () => {
    setVisible(false)
    setCVisible(false)
    setAddGVisible(false)
    setCGVisible(false)
    setGVisible(false)
    setRVisible(false)
    setUVisible(false)
    setUCVisible(false)
    setDelVisible(false)
    setDelCVisible(false)
  }

  const closeARHandler = () => {
    setARVisible(false)
  }

  const closeAddGHandler = () => {
    setAddGVisible(false)
    setGDesc('')
    setGName('')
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

  const uaPayload = {
    Groups: [],
    User: {
      UserId: UAUserID,
      UserName: uaUserName,
      FullName: uaName,
      EmailAddress: uaMail,
      PhoneNumber: uaPhoneNumber,
      Password: uaPassword,
      LastPaswordChangeDate: uaPasswordChangeDate,
      Groups: []
    }
  }

  const cPayload = {
    Groups: [],
    User: {
      UserId: null,
      CustomerId: customer,
      Customer: null,
      UserCode: cUserName,
      Name: cName,
      Password: cPassword,
      PasswordChangeDate: '',
      Email: cMail,
      MobilePhone: cPhoneNumber
    }
  }

  const ucPayload = {
    Groups: [],
    User: {
      UserId: UCUserID,
      CustomerId: uCustomer,
      Customer: null,
      UserCode: ucUserName,
      Name: ucName,
      Password: ucPassword,
      PasswordChangeDate: ucPasswordChangeDate,
      Email: ucMail,
      MobilePhone: ucPhoneNumber
    }
  }

  const rPayload = {
    RoleName: rName,
    RoleDescription: rDesc
  }

  const gPayload = {
    GroupName: gName,
    GroupDescription: gDesc
  }

  const handleChange = (event, newValue) => {
    setValue(newValue)
  }
  const handleChange2 = (event) => {
    setCustomer(event.target.value)
  }

  const handleChange3 = (event) => {
    setUCustomer(event.target.value)
  }

  const addGroup = async () => {
    try {
      await dotnetFetcher.post(`/AddGroup`, gPayload)
      toast.success('Grup başarıyla eklendi!')
      getAdminGroups()
      closeAddGHandler()
    } catch (err) {
      toast.error('Grup oluşturulamadı!')
    }
  }

  const getCustomerUsers = async () => {
    const { data } = await axios.get(apiUrl(`Customer/GetUsers`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setCustomerUsers(data)
  }

  const getCustomers = async () => {
    const { data } = await axios.get(apiUrl(`GetCustomersIdAndName`), {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
    setCustomers(data)
  }

  const getAdminGroups = async () => {
    const { data } = await dotnetFetcher.get(`/GetAdminGroups`)
    setGroups(data)
  }

  const getCustomerGroups = async () => {
    const { data } = await dotnetFetcher.get(`/GetCustomerGroups`)
    setCGroups(data)
  }

  const getRoles = async () => {
    const { data } = await dotnetFetcher.get(`/GetRoles`)
    setRoles(data)
  }

  const getPages = async () => {
    const { data } = await dotnetFetcher.get(`/auth/allPages`)
    setPages(data)
  }

  useEffect(() => {
    getCustomerUsers()
    getCustomerGroups()
    getCustomers()
    getAdminGroups()
    getRoles()
    getPages()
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

  const updateAdminUser = async () => {
    try {
      await axios.put(apiUrl(`PutUser`), uaPayload, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Admin Kullanıcısı başarıyla düzenlendi!')
    } catch (err) {
      toast.error('Admin kullanıcısı düzenlenemedi!')
    }
  }

  const updateCustomerUser = async () => {
    try {
      await axios.put(apiUrl(`Customer/PutUser`), ucPayload, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Müşteri Kullanıcısı başarıyla düzenlendi!')
    } catch (err) {
      toast.error('Müşteri kullanıcısı düzenlenemedi!')
    }
  }

  const deleteAdminUser = async () => {
    try {
      await dotnetFetcher.delete(`DeleteUser/${delUserId}`, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Admin Kullanıcısı başarıyla silindi!')
      getServerSideData()
    } catch (err) {
      toast.error('Admin kullanıcısı silinemedi!')
    }
  }

  const deleteCustomerUser = async () => {
    try {
      await dotnetFetcher.delete(`DeleteCustomerUser/${delCUserId}`, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Müşteri Kullanıcısı başarıyla silindi!')
    } catch (err) {
      toast.error('Müşteri kullanıcısı silinemedi!')
    }
  }

  const ugPayload = {
    GroupName: gName,
    GroupDescription: gDesc
  }

  const updateAdminGroup = async () => {
    try {
      await dotnetFetcher.put(`/UpdateGroup/${editGID}`, ugPayload)
      toast.success('Grup başarıyla güncellendi!')
      getAdminGroups()
      closeAddGHandler()
    } catch (err) {
      toast.error('Grup güncellenemedi!')
    }
  }

  const deleteAdminGroup = async () => {
    try {
      await dotnetFetcher.delete(`/DeleteAdminGroup/${editGID}`)
      toast.success('Admin Grubu başarıyla silindi!')
      getAdminGroups()
      closeAddGHandler()
    } catch (err) {
      toast.error('Admin grubu silinemedi!')
    }
  }

  const addCustomerUser = async () => {
    try {
      await axios.post(apiUrl(`Customer/PostUser`), cPayload, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Yeni Müşteri Kullanıcısı başarıyla eklendi!')
    } catch (err) {
      toast.error('Müşteri Kullanıcısı oluşturulamadı!')
    }
  }

  const addRole = async () => {
    try {
      await dotnetFetcher.post(`AddRole`, rPayload, {
        headers: {
          Authorization: 'Bearer ' + token
        }
      })
      toast.success('Rol başarıyla eklendi!')
    } catch (err) {
      toast.error('Rol oluşturulamadı!')
    }
  }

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

  const theme = useTheme()
  const [personName, setPersonName] = React.useState([])

  const selectChange = (event) => {
    const {
      target: { value }
    } = event
    setPersonName(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value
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
        open={delVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Admin Kullanıcı Silme
          </Text>
        </Modal.Header>
        <Modal.Body>
          <p className="text-center">
            Seçili admin kullanıcısı:{' '}
            <b className="text-[#7408a6]">{delUserName}</b>
            <br />
            Admin Kullanıcısı silme işlemini sürdürmek istediğinize emin
            misiniz?
          </p>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button
              flat
              color="error"
              onClick={() => {
                deleteAdminUser()
                setDelVisible(false)
              }}
            >
              <TbUserMinus className="mr-2" />
              Eminim
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={delCVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Müşteri Kullanıcı Silme
          </Text>
        </Modal.Header>
        <Modal.Body>
          <p className="text-center">
            Seçili müşteri kullanıcısı:{' '}
            <b className="text-[#7408a6]">{delCUserName}</b>
            <br />
            Müşteri Kullanıcısı silme işlemini sürdürmek istediğinize emin
            misiniz?
          </p>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button
              flat
              color="error"
              onClick={() => {
                deleteCustomerUser()
                setDelCVisible(false)
              }}
            >
              <TbUserMinus className="mr-2" />
              Eminim
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={arVisible}
        onClose={closeARHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Rol Ekle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Rol Adı"
            placeholder="Rol Adı"
            value={rName}
            onChange={(e) => setRName(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Rol Açıklaması"
            placeholder="Rol Açıklaması"
            value={rDesc}
            onChange={(e) => setRDesc(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button flat color="secondary" onClick={addRole}>
              <FiSave className="mr-2" />
              KAYDET
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        width="1700px"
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
          <div className="grid grid-cols-2">
            <div className="px-12 p-8 border-[#7408a660] border-solid rounded-3xl shadow-md border-[2px] gap-8">
              <div className="grid grid-cols-2 gap-5 mb-3">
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
                className="mb-3"
                color="secondary"
                label="Adı Soyadı"
                placeholder="Adı Soyadı"
                value={aName}
                onChange={(e) => setAName(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-5 mb-2">
                <Input
                  clearable
                  bordered
                  rounded
                  fullWidth
                  className="mb-3"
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
                  className="mb-3"
                  color="secondary"
                  label="Telefon Numarası"
                  placeholder="Telefon Numarası"
                  value={aPhoneNumber}
                  onChange={(e) => setAPhoneNumber(e.target.value)}
                />
              </div>
              <Box>
                <FormControl fullWidth>
                  <InputLabel id="demo-simple-select-label" color="secondary">
                    Roller
                  </InputLabel>
                  <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    label="Roller"
                    onChange={handleChange}
                    className="mb-2"
                    color="secondary"
                    disabled={selected}
                  >
                    {roles.map((role) => (
                      <MenuItem key={role.RoleId} value={role.RoleName}>
                        {role.RoleName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Text color="secondary">Gruplar</Text>
              <div className="grid grid-cols-6">
                {groups.map((g) => (
                  <Checkbox
                    isDisabled={selected}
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
            </div>
            <div className="flex flex-col px-8">
              <div className="flex items-center justify-between">
                <p className="flex items-center justify-center text-gray-500">
                  <TbInfoCircle className="mr-1" />
                  Kullanıcının erişebileceği sayfaları özelleştirmek için
                  etkinleştirin.
                </p>
                <Checkbox
                  isSelected={selected}
                  color="secondary"
                  onChange={setSelected}
                >
                  <p className="text-md">Özelleştir</p>
                </Checkbox>
              </div>
              <p className="text-[#7408a6] font-semibold mt-2">
                Erişebileceği Sayfalar
              </p>
              <FormControl className="w-full" sx={{ m: 1, width: 300 }}>
                <InputLabel color="secondary" id="demo-multiple-chip-label">
                  Sayfalar
                </InputLabel>
                <Select
                  disabled={!selected}
                  color="secondary"
                  labelId="demo-multiple-chip-label"
                  id="demo-multiple-chip"
                  multiple
                  value={personName}
                  onChange={selectChange}
                  input={
                    <OutlinedInput id="select-multiple-chip" label="Sayfalar" />
                  }
                  renderValue={(selectedPages) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selectedPages.map((value) => (
                        <Chip
                          color={selected ? 'secondary' : 'default'}
                          key={value}
                          label={value}
                        />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {pages.map((page) => (
                    <MenuItem key={page.link_id} value={page.text_content}>
                      {page.text_content}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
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
        open={uVisible}
        onClose={closeHandler}
        width="1700px"
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Admin Kullanıcısı Düzenle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <div className="grid grid-cols-2">
            <div className="px-12 p-8 border-[#7408a660] border-solid rounded-3xl shadow-md border-[2px] gap-8">
              <div className="grid grid-cols-2 gap-5 mb-3">
                <Input
                  clearable
                  bordered
                  rounded
                  fullWidth
                  color="secondary"
                  label="Kullanıcı Adı"
                  placeholder="Kullanıcı Adı"
                  value={uaUserName}
                  onChange={(e) => setUAUserName(e.target.value)}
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
                  value={uaPassword}
                  onChange={(e) => setUAPassword(e.target.value)}
                />
              </div>
              <Input
                clearable
                bordered
                rounded
                fullWidth
                className="mb-3"
                color="secondary"
                label="Adı Soyadı"
                placeholder="Adı Soyadı"
                value={uaName}
                onChange={(e) => setUAName(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-5 mb-3">
                <Input
                  clearable
                  bordered
                  rounded
                  fullWidth
                  color="secondary"
                  label="E-Posta Adresi"
                  placeholder="örn@adres.com"
                  value={uaMail}
                  onChange={(e) => setUAMail(e.target.value)}
                />
                <Input
                  clearable
                  bordered
                  rounded
                  fullWidth
                  color="secondary"
                  label="Telefon Numarası"
                  placeholder="Telefon Numarası"
                  value={uaPhoneNumber}
                  onChange={(e) => setUAPhoneNumber(e.target.value)}
                />
              </div>

              <Box>
                <FormControl fullWidth>
                  <InputLabel id="demo-simple-select-label" color="secondary">
                    Roller
                  </InputLabel>
                  <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    label="Roller"
                    onChange={handleChange}
                    className="mb-2"
                    color="secondary"
                    disabled={selected}
                  >
                    {roles.map((role) => (
                      <MenuItem key={role.RoleId} value={role.RoleName}>
                        {role.RoleName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Text color="secondary">Gruplar</Text>
              <div className="grid grid-cols-6">
                {groups.map((g) => (
                  <Checkbox
                    isDisabled={selected}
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
            </div>
            <div className="flex flex-col px-8">
              <div className="flex items-center justify-between">
                <p className="flex items-center justify-center text-gray-500">
                  <TbInfoCircle className="mr-1" />
                  Kullanıcının erişebileceği sayfaları özelleştirmek için
                  etkinleştirin.
                </p>
                <Checkbox
                  isSelected={selected}
                  color="secondary"
                  onChange={setSelected}
                >
                  <p className="text-md">Özelleştir</p>
                </Checkbox>
              </div>
              <p className="text-[#7408a6] font-semibold mt-2">
                Erişebileceği Sayfalar
              </p>
              <FormControl className="w-full" sx={{ m: 1, width: 300 }}>
                <InputLabel color="secondary" id="demo-multiple-chip-label">
                  Sayfalar
                </InputLabel>
                <Select
                  disabled={!selected}
                  color="secondary"
                  labelId="demo-multiple-chip-label"
                  id="demo-multiple-chip"
                  multiple
                  value={personName}
                  onChange={selectChange}
                  input={
                    <OutlinedInput id="select-multiple-chip" label="Sayfalar" />
                  }
                  renderValue={(selectedPages) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selectedPages.map((value) => (
                        <Chip
                          color={selected ? 'secondary' : 'default'}
                          key={value}
                          label={value}
                        />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {pages.map((page) => (
                    <MenuItem key={page.link_id} value={page.text_content}>
                      {page.text_content}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button
              flat
              color="secondary"
              onClick={() => {
                updateAdminUser()
                setUVisible(false)
              }}
            >
              <FiEdit3 className="mr-2" />
              DÜZENLE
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
          <FormControl
            color="secondary"
            variant="filled"
            sx={{ minWidth: 240 }}
          >
            <InputLabel id="selecter">Kullanıcı Müşteri</InputLabel>
            <Select
              labelId="selecter"
              id="selecter"
              value={customer}
              color="secondary"
              label="Seçin"
              onChange={handleChange2}
            >
              {customers?.map(
                ({ CustomerId: CustomerId, CustomerName: CustomerName }) => (
                  <MenuItem value={CustomerId} key={CustomerId}>
                    {CustomerName}
                  </MenuItem>
                )
              )}
            </Select>
          </FormControl>
          <div className="grid grid-cols-2 mt-4 gap-5">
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
            <Button flat color="secondary" onClick={addCustomerUser}>
              <FiSave className="mr-2" />
              KAYDET
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={ucVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Müşteri Kullanıcısı Düzenle
          </Text>
        </Modal.Header>
        <Modal.Body>
          <FormControl
            color="secondary"
            variant="filled"
            sx={{ minWidth: 240 }}
          >
            <InputLabel id="selecter">Kullanıcı Müşteri</InputLabel>
            <Select
              labelId="selecter"
              id="selecter"
              value={uCustomer}
              color="secondary"
              label="Seçin"
              onChange={handleChange3}
            >
              {customers?.map(
                ({ CustomerId: CustomerId, CustomerName: CustomerName }) => (
                  <MenuItem value={CustomerId} key={CustomerId}>
                    {CustomerName}
                  </MenuItem>
                )
              )}
            </Select>
          </FormControl>
          <div className="grid grid-cols-2 mt-4 gap-5">
            <Input
              clearable
              bordered
              rounded
              fullWidth
              color="secondary"
              label="Kullanıcı Adı"
              placeholder="Kullanıcı Adı"
              value={ucUserName}
              onChange={(e) => setUCUserName(e.target.value)}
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
              value={ucPassword}
              onChange={(e) => setUCPassword(e.target.value)}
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
            value={ucName}
            onChange={(e) => setUCName(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="E-Posta Adresi"
            placeholder="örn@adres.com"
            value={ucMail}
            onChange={(e) => setUCMail(e.target.value)}
          />
          <Input
            clearable
            bordered
            rounded
            fullWidth
            color="secondary"
            label="Telefon Numarası"
            placeholder="Telefon Numarası"
            value={ucPhoneNumber}
            onChange={(e) => setUCPhoneNumber(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <div className="flex items-center justify-center w-full">
            <Button flat color="secondary" onClick={updateCustomerUser}>
              <FiEdit3 className="mr-2" />
              DÜZENLE
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={cgVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            Müşteri Kullanıcı Grupları
          </Text>
        </Modal.Header>
        <Modal.Body>
          {cGroups.length > 0 ? (
            <>
              <div>
                <Table
                  aria-label="Example table with static content"
                  css={{
                    height: 'auto',
                    minWidth: '100%'
                  }}
                >
                  <Table.Header>
                    <Table.Column>Grup Adı</Table.Column>
                    <Table.Column align="center">Aksiyonlar</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {cGroups.map((g) => (
                      <Table.Row key={g.GroupId}>
                        <Table.Cell>{g.GroupName}</Table.Cell>
                        <Table.Cell>
                          <div
                            className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip content="Düzenle" color="primary">
                              <FiEdit3
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                            <Tooltip content="Sil" color="error">
                              <TbTrash
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-[#7408a6] rounded-2xl p-10 text-center font-semibold">
              Müşteri Grubu bulunamadı!
            </div>
          )}
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={addGVisible}
        onClose={closeAddGHandler}
        width="500px"
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold overflow-hidden"
            id="modal-title"
            size={18}
          >
            {addGType === 'add' && 'Grup Ekle'}
            {addGType === 'edit' && 'Grup Güncelle'}
            {addGType === 'delete' && 'Grup Sil'}
          </Text>
        </Modal.Header>
        <Modal.Body className="overflow-hidden">
          {addGType === 'add' || addGType === 'edit' ? (
            <>
              <Input
                clearable
                bordered
                rounded
                fullWidth
                color="secondary"
                label="Grup Adı"
                placeholder="Grup Adı"
                value={gName}
                onChange={(e) => setGName(e.target.value)}
              />
              <Textarea
                clearable
                bordered
                rounded
                fullWidth
                color="secondary"
                label="Grup Açıklaması"
                placeholder="Grup Açıklaması"
                value={gDesc}
                onChange={(e) => setGDesc(e.target.value)}
              />
              <p className="text-[#7828C8] text-sm -my-1 mb-1">
                Grubun Erişebileceği Sayfalar
              </p>
              <FormControl className="w-full" sx={{ m: 1, width: 300 }}>
                <InputLabel color="secondary" id="demo-multiple-chip-label">
                  Sayfalar
                </InputLabel>
                <Select
                  disabled={!selected}
                  color="secondary"
                  labelId="demo-multiple-chip-label"
                  id="demo-multiple-chip"
                  multiple
                  value={personName}
                  onChange={selectChange}
                  input={
                    <OutlinedInput id="select-multiple-chip" label="Sayfalar" />
                  }
                  renderValue={(selectedPages) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selectedPages.map((value) => (
                        <Chip
                          color={selected ? 'secondary' : 'default'}
                          key={value}
                          label={value}
                        />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {pages.map((page) => (
                    <MenuItem key={page.link_id} value={page.text_content}>
                      {page.text_content}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <div className="flex items-center justify-center w-full mt-4">
                <Button
                  flat
                  color="secondary"
                  onClick={() => {
                    addGType === 'add' ? addGroup() : updateAdminGroup()
                  }}
                  disabled={!gName || !gDesc}
                >
                  <FiSave className="mr-2" />
                  KAYDET
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-center">
                <b className="text-[#7408a6]">{gName}</b> isimli Admin Grubunu
                silmek istediğinize emin misiniz?
              </p>
              <div className="flex items-center justify-center w-full mt-4">
                <Button
                  flat
                  color="error"
                  onClick={() => {
                    deleteAdminGroup()
                    setAddGVisible(false)
                  }}
                >
                  <TbUserMinus className="mr-2" />
                  Eminim
                </Button>
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>

      <Modal
        width="600px"
        closeButton
        aria-labelledby="modal-title"
        open={gVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <div className="flex flex-col w-full gap-3">
            <Text
              className="text-[#7408a6] font-semibold"
              id="modal-title"
              size={18}
            >
              Admin Kullanıcı Grupları
            </Text>
            <Button
              flat
              color="secondary"
              onClick={() => {
                setAddGType('add')
                setGName('')
                setGDesc('')
                setAddGVisible(true)
              }}
            >
              Admin Grubu Ekle
            </Button>
          </div>
        </Modal.Header>
        <Modal.Body>
          {groups.length > 0 ? (
            <>
              <div>
                <Table
                  bordered
                  lined
                  shadow={false}
                  aria-label="Example table with static content"
                  css={{
                    height: 'auto',
                    minWidth: '100%'
                  }}
                >
                  <Table.Header>
                    <Table.Column>Grup Adı</Table.Column>
                    <Table.Column>Grup Açıklaması</Table.Column>
                    <Table.Column align="center">Aksiyonlar</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {groups.map((g) => (
                      <Table.Row key={g.GroupId}>
                        <Table.Cell>{g.GroupName}</Table.Cell>
                        <Table.Cell>{g.GroupDescription}</Table.Cell>
                        <Table.Cell>
                          <div
                            className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip content="Düzenle" color="primary">
                              <FiEdit3
                                onClick={() => {
                                  setEditGID(g.GroupId)
                                  setAddGType('edit')
                                  setAddGVisible(true)
                                  setGName(g.GroupName)
                                  setGDesc(g.GroupDescription)
                                }}
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                            <Tooltip content="Sil" color="error">
                              <TbTrash
                                onClick={() => {
                                  setEditGID(g.GroupId)
                                  setAddGType('delete')
                                  setAddGVisible(true)
                                  setGName(g.GroupName)
                                  setGDesc(g.GroupDescription)
                                }}
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-[#7408a6] rounded-2xl p-10 text-center font-semibold">
              Admin Grubu bulunamadı!
            </div>
          )}
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Modal
        closeButton
        width="700px"
        aria-labelledby="modal-title"
        open={rVisible}
        onClose={closeHandler}
      >
        <Modal.Header>
          <Text
            className="text-[#7408a6] font-semibold"
            id="modal-title"
            size={18}
          >
            DNSN Sistem Rolleri
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Button
            flat
            color="secondary"
            className="mb-4"
            onClick={() => setARVisible(true)}
          >
            <MdOutlineTheaterComedy size={24} className="mr-3" />
            Rol Ekle
          </Button>
          {roles.length > 0 ? (
            <>
              <div>
                <Table
                  aria-label="Example table with static content"
                  css={{
                    height: 'auto',
                    minWidth: '100%'
                  }}
                >
                  <Table.Header>
                    <Table.Column>Rol Adı</Table.Column>
                    <Table.Column>Rol Açıklaması</Table.Column>
                    <Table.Column align="center">Aksiyonlar</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {roles.map((g) => (
                      <Table.Row key={g.RoleId}>
                        <Table.Cell>
                          <p className="text-[#7408a6] font-semibold">
                            {g.RoleName}
                          </p>
                        </Table.Cell>
                        <Table.Cell>
                          {g.RoleDescription.length > 50 ? (
                            <Tooltip content={g.Description} color="primary">
                              Açıklama için lütfen üzerine gelin.
                              <FiEdit3
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                          ) : (
                            <p>{g.Description}</p>
                          )}
                        </Table.Cell>
                        <Table.Cell>
                          <div
                            className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                          >
                            <Tooltip content="Düzenle" color="primary">
                              <FiEdit3
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                            <Tooltip content="Sil" color="error">
                              <TbTrash
                                className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                              />
                            </Tooltip>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-[#7408a6] rounded-2xl p-10 text-center font-semibold">
              Daha önce oluşturulmuş bir &apos;Rol&apos; bulunamadı!
            </div>
          )}
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>

      <Container
        textHead={t}
        endContent={
          <div className="w-full flex absolute px-12 items-end justify-end">
            <Button flat color="secondary" onClick={() => setRVisible(true)}>
              <FaTheaterMasks className="mr-3" size={20} />
              Roller
            </Button>
          </div>
        }
      >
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
          <div className="grid grid-cols-2 w-full">
            <div className="flex items-start justify-start">
              <Button flat color="secondary" className="mb-4" onClick={handler}>
                <TbUserPlus className="mr-2" size={20} />
                Admin Kullanıcısı Ekle
              </Button>
            </div>
            <div className="flex items-end justify-end">
              <Button
                flat
                color="secondary"
                className="mb-4"
                onClick={() => setGVisible(true)}
              >
                <TbUsers className="mr-2" size={20} />
                Admin Gruplarını Görüntüle
              </Button>
            </div>
          </div>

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
                      <div className="text-center text-[#7408a6] font-semibold">
                        {user.UserName}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center text-[#ff4800] font-semibold">
                        {user.EmailAddress}
                      </div>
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
                            onClick={() => {
                              setUVisible(true)
                              setUAUserID(user.UserId)
                              setUAUserName(user.UserName)
                              setUAPassword(user.Password)
                              setUAName(user.FullName)
                              setUAMail(user.EmailAddress)
                              setUAPhoneNumber(user.PhoneNumber)
                              setUAPasswordChangeDate(
                                user.LastPaswordChangeDate
                              )
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <TbUserMinus
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setDelUserId(user.UserId)
                              setDelUserName(user.FullName)
                              setDelVisible(true)
                            }}
                          />
                        </Tooltip>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
              {data.length > 9 && (
                <Table.Pagination
                  shadow
                  color="secondary"
                  align="center"
                  rowsPerPage={9}
                  onPageChange={(page) => console.log({ page })}
                />
              )}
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
          <div className="grid grid-cols-2 w-full">
            <div className="flex items-start justify-start">
              <Button
                flat
                color="secondary"
                className="mb-4"
                onClick={cHandler}
              >
                <TbUserPlus className="mr-2" size={20} />
                Müşteri Kullanıcısı Ekle
              </Button>
            </div>
            <div className="flex items-end justify-end">
              <Button
                flat
                color="secondary"
                className="mb-4"
                onClick={() => setCGVisible(true)}
              >
                <TbUsers className="mr-2" size={20} />
                Müşteri Gruplarını Görüntüle
              </Button>
            </div>
          </div>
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
                      <div className="text-center text-[#7408a6] font-semibold">
                        {user.UserCode}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.Email}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center">{user.MobilePhone}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="text-center text-[#ff4800] font-semibold">
                        {user.CustomerName}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div
                        className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                      >
                        <Tooltip content="Düzenle" color="primary">
                          <FiEdit3
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setUCVisible(true)
                              setUCUserID(user.UserId)
                              setUCustomer(user.CustomerId)
                              setUCUserName(user.UserCode)
                              setUCPassword(user.Password)
                              setUCName(user.Name)
                              setUCMail(user.Email)
                              setUCPhoneNumber(user.MobilePhone)
                              setUCPasswordChangeDate(user.PaswordChangeDate)
                            }}
                          />
                        </Tooltip>
                        <Tooltip content="Sil" color="error">
                          <TbUserMinus
                            className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                            onClick={() => {
                              setDelCUserId(user.UserId)
                              setDelCUserName(user.Name)
                              setDelCVisible(true)
                            }}
                          />
                        </Tooltip>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
              {customerUsers.length > 9 && (
                <Table.Pagination
                  shadow
                  color="secondary"
                  align="center"
                  rowsPerPage={9}
                  onPageChange={(page) => console.log({ page })}
                />
              )}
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
