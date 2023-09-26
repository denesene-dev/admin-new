import styles from '@/styles/header.module.css'
import { Avatar, Text, Dropdown, Modal, Button, Grid } from '@nextui-org/react'
import { useCookies } from 'react-cookie'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import WeatherWidget from '@/components/widgets/weatherService'
import ThemeChanger from '@/components/widgets/ThemeChanger'

const Header = () => {
  const router = useRouter()
  const removeCookie = useCookies(['adminUser'])[2];
  const [showModal, setShowModal] = useState(false)

  const handleDropdownAction = (key) => {
    if (key === 'logout') {
      setShowModal(true)
    }
  }

  const handleLogout = () => {
    removeCookie(['adminUser'], {
      path: "/"
    })
    router.reload()
  }

  useEffect(() => {
    // modal helper ---/-- sidebar zIndex
    const Sidebar = document.getElementById('sidebar')
    Sidebar.style.zIndex = showModal === true ? '999' : '999999'
  }, [showModal])

  return (
    <div className={styles.app_header}>
      <Modal
        closeButton
        aria-labelledby="logout-modal"
        open={showModal}
        onClose={() => setShowModal(false)}
        blur
      >
        <Modal.Header>
          <Text b size={18}>
            Oturum sonlandırılsın mı?
          </Text>
        </Modal.Header>
        <Modal.Body>
          <Grid.Container gap={2} justify="center">
            <Grid xs={6}>
              <Button
                color="primary"
                className="w-full"
                auto
                onPress={() => setShowModal(false)}
              >
                Vazgeç
              </Button>
            </Grid>
            <Grid xs={6}>
              <Button
                color="error"
                className="w-full"
                auto
                onPress={handleLogout}
              >
                Çıkış Yap
              </Button>
            </Grid>
          </Grid.Container>
        </Modal.Body>
      </Modal>
      <div className="flex items-center justify-between w-full h-full px-4">
        <WeatherWidget />
        <div className="flex items-center justify-end gap-4">
          <ThemeChanger />
          <Dropdown placement="bottom-right">
            <Dropdown.Trigger>
              <div className="inline-flex justify-between items-center px-2 gap-2 select-none cursor-pointer">
                <div className="py-1 flex flex-col text-right">
                  <Text
                    span
                    size={17}
                    css={{
                      textGradient: '45deg, $blue600 -20%, $pink600 50%',
                      whiteSpace: 'nowrap'
                    }}
                    weight="bold"
                  >
                    Murat Aydın
                  </Text>
                  <Text p size="$xs">
                    Admin Kullanıcısı
                  </Text>
                </div>
                <Avatar
                  size="md"
                  color="secondary"
                  src="https://storyset.com/images/avatar-bro.svg"
                  bordered
                  squared
                />
              </div>
            </Dropdown.Trigger>
            <Dropdown.Menu
              color="secondary"
              aria-label="Avatar Actions"
              onAction={handleDropdownAction}
            >
              <Dropdown.Item key="profile" css={{ height: '$18' }}>
                <Text b color="inherit" css={{ d: 'flex' }}>
                  Giriş Yapıldı
                </Text>
                <Text b color="inherit" css={{ d: 'flex' }}>
                  @maydin
                </Text>
              </Dropdown.Item>
              <Dropdown.Item key="logout" color="error" withDivider>
                Çıkış Yap
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </div>
    </div>
  )
}

export default Header
