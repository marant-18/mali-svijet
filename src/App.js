
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Header from "./components/Header";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";

import Home from "./pages/Home";
import Paketi from "./pages/Paketi";
import PaketDetalji from "./pages/PaketDetalji";
import Inspiracija from "./pages/Inspiracija";
import ZaMame from "./pages/ZaMame";
import ONama from "./pages/O nama";
import Kontakt from "./pages/Kontakt";
import PravilaPrivatnosti from "./pages/PravilaPrivatnosti";
import PolitikaKolacica from "./pages/PolitikaKolacica";
import Kosarica from "./pages/Kosarica";
import InspiracijaDetalji from "./pages/InspiracijaDetalji";
import Upravljanje from "./pages/Upravljanje";
import Prijava from "./pages/Prijava";
import UrediPaket from "./pages/UrediPaket";
import Registracija from "./pages/Registracija";
import MojMaliSvijet from "./pages/MojMaliSvijet";

// ZAŠTITA PRIJAVLJENIH KORISNIKA

function ZasticenaRuta({ children }) {
  const {
    isAuthenticated,
    provjeraPrijave,
    greskaProvjere,
    logout,
  } = useAuth();

  if (provjeraPrijave) {
    return (
      <main className="container py-5 text-center">

        <h2 style={{ color: "#79563f" }}>
          Provjeravamo prijavu ♡
        </h2>

        <p>Molimo pričekajte trenutak... 🌷</p>

      </main>
    );
  }

  if (greskaProvjere) {
    return (
      <main className="container py-5 text-center">

        <h2 style={{ color: "#79563f" }}>
          Provjera prijave nije uspjela
        </h2>

        <p role="alert">{greskaProvjere}</p>

        <button
          type="button"
          className="btn"
          onClick={logout}
          style={{
            backgroundColor: "#b88f7c",
            color: "#ffffff",
            borderRadius: "25px",
            padding: "12px 24px",
          }}
        >
          Pokušaj ponovno ♡
        </button>

      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/prijava" replace />;
  }

  return children;
}

// STRANICA ZA NEDOPUŠTEN PRISTUP

function NedopustenPristup() {
  const { logout } = useAuth();

  return (
    <main className="upravljanje-stranica py-5">

      <div className="container">

        <div
          className="card mx-auto p-5 text-center"
          style={{ maxWidth: "600px" }}
        >

          <h1>Pristup nije dopušten ♡</h1>

          <p role="alert">
            Tvoj račun nema potrebne ovlasti
            za pristup ovoj stranici.
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-3">

            <Link
              to="/"
              className="btn"
              style={{
                backgroundColor: "#b88f7c",
                color: "#ffffff",
                borderRadius: "25px",
                padding: "12px 24px",
              }}
            >
              Povratak na početnu ♡
            </Link>

            <button
              type="button"
              className="btn"
              onClick={logout}
              style={{
                border: "1px solid #b88f7c",
                color: "#79563f",
                borderRadius: "25px",
                padding: "12px 24px",
              }}
            >
              Odjavi se ♡
            </button>

          </div>

        </div>

      </div>

    </main>
  );
}

// ADMINISTRATORSKA RUTA

function AdministratorskaRuta({ children }) {
  const { isAdmin, isKupac } = useAuth();

  if (isAdmin) {
    return children;
  }

  if (isKupac) {
    return (
      <Navigate to="/moj-mali-svijet" replace />
    );
  }

  return <NedopustenPristup />;
}

// KORISNIČKA RUTA

function KorisnickaRuta({ children }) {
  const { isAdmin, isKupac } = useAuth();

  if (isKupac) {
    return children;
  }

  if (isAdmin) {
    return (
      <Navigate to="/upravljanje" replace />
    );
  }

  return <NedopustenPristup />;
}

// AUTOMATSKO OTVARANJE ODGOVARAJUĆEG RAČUNA

function MojRacun() {
  const { isAdmin, isKupac } = useAuth();

  if (isAdmin) {
    return (
      <Navigate to="/upravljanje" replace />
    );
  }

  if (isKupac) {
    return (
      <Navigate to="/moj-mali-svijet" replace />
    );
  }

  return <NedopustenPristup />;
}

// GLAVNA APLIKACIJA

function App() {
  return (
    <BrowserRouter>

      <Header />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route
          path="/paketi"
          element={<Paketi />}
        />

        <Route
          path="/paketi/:slug"
          element={<PaketDetalji />}
        />

        <Route
          path="/inspiracija"
          element={<Inspiracija />}
        />

        <Route
          path="/za-mame"
          element={<ZaMame />}
        />

        <Route
          path="/o-nama"
          element={<ONama />}
        />

        <Route
          path="/kontakt"
          element={<Kontakt />}
        />

        <Route
          path="/pravila-privatnosti"
          element={<PravilaPrivatnosti />}
        />

        <Route
          path="/politika-kolacica"
          element={<PolitikaKolacica />}
        />

        <Route
          path="/kosarica"
          element={<Kosarica />}
        />

        <Route
          path="/inspiracija/:slug"
          element={<InspiracijaDetalji />}
        />

        {/* PRIJAVA I REGISTRACIJA */}

        <Route
          path="/prijava"
          element={<Prijava />}
        />

        <Route
          path="/registracija"
          element={<Registracija />}
        />

        {/* MOJ RAČUN */}

        <Route
          path="/moj-racun"
          element={
            <ZasticenaRuta>
              <MojRacun />
            </ZasticenaRuta>
          }
        />

        {/* ADMINISTRATORSKI DASHBOARD */}

        <Route
          path="/upravljanje"
          element={
            <ZasticenaRuta>
              <AdministratorskaRuta>
                <Upravljanje />
              </AdministratorskaRuta>
            </ZasticenaRuta>
          }
        />

        {/* UREĐIVANJE PAKETA */}

        <Route
          path="/upravljanje/uredi/:id"
          element={
            <ZasticenaRuta>
              <AdministratorskaRuta>
                <UrediPaket />
              </AdministratorskaRuta>
            </ZasticenaRuta>
          }
        />

        {/* KORISNIČKI DASHBOARD */}

        <Route
          path="/moj-mali-svijet"
          element={
            <ZasticenaRuta>
              <KorisnickaRuta>
                <MojMaliSvijet />
              </KorisnickaRuta>
            </ZasticenaRuta>
          }
        />

      </Routes>

      <Footer />
      <BackToTop />

    </BrowserRouter>
  );
}

export default App;
