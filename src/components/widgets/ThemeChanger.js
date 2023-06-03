import { useState } from 'react'
import { useTheme } from 'next-themes'
import { Button, Tooltip } from '@nextui-org/react'
import { MdOutlineWbSunny } from 'react-icons/md'
import { RiMoonFill } from 'react-icons/ri'

const ThemeChanger = () => {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  useState(() => setMounted(true))

  if (!mounted) return null

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <Button onClick={toggleTheme} light color="secondary" auto>
      <Tooltip
        content="Temayı Değiştir"
        rounded
        color="secondary"
        placement="left"
      >
        {theme === 'dark' ? (
          <MdOutlineWbSunny size={24} />
        ) : (
          <RiMoonFill size={24} />
        )}
      </Tooltip>
    </Button>
  )
}

export default ThemeChanger
