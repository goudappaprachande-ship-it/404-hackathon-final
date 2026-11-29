import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Workshop from './pages/Workshop'
import Derry from './pages/Derry'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/workshop" element={<Workshop />} />
      <Route path="/derry" element={<Derry />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App