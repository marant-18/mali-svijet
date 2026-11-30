import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Header.css";

// IKONE NAVIGACIJE

function Ikona({ naziv }) {
  const putanje = {
    kosarica: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </>
    ),

    korisnik: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),

    strelica: (
      <path d="m6 9 6 6 6-6" />
    ),

    prijava: (
      <>
        <path d="M14 4h6v16h-6" />
        <path d="M3 12h12m-5-5 5 5-5 5" />
      </>
    ),

    registracija: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-2a7 7 0 0 1 14 0v2" />
        <path d="M19 8v6m-3-3h6" />
      </>
    ),

    odjava: (
      <>
        <path d="M10 4H4v16h6" />
        <path d="M9 12h12m-5-5 5 5-5 5" />
      </>
    ),

    upravljanje: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),

    izbornik: (
      <path d="M3 6h18M3 12h18M3 18h18" />
    ),

    zatvori: (
      <path d="m6 6 12 12M18 6 6 18" />
    ),
  };

  return (
    <svg
      className="ms-nav-icon"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {putanje[naziv]}
    </svg>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [brojPoklona, setBrojPoklona] = useState(0);

  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);
  const mobileButtonRef = useRef(null);
  const navigationRef = useRef(null);

  const {
    isAuthenticated,
    isAdmin,
    isKupac,
    provjeraPrijave,
    greskaProvjere,
    logout,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // BROJAČ POKLONA U KOŠARICI

  useEffect(() => {
    function osvjeziKosaricu() {
      try {
        const kosarica = JSON.parse(
          localStorage.getItem("maliSvijetKosarica") || "[]"
        );

        const ukupno = Array.isArray(kosarica)
          ? kosarica.reduce(
              (zbroj, stavka) =>
                zbroj + (Number(stavka.kolicina) || 0),
              0
            )
          : 0;

        setBrojPoklona(ukupno);
      } catch {
        setBrojPoklona(0);
      }
    }

    osvjeziKosaricu();

    window.addEventListener(
      "kosaricaPromijenjena",
      osvjeziKosaricu
    );

    window.addEventListener(
      "storage",
      osvjeziKosaricu
    );

    return () => {
      window.removeEventListener(
        "kosaricaPromijenjena",
        osvjeziKosaricu
      );

      window.removeEventListener(
        "storage",
        osvjeziKosaricu
      );
    };
  }, []);

  // ZATVARANJE IZBORNIKA PRI PROMJENI STRANICE

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  // ZATVARANJE KLIKOM IZVAN IZBORNIKA

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }

      if (
        navigationRef.current &&
        !navigationRef.current.contains(event.target) &&
        mobileButtonRef.current &&
        !mobileButtonRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, []);

  // ZATVARANJE TIPKOM ESCAPE

  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== "Escape") return;

      if (accountOpen) {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      } else if (menuOpen) {
        setMenuOpen(false);
        mobileButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [accountOpen, menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
    setAccountOpen(false);
  }

  function toggleMobileMenu() {
    setMenuOpen(!menuOpen);
    setAccountOpen(false);
  }

  function handleAccountBlur(event) {
    if (
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setAccountOpen(false);
    }
  }

  // ODJAVA KORISNIKA

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  }

  // NAZIV KORISNIČKOG IZBORNIKA

  const nazivRacuna = greskaProvjere
    ? "Moj račun"
    : isAuthenticated && isAdmin
    ? "Upravljanje"
    : isAuthenticated && isKupac
    ? "Moj Mali svijet"
    : "Moj račun";

  return (
    <header className="main-header">

      <nav
        className="ms-navbar"
        aria-label="Glavna navigacija"
      >

        <div className="container ms-navbar-inner">

          {/* LOGO */}

          <Link
            to="/"
            className="ms-brand"
            onClick={closeMenu}
          >
            <span className="ms-brand-name">
              Mali svijet
            </span>

            <span className="ms-brand-subtitle">
              Za male čarolije i velike ljubavi
            </span>
          </Link>

          {/* MOBILNI IZBORNIK */}

          <button
            ref={mobileButtonRef}
            type="button"
            className="ms-menu-toggle"
            onClick={toggleMobileMenu}
            aria-expanded={menuOpen}
            aria-controls="ms-navigation"
            aria-label={
              menuOpen
                ? "Zatvori izbornik"
                : "Otvori izbornik"
            }
          >
            <Ikona
              naziv={menuOpen ? "zatvori" : "izbornik"}
            />
          </button>

          {/* GLAVNA NAVIGACIJA */}

          <div
            ref={navigationRef}
            id="ms-navigation"
            className={
              menuOpen
                ? "ms-nav-links ms-nav-open"
                : "ms-nav-links"
            }
          >

            <NavLink
              to="/"
              end
              onClick={closeMenu}
            >
              Početna
            </NavLink>

            <NavLink
              to="/paketi"
              onClick={closeMenu}
            >
              Naši paketi
            </NavLink>

            <NavLink
              to="/inspiracija"
              onClick={closeMenu}
            >
              Inspiracija
            </NavLink>

            {/* KOŠARICA */}

            <NavLink
              to="/kosarica"
              className="ms-cart-link"
              onClick={closeMenu}
              aria-label={`Košarica, broj poklona: ${brojPoklona}`}
            >
              <Ikona naziv="kosarica" />

              <span>Košarica</span>

              {brojPoklona > 0 && (
                <span
                  className="ms-cart-count"
                  aria-hidden="true"
                >
                  {brojPoklona}
                </span>
              )}
            </NavLink>

            {/* PROVJERA PRIJAVE */}

            {provjeraPrijave ? (
              <span
                className="ms-auth-status"
                role="status"
              >
                Provjera prijave...
              </span>
            ) : (
              <div
                className="ms-account"
                ref={accountRef}
                onBlur={handleAccountBlur}
              >

                {/* GUMB KORISNIČKOG IZBORNIKA */}

                <button
                  ref={accountButtonRef}
                  type="button"
                  className={
                    accountOpen
                      ? "ms-account-toggle ms-account-open"
                      : "ms-account-toggle"
                  }
                  onClick={() =>
                    setAccountOpen(!accountOpen)
                  }
                  aria-expanded={accountOpen}
                  aria-controls="ms-account-dropdown"
                >
                  <Ikona naziv="korisnik" />

                  <span>{nazivRacuna}</span>

                  <span className="ms-account-chevron">
                    <Ikona naziv="strelica" />
                  </span>
                </button>

                {/* PADAJUĆI IZBORNIK */}

                <div
                  id="ms-account-dropdown"
                  className="ms-account-dropdown"
                  hidden={!accountOpen}
                >

                  <div className="ms-dropdown-heading">
                    <span aria-hidden="true">♡</span>

                    {isAuthenticated && !greskaProvjere
                      ? "Moj korisnički račun"
                      : "Dobro došli!"}
                  </div>

                  {greskaProvjere ? (
                    <NavLink
                      to="/prijava"
                      className="ms-dropdown-item"
                      onClick={closeMenu}
                    >
                      <Ikona naziv="prijava" />
                      Provjeri prijavu
                    </NavLink>
                  ) : isAuthenticated ? (
                    <>

                      {/* ADMINISTRATOR */}

                      {isAdmin && (
                        <NavLink
                          to="/upravljanje"
                          className="ms-dropdown-item"
                          onClick={closeMenu}
                        >
                          <Ikona naziv="upravljanje" />
                          Upravljanje
                        </NavLink>
                      )}

                      {/* KUPAC */}

                      {isKupac && (
                        <NavLink
                          to="/moj-mali-svijet"
                          className="ms-dropdown-item"
                          onClick={closeMenu}
                        >
                          <Ikona naziv="korisnik" />
                          Moj Mali svijet
                        </NavLink>
                      )}

                      {/* OSTALI KORISNICI */}

                      {!isAdmin && !isKupac && (
                        <NavLink
                          to="/moj-racun"
                          className="ms-dropdown-item"
                          onClick={closeMenu}
                        >
                          <Ikona naziv="korisnik" />
                          Moj račun
                        </NavLink>
                      )}

                      <div className="ms-dropdown-divider" />

                      <button
                        type="button"
                        className="ms-dropdown-item"
                        onClick={handleLogout}
                      >
                        <Ikona naziv="odjava" />
                        Odjava
                      </button>

                    </>
                  ) : (
                    <>

                      {/* NEPRIJAVLJENI POSJETITELJ */}

                      <NavLink
                        to="/prijava"
                        className="ms-dropdown-item"
                        onClick={closeMenu}
                      >
                        <Ikona naziv="prijava" />
                        Prijava
                      </NavLink>

                      <NavLink
                        to="/registracija"
                        className="ms-dropdown-item"
                        onClick={closeMenu}
                      >
                        <Ikona naziv="registracija" />
                        Registracija
                      </NavLink>

                    </>
                  )}

                </div>

              </div>
            )}

          </div>

        </div>

      </nav>

    </header>
  );
}

export default Header;