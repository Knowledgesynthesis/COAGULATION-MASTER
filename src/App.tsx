import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Foundations from './pages/Foundations'
import Testing from './pages/Testing'
import Mixing from './pages/Mixing'
import Factors from './pages/Factors'
import VWD from './pages/VWD'
import Bleeding from './pages/Bleeding'
import PlateletFunction from './pages/PlateletFunction'
import Thrombosis from './pages/Thrombosis'
import Anticoagulants from './pages/Anticoagulants'
import Operations from './pages/Operations'
import Cases from './pages/Cases'
import Assessment from './pages/Assessment'
import Settings from './pages/Settings'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/foundations" element={<Foundations />} />
          <Route path="/testing" element={<Testing />} />
          <Route path="/mixing" element={<Mixing />} />
          <Route path="/factors" element={<Factors />} />
          <Route path="/vwd" element={<VWD />} />
          <Route path="/bleeding" element={<Bleeding />} />
          <Route path="/platelet-function" element={<PlateletFunction />} />
          <Route path="/thrombosis" element={<Thrombosis />} />
          <Route path="/anticoagulants" element={<Anticoagulants />} />
          <Route path="/operations" element={<Operations />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
