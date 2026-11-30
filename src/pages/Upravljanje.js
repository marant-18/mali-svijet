import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PostavkeTrgovine from "../components/PostavkeTrgovine";
import "./Upravljanje.css";

const API_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/paket";

function Upravljanje() {
  const [brojPaketa, setBrojPaketa] = useState(null);
  const [paketi, setPaketi] = useState([]);
  const [greska, setGreska] = useState("");

  const [statusOvlasti, setStatusOvlasti] = useState(
    "Provjeravamo ovlasti..."
  );

  const { token, nadimak, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/prijava", { replace: true });
  }

  function otvoriPostavke() {
    document
      .getElementById("postavke-trgovine")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  function otvoriNarudzbe() {
    document
      .getElementById("narudzbe-trgovine")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiPakete() {
      try {
        const response = await fetch(
          `${API_URL}?per_page=100`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Nije moguće dohvatiti pakete.");
        }

        const paketi = await response.json();

        if (!Array.isArray(paketi)) {
          throw new Error("Neispravni podaci iz WordPressa.");
        }

        setBrojPaketa(paketi.length);
        setPaketi(paketi);
      } catch (error) {
        if (error.name !== "AbortError") {
          setGreska(error.message);
        }
      }
    }

    dohvatiPakete();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function provjeriOvlasti() {
      setStatusOvlasti("Provjeravamo ovlasti...");

      try {
        const response = await fetch(
          `${API_URL}/447?context=edit`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        if (response.ok) {
          setStatusOvlasti(
            "Pristup podacima za uređivanje paketa je dopušten ♡"
          );
        } else if (response.status === 401) {
          setStatusOvlasti(
            "WordPress nije prihvatio prijavu."
          );
        } else if (response.status === 403) {
          setStatusOvlasti(
            "Nemate potrebne ovlasti za pristup uređivanju."
          );
        } else {
          setStatusOvlasti(
            `Provjera nije uspjela (${response.status}).`
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setStatusOvlasti(
            "Trenutačno nije moguće provjeriti ovlasti."
          );
        }
      }
    }

    provjeriOvlasti();

    return () => controller.abort();
  }, [token]);

  const statusiNarudzbi = [
    {
      naziv: "Nove narudžbe",
      ikona: "💌",
      boja: "#f7e6df",
    },
    {
      naziv: "U obradi",
      ikona: "🎁",
      boja: "#f6eddb",
    },
    {
      naziv: "Poslane",
      ikona: "🚚",
      boja: "#e9eef2",
    },
    {
      naziv: "Završene",
      ikona: "🌿",
      boja: "#e9eee2",
    },
  ];

  return (
    <main className="upravljanje-stranica py-5">
      <div className="container">

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h1>Upravljanje Malim svijetom ♡</h1>

            <p className="mb-0">
              Dobro došli, <strong>{nadimak}</strong>! 🌷
            </p>

            <p className="mb-0">
              Ovo je upravljačka ploča naše male trgovine
              poklonima.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn"
            style={{
              backgroundColor: "#b88f7c",
              color: "#ffffff",
              borderRadius: "25px",
              padding: "12px 24px",
              fontWeight: "700",
              border: "none",
            }}
          >
            Odjavi se ♡
          </button>
        </div>

        <div className="card p-3 mb-4">
          <h2 style={{ fontSize: "20px" }}>
            🔐 Korisničke ovlasti
          </h2>

          <p className="mb-0" role="status">
            {statusOvlasti}
          </p>
        </div>

        <div className="row g-4 mt-3">

          <div className="col-md-4">
            <div className="card h-100 p-4">
              <h2>🎁 Poklon-paketi</h2>

              <p>
                Ukupno paketa:{" "}
                <strong>
                  {greska
                    ? "Nije dostupno"
                    : brojPaketa === null
                    ? "Učitavanje..."
                    : brojPaketa}
                </strong>
              </p>

              {greska && (
                <p role="alert">{greska}</p>
              )}

              <Link to="/paketi">
                Pogledaj pakete ♡
              </Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card h-100 p-4">
              <h2>💌 Narudžbe</h2>

              <p>
                Pregled narudžbi i praćenje statusa
                naših poklon-paketa.
              </p>

              <button
                type="button"
                onClick={otvoriNarudzbe}
                className="btn align-self-start"
                style={{
                  backgroundColor: "#b88f7c",
                  color: "#ffffff",
                  borderRadius: "20px",
                  padding: "8px 18px",
                  fontWeight: "700",
                  border: "none",
                }}
              >
                Pregledaj narudžbe ♡
              </button>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card h-100 p-4">
              <h2>🌿 Postavke</h2>

              <p>
                Uredi podatke trgovine, cijenu dostave
                i obavijesti našim kupcima.
              </p>

              <button
                type="button"
                onClick={otvoriPostavke}
                className="btn align-self-start"
                style={{
                  backgroundColor: "#b88f7c",
                  color: "#ffffff",
                  borderRadius: "20px",
                  padding: "8px 18px",
                  fontWeight: "700",
                  border: "none",
                }}
              >
                Uredi postavke ♡
              </button>
            </div>
          </div>

        </div>

        <section className="mt-5">
          <h2>🎁 Pregled poklon-paketa</h2>

          <p>
            Popis naših poklon-paketa iz WordPressa ♡
          </p>

          <div className="table-responsive">
            <table className="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Naziv paketa</th>
                  <th>Cijena</th>
                  <th>Pregled</th>
                  <th>Uređivanje</th>
                </tr>
              </thead>

              <tbody>
                {paketi.map((paket) => (
                  <tr key={paket.id}>
                    <td>
                      {paket.title.rendered.replace(
                        /<[^>]*>/g,
                        ""
                      )}
                    </td>

                    <td>
                      {paket.acf?.cijena || "Nije unesena"}
                    </td>

                    <td>
                      <Link to={`/paketi/${paket.slug}`}>
                        Pogledaj ♡
                      </Link>
                    </td>

                    <td>
                      <Link
                        to={`/upravljanje/uredi/${paket.id}`}
                        className="btn"
                        style={{
                          backgroundColor: "#b88f7c",
                          color: "#ffffff",
                          borderRadius: "20px",
                          padding: "6px 18px",
                          fontWeight: "700",
                          textDecoration: "none",
                        }}
                      >
                        Uredi ♡
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!greska && brojPaketa === null && (
            <p>Učitavanje paketa...</p>
          )}

          {!greska && brojPaketa === 0 && (
            <p>Trenutačno nema poklon-paketa.</p>
          )}
        </section>

        <section
          id="narudzbe-trgovine"
          className="mt-5 mb-5"
          style={{ scrollMarginTop: "130px" }}
        >
          <h2>💌 Pregled narudžbi</h2>

          <p>
            Upravljaj narudžbama našeg Malog svijeta ♡
          </p>

          <div className="row g-3 mb-4">
            {statusiNarudzbi.map((status) => (
              <div
                className="col-6 col-lg-3"
                key={status.naziv}
              >
                <div
                  className="card h-100 p-3 text-center"
                  style={{
                    backgroundColor: status.boja,
                    border: "1px solid #ead6c8",
                    borderRadius: "24px",
                    color: "#79563f",
                  }}
                >
                  <div
                    style={{
                      fontSize: "30px",
                      marginBottom: "8px",
                    }}
                  >
                    {status.ikona}
                  </div>

                  <h3 style={{ fontSize: "17px" }}>
                    {status.naziv}
                  </h3>

                  <p
                    className="mb-0"
                    style={{
                      fontSize: "30px",
                      fontWeight: "700",
                    }}
                    aria-label="Podatak nije dostupan"
                  >
                    —
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="card p-3 p-md-4">

            <div className="table-responsive">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th>Broj narudžbe</th>
                    <th>Kupac</th>
                    <th>Datum</th>
                    <th>Ukupni iznos</th>
                    <th>Status</th>
                    <th>Detalji</th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-5"
                    >
                      <div
                        style={{
                          fontSize: "45px",
                          marginBottom: "15px",
                        }}
                      >
                        💌
                      </div>

                      <h3
                        style={{
                          fontSize: "22px",
                          color: "#79563f",
                        }}
                      >
                        Narudžbe našeg Malog svijeta ♡
                      </h3>

                      <p className="mb-1">
                        Struktura narudžbi u WordPressu
                        je pripremljena.
                      </p>

                      <p className="mb-0">
                        Povezivanje s evidencijom narudžbi
                        još nije aktivno.
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              className="p-3 mt-2"
              style={{
                backgroundColor: "#f5e6df",
                borderRadius: "18px",
                color: "#79563f",
              }}
            >
              <strong>💌 Obavijest</strong>

              <p className="mb-0 mt-2">
                Narudžbe se trenutačno uspješno zaprimaju
                putem e-maila. Automatski pregled i
                upravljanje statusima narudžbi bit će
                dostupni nakon sigurnog povezivanja
                s WordPressom.
              </p>
            </div>

          </div>
        </section>

        <PostavkeTrgovine />

      </div>
    </main>
  );
}

export default Upravljanje;