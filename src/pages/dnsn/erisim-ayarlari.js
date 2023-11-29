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

export default function Permissions({ pages, roles }) {
  const [selectedId, setSelectedId] = useState(null)
  const [checkboxState, setCheckboxState] = useState([1])

  const current = pages.find((page) => page.link_id === selectedId) ?? {}

  const Selecter = () => {
    const handleChange = (event) => {
      const val = event.target.value
      setSelectedId(val)

      if (val !== 0) {
        const findSelectedRole = pages.find((page) => page.link_id === val)
        setCheckboxState(JSON.parse(findSelectedRole.allowed_roles))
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
    setCheckboxState(roleIDs)
  }

  const reset = () => {
    setCheckboxState([])
  }

  const saveChanges = async () => {
    try {
      const { status } = await dotnetFetcher.put('/auth/updatePageRoles', {
        linkId: current.link_id,
        updatedRoles: checkboxState
      })

      if (status !== 200) throw new Error('')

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

          <div className="flex items-center gap-2 py-2 mt-4">
            <Button
              color="secondary"
              icon={<RiSendPlane2Line />}
              onPress={saveChanges}
            >
              KAYDET
            </Button>

            <Button size="xs" color="success" onPress={selectAll}>
              Tümünü Seç
            </Button>
            <Button size="xs" color="error" onPress={reset}>
              Sıfırla
            </Button>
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

  return {
    props: {
      pages,
      roles
    }
  }
}
