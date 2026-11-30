import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Workshop from './pages/Workshop'
import Derry from './pages/Derry'
import NotFound from './pages/NotFound'
import Guestbook from './pages/Guestbook'
import ArchiveTransition from './components/ArchiveTransition'

function App() {
  return (
    <>
      <ArchiveTransition />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/derry" element={<Derry />} />
        <Route path="/guestbook" element={<Guestbook />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App