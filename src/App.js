import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import Home from './pages/Home';
import Paketi from './pages/Paketi';
import PaketDetalji from './pages/PaketDetalji';
import Inspiracija from './pages/Inspiracija';
import ZaMame from './pages/ZaMame';
import ONama from './pages/O nama';
import Kontakt from './pages/Kontakt';
import PravilaPrivatnosti from './pages/PravilaPrivatnosti';
import PolitikaKolacica from './pages/PolitikaKolacica';
import Kosarica from "./pages/Kosarica";
import InspiracijaDetalji from "./pages/InspiracijaDetalji";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/paketi" element={<Paketi />} />
        <Route path="/paketi/:slug" element={<PaketDetalji />} />
        <Route path="/inspiracija" element={<Inspiracija />} />
        <Route path="/za-mame" element={<ZaMame />} />
        <Route path="/o-nama" element={<ONama />} />
        <Route path="/kontakt" element={<Kontakt />} />
        <Route path="/pravila-privatnosti" element={<PravilaPrivatnosti />} />
        <Route path="/politika-kolacica" element={<PolitikaKolacica />} />
<Route path="/kosarica" element={<Kosarica />} />
<Route
  path="/inspiracija/:slug"
  element={<InspiracijaDetalji />}
/>
      </Routes>
      <Footer />
      <BackToTop />
    </BrowserRouter>
  );
}
export default App;
