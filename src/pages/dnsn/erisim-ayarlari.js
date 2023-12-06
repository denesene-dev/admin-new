import Head from 'next/head'
import LayoutContainer from '@/components/layout/content'
import { SkeletonView } from '@/utils/text-editor'
import { useState } from 'react'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import ArrowIcon from '@/icons/ArrowIcon'
import { Button, Checkbox, Text } from '@nextui-org/react'
import { dotnetFetcher } from '@/utils'
import { RiSendPlane2Line } from 'react-icons/ri'
import { toast } from 'react-toastify'

export default function Permissions({
  pages,
  roles,
  adminGroups,
  customerGroups
}) {
  const [selectedId, setSelectedId] = useState(null)
  const [checkboxState, setCheckboxState] = useState([1])
  const [adminCheckboxState, setAdminCheckboxState] = useState([1])
  const [customerCheckboxState, setCustomerCheckboxState] = useState([1])

  const current = pages.find((page) => page.link_id === selectedId) ?? {}

  const Selecter = () => {
    const handleChange = (event) => {
      const val = event.target.value
      setSelectedId(val)

      if (val !== 0) {
        const findSelectedRole = pages.find((page) => page.link_id === val)
        setCheckboxState(JSON.parse(findSelectedRole.allowed_roles))
        if (findSelectedRole.allowed_admin_groups !== null) {
          setAdminCheckboxState(
            JSON.parse(findSelectedRole.allowed_admin_groups)
          )
        } else {
          setAdminCheckboxState([])
        }
        if (findSelectedRole.allowed_customer_groups !== null) {
          setCustomerCheckboxState(
            JSON.parse(findSelectedRole.allowed_customer_groups)
          )
        } else {
          setCustomerCheckboxState([])
        }
      }
    }

    return (
      <FormControl color="secondary" variant="filled" sx={{ minWidth: 240 }}>
        <InputLabel id="selecter">Düzenlenecek Sayfa</InputLabel>
        <Select
          labelId="selecter"
          id="selecter"
          value={selectedId}
          color="secondary"
          label="Seçin"
          onChange={handleChange}
        >
          <MenuItem value={0}>Seçin</MenuItem>
          {pages?.map(({ link_id, text_content }) => (
            <MenuItem value={link_id} key={link_id}>
              {text_content}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    )
  }

  const selectAll = () => {
    const roleIDs = roles.map((role) => role.RoleId)
    const adminIDs = adminGroups.map((admin) => admin.GroupId)
    const customerIDs = customerGroups.map((customer) => customer.GroupId)
    setCheckboxState(roleIDs)
    setAdminCheckboxState(adminIDs)
    setCustomerCheckboxState(customerIDs)
  }

  const reset = () => {
    setCheckboxState([])
    setAdminCheckboxState([])
    setCustomerCheckboxState([])
  }

  const saveChanges = async () => {
    try {
      const { status } = await dotnetFetcher.put('/auth/updatePageRoles', {
        linkId: current.link_id,
        updatedRoles: checkboxState
      })
      const { status: status2 } = await dotnetFetcher.put(
        '/auth/updatePageAdminGroups',
        {
          linkId: current.link_id,
          updatedAdminGroups: adminCheckboxState
        }
      )
      const { status: status3 } = await dotnetFetcher.put(
        '/auth/updatePageCustomerGroups',
        {
          linkId: current.link_id,
          updatedCustomerGroups: customerCheckboxState
        }
      )

      if (status !== 200 || status2 !== 200 || status3 !== 200)
        throw new Error('')

      toast.success('Yetkilendirme başarıyla gerçekleşti')
    } catch (e) {
      toast.error('Başarısız işlem')
    }
  }

  return (
    <LayoutContainer
      title="Erişim Ayarları"
      endContent={<SkeletonView data={pages} whenLoad={<Selecter />} />}
    >
      <Head>
        <title>Erişim Ayarları | DNSN Admin Paneli</title>
      </Head>

      {selectedId > 0 ? (
        <>
          <div className="grid grid-cols-3">
            <Checkbox.Group
              label="Rolleri Seçiniz"
              color="secondary"
              value={checkboxState}
              onChange={setCheckboxState}
            >
              {roles?.map((role) => (
                <Checkbox
                  key={role.RoleId}
                  value={role.RoleId}
                  title={role.RoleDescription}
                >
                  {role.RoleName}
                </Checkbox>
              ))}
            </Checkbox.Group>

            <Checkbox.Group
              label="Admin Grubu Seçiniz"
              color="success"
              value={adminCheckboxState}
              onChange={setAdminCheckboxState}
            >
              {adminGroups?.map((ag) => (
                <Checkbox
                  key={ag.GroupId}
                  value={ag.GroupId}
                  title={ag.GroupDescription}
                >
                  {ag.GroupName}
                </Checkbox>
              ))}
            </Checkbox.Group>

            <Checkbox.Group
              label="Müşteri Grubu Seçiniz"
              color="warning"
              value={customerCheckboxState}
              onChange={setCustomerCheckboxState}
            >
              {customerGroups?.map((cg) => (
                <Checkbox
                  key={cg.GroupId}
                  value={cg.GroupId}
                  title={cg.GroupDescription}
                >
                  {cg.GroupName}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </div>

          <div className="flex items-center gap-2 py-2 mt-4 w-full">
            <Button
              color="secondary"
              flat
              className="w-full"
              onPress={saveChanges}
            >
              <RiSendPlane2Line className="mr-2" /> KAYDET
            </Button>
            <div className="absolute top-0 grid grid-cols-2 right-2 gap-4 mt-3">
              <Button size="sm" color="success" ghost onPress={selectAll}>
                Tümünü Seç
              </Button>
              <Button size="sm" color="error" ghost onPress={reset}>
                Sıfırla
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="absolute top-2 right-16 leading-6 flex flex-row-reverse items-end gap-4">
          <ArrowIcon />
          <Text h4>
            Düzenlemek için <br />
            sayfa seçin.
          </Text>
        </div>
      )}
    </LayoutContainer>
  )
}

export async function getServerSideProps() {
  const { data: pages } = await dotnetFetcher.get('/auth/allPages')
  const { data: roles } = await dotnetFetcher.get('/auth/allRoles')
  const { data: adminGroups } = await dotnetFetcher.get('/auth/allAdminGroups')
  const { data: customerGroups } = await dotnetFetcher.get(
    '/auth/allCustomerGroups'
  )

  return {
    props: {
      pages,
      roles,
      adminGroups,
      customerGroups
    }
  }
}
