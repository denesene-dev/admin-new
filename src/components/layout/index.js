import Sidebar from './sidebar'
import Header from './header'
import { useRouter } from 'next/router'

const Layout = ({ children }) => {
  const { pathname } = useRouter();

  return (
    <div className="flex flex-row items-start h-full">
      {(pathname !== '/404' && pathname !== '/500') && <Sidebar />}
      
      <main className="relative w-full h-full overflow-hidden">
        <Header />
        
        <div
          className="mt-[75px] overflow-y-auto overflow-x-hidden"
          style={{ height: 'calc(100% - 75px)' }}
          id="mainContent"
        >
          {children}
        </div>
      </main>
    </div>
  )
}

export default Layout
