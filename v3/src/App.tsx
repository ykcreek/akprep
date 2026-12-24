import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SiteLayout } from '@/shared/layout/SiteLayout/SiteLayout'
import Home from '@/pages/Home/Home'
import Privacy from '@/pages/Legal/Privacy'
import Terms from '@/pages/Legal/Terms'
import Accessibility from '@/pages/Legal/Accessibility'
import StyleGuide from '@/pages/StyleGuide/StyleGuide'
import NotFound from '@/pages/NotFound/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/accessibility" element={<Accessibility />} />
          <Route path="/styleguide" element={<StyleGuide />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
