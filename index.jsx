
import { createRoot } from 'react-dom/client'
import { Routes, Route, Navigate } from 'react-router-dom'
import Vans from './pages/Vans'
import VanDetails from './pages/VanDetails'
import Home from './pages/Home'
import SmoothRouter from './ui_components/SmoothRouter'
import HostLayout from './pages/Host/HostLayout'
import HostTabs from './pages/Host/HostTabs'
import Dashboard from "./pages/Host/Dashboard"
import Income from './pages/Host/Income'
import VansHost from './pages/Host/VansHost'
import VansDetailsHost from './pages/Host/VansDetailsHost'
import Reviews from "./pages/Host/Reviews"
import Inbox from './pages/Inbox'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import Registration from './pages/Registration'
import AuthRequired from './pages/AuthRequired'
import { UserLoginProvider } from './context/UserLoginContext'
import Trips from './pages/Trips'
import VanDetailsEdit from './pages/Host/VanDetailsEdit'
import VanRegister from './pages/Host/VanRegister'
import Hosts from './pages/Hosts'
import HostProfile from './pages/HostProfile'


function App() {
  return (
    <SmoothRouter>
    <UserLoginProvider>
      <Routes>  
          <Route path="/">
            <Route index element={<Home />} />
            <Route path="login" element={<Login />}/>
            <Route path="register" element={<Registration />} />
            <Route path="about" element={<Navigate to="/" replace />} />
            <Route path="vans" element={<Vans />} />
            <Route path="vans/:id" element={<VanDetails />} />
            <Route path="vans/hosts" element={<Hosts />}/>
            <Route path="vans/hosts/:name" element={<HostProfile />} />

            <Route element={<AuthRequired />}>
              <Route path="inbox" element={<Inbox />} />
              <Route path="host/:username" element={<HostLayout />}>
                  <Route element={<HostTabs />}>
                    <Route index element={<Dashboard/>} />
                    <Route path="vans" element={<VansHost />} />
                    <Route path="income" element={<Income />}/>
                    <Route path="reviews" element={<Reviews/>} />
                  </Route>
                  <Route path="vans/van/new" element={<VanRegister />}/>
                  <Route path="vans/:id/setting" element={<VanDetailsEdit />} />
                  <Route path="vans/:id" element={<VansDetailsHost />} />
              </Route>
              <Route path=":username" element={<Trips />}>
                  <Route index element={null} />
                  <Route path="upcoming_rental" element={null} />
                  <Route path="saved" element={null} />
                  <Route path="rental_history" element={null} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
      </Routes>
      </UserLoginProvider>
    </SmoothRouter>
  )
}

createRoot(document.getElementById('root')).render(
    <App />
)
