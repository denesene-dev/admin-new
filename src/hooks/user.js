import { decryptData } from '@/utils'
import * as React from 'react'

export const useUserData = () => {
  const [state, setState] = React.useState({})

  React.useEffect(() => {
    if (localStorage) {
      const userData = decryptData('Secure--user-data')
      setState(userData)
    }
  }, [])

  return state
}
