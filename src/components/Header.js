import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./Header.css";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [brojPoklona, setBrojPoklona] = useState(0);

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

    window.addEventListener("storage", osvjeziKosaricu);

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="main-header">
      <nav className="ms-navbar">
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
            type="button"
            className="ms-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="ms-navigation"
            aria-label={
              menuOpen
                ? "Zatvori izbornik"
                : "Otvori izbornik"
            }
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          {/* NAVIGACIJA */}
          <div
            id="ms-navigation"
            className={
              menuOpen
                ? "ms-nav-links ms-nav-open"
                : "ms-nav-links"
            }
          >
            <NavLink to="/" end onClick={closeMenu}>
              Početna
            </NavLink>

            <NavLink to="/paketi" onClick={closeMenu}>
              Naši paketi
            </NavLink>

            <NavLink to="/inspiracija" onClick={closeMenu}>
              Inspiracija
            </NavLink>

            
<NavLink
  to="/kosarica"
  className="ms-cart-link"
  onClick={closeMenu}
>
  <span aria-hidden="true">♡</span>
  <span>Košarica</span>

  {brojPoklona > 0 && (
    <span className="ms-cart-count">
      {brojPoklona}
    </span>
  )}
</NavLink>

          </div>

        </div>
      </nav>
    </header>
  );
}

export default Header;
