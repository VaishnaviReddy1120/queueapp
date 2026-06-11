import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import JoinQueue from './pages/JoinQueue'
import QueueStatus from './pages/QueueStatus'
import OwnerLogin from './pages/OwnerLogin'
import OwnerDashboard from './pages/OwnerDashboard'
import OwnerRegister from './pages/OwnerRegister'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/join/:shopCode" element={<JoinQueue />} />
        <Route path="/status/:shopCode/:tokenNumber" element={<QueueStatus />} />
        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/dashboard/:shopCode" element={<OwnerDashboard />} />
        <Route path="/owner/register" element={<OwnerRegister />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App