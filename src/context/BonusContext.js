import { createContext, useState } from 'react'

export const BonusContext = createContext(null)

const BonusProvider = ({ children }) => {
  const Type = useState('add_new_header')
  const Visibility = useState(false)
  const Item = useState([])

  return (
    <BonusContext.Provider value={[Type, Visibility, Item]}>
      {children}
    </BonusContext.Provider>
  )
}

export default BonusProvider
