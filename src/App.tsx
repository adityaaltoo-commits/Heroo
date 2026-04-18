import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Admin from './pages/Admin';
import CmsPage from './pages/CmsPage';
import { CartProvider } from './context/CartContext';

export default function App() {
  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen bg-[#060b16]">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/admin" element={<Admin />} />

              <Route path="/services/minecraft-hosting/" element={<CmsPage />} />
              <Route path="/services/container-hosting/" element={<CmsPage />} />
              <Route path="/services/dedicated-hosting/" element={<CmsPage />} />
              <Route path="/services/ddos-protection/" element={<CmsPage />} />
              <Route path="/services/datacenter-colocation/" element={<CmsPage />} />
              <Route path="/marketplace/" element={<CmsPage />} />
              <Route path="/contact/" element={<CmsPage />} />
              <Route path="/kb/" element={<CmsPage />} />
              <Route path="/docs/devspace-cli/" element={<CmsPage />} />

              <Route path="/legal/about-us/" element={<CmsPage />} />
              <Route path="/legal/sla/client/" element={<CmsPage />} />
              <Route path="/legal/sla/colocation/" element={<CmsPage />} />
              <Route path="/legal/shulker-mc-store-tos/" element={<CmsPage />} />
              <Route path="/legal/refund-policy/" element={<CmsPage />} />
              <Route path="/legal/copyright-policy/" element={<CmsPage />} />
              <Route path="/legal/disclaimer/" element={<CmsPage />} />
              <Route path="/legal/terms-of-service/" element={<CmsPage />} />
              <Route path="/legal/privacy-policy/" element={<CmsPage />} />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
}
