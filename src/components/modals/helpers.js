import { VscClose as CloseIcon } from 'react-icons/vsc'

export const modalStyle = {
  position: 'absolute',
  borderRadius: '24px',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '100%',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  maxHeight: '100vh',
  maxWidth: 800,
  overflowY: 'auto'
}

export const hideSidebar = (s) => {
  const Sidebar = document.getElementById('sidebar')
  Sidebar.style.zIndex = s === true ? '999' : '999999'
}

export { CloseIcon }
